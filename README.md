# Dax Browser — Render deployment starter

A mobile-first Dax Browser web app with Google search, a simple embedded-page view, local bookmarks/history, and a server-side Dax AI endpoint powered by Gemini.

## Deploy to Render

1. Create a GitHub repository and upload the contents of this folder to its **root** (not inside an extra nested folder).
2. In Render, choose **New → Web Service** and connect that repository.
3. Render should detect `render.yaml`. If configuring manually:
   - Runtime: Node
   - Build command: `npm install`
   - Start command: `npm start`
4. In Render → Environment, add `GEMINI_API_KEY` with your own Gemini API key. Keep it private; never put it in browser JavaScript or commit it to GitHub.
5. Optional: set `GEMINI_MODEL` to a model available to your Gemini API account. Default: `gemini-2.5-flash`.
6. Deploy. Open the Render URL on the Android tablet in Chrome. Use Chrome's menu → **Add to Home screen** (or **Install app**, if offered).

## What this starter does

- Mobile-first Dax-themed search homepage.
- Google search shortcut and quick links.
- Dax AI chat endpoint. The API key stays on the server.
- Bookmarks and recent navigation history stored locally in the browser.
- Basic tabs and a simple embedded-page view.
- PWA manifest and service worker for app-like installation and caching of the app shell.

## Important limitations

- This is a **Render-hosted web app/PWA**, not a native Android APK.
- It is not a full Chromium browser engine. Some websites block iframe embedding, so use **Open externally** for those sites.
- The tab switcher is a lightweight starter, not a full multi-window browser tab manager.
- The service worker caches the app shell only. Search and Dax AI still require internet.
- Dax AI cannot read the open webpage automatically in this starter. You can paste page text into the Ask Dax box.
- No API key is included. Configure your own secret in Render.
- This has not been deployed to your Render account or tested on the Zeno 1 device.

## Local test

Requires Node.js 20 or newer:

```bash
npm install
npm start
```

Then open `http://localhost:3000`.

## Environment variables

- `GEMINI_API_KEY` — required for Dax AI.
- `GEMINI_MODEL` — optional; defaults to `gemini-2.5-flash`.
- `PORT` — supplied automatically by Render.
