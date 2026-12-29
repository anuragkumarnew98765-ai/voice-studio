# Voice Studio AI — GitHub Pages

## Publish
1. Create a new GitHub repository.
2. Upload the contents of this ZIP to the repository root (not the ZIP itself).
3. Commit to the `main` branch.
4. Open **Settings → Pages**.
5. Under **Build and deployment**, select **Deploy from a branch**.
6. Select branch **main** and folder **/(root)**, then click **Save**.
7. Wait for GitHub Pages to publish. The website URL will appear in the Pages section.

## Configure Native1API
Open the published website, choose API settings, and enter your own Native1API key.
The app calls `https://native1api.com/v1/tools/voice/tts`.

## Important security note
This is a static personal-use demo. The API key is entered in the browser and sent directly to Native1API; do not publish a shared key or use this setup for a public multi-user service. For public use, add a secure backend proxy and keep the key server-side. Browser use also requires the API to allow CORS for the GitHub Pages origin.

## API behavior
The UI sends text, model, encoding and response_format fields. Available models and response format must match your Native1API account and current documentation.
