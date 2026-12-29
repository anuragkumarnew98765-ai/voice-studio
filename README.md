# Voice Studio AI

Professional dark UI for Native1API text-to-speech. The same Vite web build is wrapped by Capacitor for Android.

## API details used
- Base URL: `https://native1api.com/v1`
- Endpoint: `POST /tools/voice/tts` (full URL: `https://native1api.com/v1/tools/voice/tts`)
- Headers: `Authorization: Bearer YOUR_KEY`, `Content-Type: application/json`
- Body: `{ "text": "...", "model": "tts-1-hd", "encoding": "mp3", "response_format": "json" }`
- JSON response expected to contain `audio_base64`.
- Maximum text length: 20,000 characters per request.

Official docs: https://www.native1api.com/docs/tools/voice

## Run the web app
1. Deploy the included `www/` folder to any static host (or open it through a local static web server).
2. Add your Native1API key in API settings.

To regenerate `www/` after editing source files, run `npm run build`. API CORS must allow your web origin. If CORS is not enabled by the API, deploy a secure server-side proxy and keep the key on the server.

## Build Android APK
1. Install Node.js 20+, Android Studio, Android SDK (API 23+), and Java 17 or newer.
2. Run `npm install`.
3. Run `npx cap add android` (only the first time).
4. Run `npm run android:sync`.
5. Run `npm run android:open`, wait for Gradle sync, then choose **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
6. Android Studio shows the APK location after build.

Or, after `npx cap add android`, run `cd android && ./gradlew assembleDebug`.

## Important notes
- API key is stored only in `sessionStorage` in the browser/WebView and is not committed to source files. It clears when the session ends. This is suitable for personal use on your own device, not a public multi-user deployment.
- The documented `/tools/voice/tts` request schema does not list a `voice`, `speed`, `stability`, or emotion parameter, so the app does not send unsupported fields or pretend to offer those controls.
- The docs list `tts-1` and `tts-1-hd` plus Aura models. Hindi and mixed Hindi-English quality should be tested with your account/model; the docs do not guarantee every model's language coverage. Aura variants shown in the catalog are English/Spanish-labelled.
- Generation is billed by the API. The docs state 60 tokens per character and a 20,000-character maximum per TTS request; confirm your account's current rates before large jobs.
- Browser calls may fail if Native1API does not enable CORS for the domain you host on. In that case use a secure backend proxy; never put a shared API key in a public website's JavaScript.
