# Jarrod phone app

An installable web app (PWA) version of Jarrod Agent for your phone. It runs on its own,
with no Mac server, and chats through DeepSeek using your own API key.

## Turn it on (GitHub Pages)

Repo **Settings → Pages → Build and deployment**: Source **Deploy from a branch**,
branch **main**, folder **/docs**. The app is then at
`https://<your-user>.github.io/jarrodagent/`.

(GitHub Pages on a private repo needs GitHub Pro. On the free plan, copy this folder to a
public repo and turn on Pages there. The folder holds only the interface: no keys, no
server code.)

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

Shared files (renderer.js and friends) are copies. After changing them, run
`npm run phone-app:sync` and bump `CACHE` in `docs/sw.js`.
