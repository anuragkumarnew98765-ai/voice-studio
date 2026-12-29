const $ = (id) => document.getElementById(id);
const KEY_SLOT = 'voiceStudioNative1Key';
let apiKey = sessionStorage.getItem(KEY_SLOT) || '';
let audioUrl = null;
let history = [];
const MAX = 20000;
const endpoint = () => $('baseUrl').value.trim().replace(/\/+$/, '') + '/tools/voice/tts';

function countChars(){ $('charCount').textContent = `${$('script').value.length.toLocaleString()} / 20,000 characters`; }
function openSettings(){ $('apiKey').value = apiKey; $('settingsModal').classList.remove('hidden'); }
function closeSettings(){ $('settingsModal').classList.add('hidden'); }
function setBusy(busy){ $('generate').disabled=busy; $('progress').classList.toggle('hidden',!busy); }
function showError(message){ $('error').textContent=message; $('error').classList.remove('hidden'); }
function clearError(){ $('error').classList.add('hidden'); $('error').textContent=''; }
function downloadBlob(blob,name){ const u=URL.createObjectURL(blob); const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000); }
function base64ToBlob(b64,mime){ const binary=atob(b64);const bytes=new Uint8Array(binary.length);for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);return new Blob([bytes],{type:mime}); }
function renderHistory(){ const el=$('historyList'); if(!history.length){el.className='history-empty';el.textContent='Your generated audio history will show here.';return;} el.className='';el.innerHTML='';history.slice(0,5).forEach((item)=>{const row=document.createElement('div');row.className='history-row';const icon=document.createElement('div');icon.className='file-icon';icon.textContent='♫';const info=document.createElement('div');const title=document.createElement('b');title.textContent=item.name;const meta=document.createElement('small');meta.textContent=`${item.model} · ${item.chars} chars`;info.append(title,meta);const play=document.createElement('button');play.textContent='Play';play.onclick=()=>{ $('player').src=item.url;$('placeholder').classList.add('hidden');$('audioResult').classList.remove('hidden');$('audioName').textContent=item.name;$('audioMeta').textContent='Loaded from this session';audioUrl=item.url;};row.append(icon,info,play);el.append(row);}); }
$('script').addEventListener('input',countChars);
$('clearText').onclick=()=>{$('script').value='';countChars();};
$('settingsNav').onclick=openSettings;$('openSettings').onclick=openSettings;$('closeSettings').onclick=closeSettings;
$('saveSettings').onclick=()=>{apiKey=$('apiKey').value.trim();if(apiKey)sessionStorage.setItem(KEY_SLOT,apiKey);else sessionStorage.removeItem(KEY_SLOT);closeSettings();};
$('forgetKey').onclick=()=>{apiKey='';sessionStorage.removeItem(KEY_SLOT);$('apiKey').value='';};
$('settingsModal').addEventListener('click',(e)=>{if(e.target===$('settingsModal'))closeSettings();});
$('historyNav').onclick=()=>$('historyList').scrollIntoView({behavior:'smooth',block:'center'});
$('clearHistory').onclick=()=>{history.forEach(x=>URL.revokeObjectURL(x.url));history=[];renderHistory();};
$('download').onclick=()=>{if(audioUrl){const ext=$('format').value;const a=document.createElement('a');a.href=audioUrl;a.download=`voice-studio-${Date.now()}.${ext}`;document.body.appendChild(a);a.click();a.remove();}};
$('generate').onclick=async()=>{
  clearError(); const text=$('script').value.trim();
  if(!apiKey){showError('Add your Native1API key in API settings before generating audio.');openSettings();return;}
  if(!text){showError('Please enter a script first.');return;}
  if(text.length>MAX){showError('This request is over the 20,000-character API limit. Split your script into smaller parts.');return;}
  const model=$('model').value, encoding=$('format').value; setBusy(true);
  try{
    const response=await fetch(endpoint(),{method:'POST',headers:{'Authorization':`Bearer ${apiKey}`,'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({text,model,encoding,response_format:'json'})});
    const contentType=response.headers.get('content-type')||'';
    if(!response.ok){let detail='';try{const e=await response.json();detail=e.error?.message||e.message||JSON.stringify(e);}catch{detail=await response.text();}throw new Error(`API error ${response.status}: ${detail.slice(0,500)}`);}
    let blob;
    if(contentType.includes('application/json')){const data=await response.json();const b64=data.audio_base64||data.audio||data.data?.audio_base64;if(!b64)throw new Error('The API response did not contain audio_base64. Check the endpoint response format.');blob=base64ToBlob(b64,encoding==='wav'?'audio/wav':encoding==='opus'?'audio/ogg':'audio/mpeg');}
    else {blob=await response.blob();}
    if(!blob.size)throw new Error('The API returned an empty audio file.');
    if(audioUrl)URL.revokeObjectURL(audioUrl);audioUrl=URL.createObjectURL(blob);$('player').src=audioUrl;$('placeholder').classList.add('hidden');$('audioResult').classList.remove('hidden');
    const name=`voice-${new Date().toISOString().replace(/[:.]/g,'-')}.${encoding==='linear16'?'pcm':encoding}`;$('audioName').textContent=name;$('audioMeta').textContent=`${model} · ${Math.round(blob.size/1024)} KB · Ready to play`;
    history.unshift({name,model,chars:text.length,url:audioUrl});renderHistory();
  }catch(err){let msg=err.message||'Unknown error';if(msg.includes('Failed to fetch'))msg='Network/CORS error. The API may block browser requests. Try the Android app or use a small secure backend proxy.';showError(msg);}
  finally{setBusy(false);}
};
countChars();
