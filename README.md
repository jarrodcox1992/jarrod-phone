# Jarrod Phone App (Companion PWA)

> **Main App:** The main Jarrod Agent app (Oracle Cloud + Tailscale server, Android Termux, multi-AI fallback, voice chat, ADB, files, terminal, and Git) lives in **[jarrodcox1992/jarrodagent](https://github.com/jarrodcox1992/jarrodagent)**.
>
> Open **Settings → Main Jarrod Agent App** inside this PWA to save your private server link (`jarrod-server link` in Termux) and auto-redirect straight to your live server.

An installable companion web app (PWA) version of Jarrod Agent for your phone. It can redirect straight to your main Jarrod server, or run on its own with DeepSeek chat using your own API key.

## Turn it on (GitHub Pages)

1. Make this repo public: **Settings → General → Danger Zone → Change visibility → Public**.
   It holds only the interface: no keys, no server code.
2. **Settings → Pages → Build and deployment**: Source **Deploy from a branch**,
   branch **main**, folder **/ (root)**, then **Save**.

The app is then at `https://jarrodcox1992.github.io/jarrod-phone/`.

## Install on Android (Chrome)

1. Open the Pages link in Chrome.
2. Tap ⋮ → **Install app** (or **Add to Home screen**).
3. Open **Jarrod** from the home screen. It runs full-screen.
4. The first time, it opens **Settings**: paste your DeepSeek API key and tap **Save and test**.

## What works

- AI chat on DeepSeek, streamed; saved chats; directives; UI Builder; theme and other
  interface tags.
- Works offline for everything except chat.
- Files, terminal, Git, builds and the watcher need the Mac version (`npm run phone`).

## Privacy

The key is stored only in the app's storage on your phone. The page's
Content-Security-Policy lets it connect only to `api.deepseek.com`.

## Updating

This repo is built from `docs/` in
[jarrodagent](https://github.com/jarrodcox1992/jarrodagent). Change the app there, run
`npm run phone-app:sync`, bump `CACHE` in `sw.js`, then copy `docs/` here.
