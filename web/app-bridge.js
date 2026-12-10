// Phone app bridge: lets preload.js and renderer.js run on their own as an installed
// phone app, with no Mac server. It answers the page's IPC calls locally, keeps chats and
// settings in this browser's storage, and sends AI chat straight to DeepSeek. Files, terminal, Git, builds and the watcher need the
// Mac, so those calls answer with a short notice instead.
(function () {
  'use strict';

  const NEEDS_MAC = 'Needs the Mac version (npm run phone on your Mac).';
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem('jarrod:' + key); return v == null ? fallback : JSON.parse(v); }
      catch (e) { return fallback; }
    },
    set(key, value) { try { localStorage.setItem('jarrod:' + key, JSON.stringify(value)); } catch (e) { /* storage off */ } },
  };

  // ── Events to the page ─────────────────────────────────────────────────────
  const channelListeners = new Map();
  const fakeEvent = { sender: null, senderId: 0 };
  function emit(channel, ...args) {
    for (const fn of (channelListeners.get(channel) || []).slice()) {
      try { fn(fakeEvent, ...args); } catch (e) { console.error('[phone] ' + channel, e); }
    }
  }
  const time = () => new Date().toLocaleTimeString('en-US', { hour12: true });
  const log = (text, type = 'info') => emit('log-data', { text, type, time: time() });

  // ── DeepSeek, called straight from the phone ───────────────────────────────
  // The key is kept only in this browser's storage and is sent only to DeepSeek
  // (the page's Content-Security-Policy allows no other host).
  const APP_VERSION = '12.10.0';
  const APP_CACHE = 'jarrod-app-v23';

  const DEEPSEEK_URL = 'https://api.deepseek.com/chat/completions';
  const DEFAULT_MODEL = 'deepseek-flash';
  const LEGACY_DEEPSEEK = new Set(['deepseek-chat', 'deepseek-reasoner', 'deepseek-v4-flash', 'deepseek-v4-flash-vision-exp']);
  const normalizeModel = (m) => {
    const clean = typeof m === 'string' ? m.trim() : '';
    if (!clean || LEGACY_DEEPSEEK.has(clean)) return DEFAULT_MODEL;
    return clean;
  };
  const PHONE_AGENTS = {
    debugger:   { label: 'Debugger',    effort: 'max',  focus: 'Find the exact root cause first, cite exact errors/lines, and give a crisp verified fix.' },
    security:   { label: 'Security',    effort: 'max',  focus: 'Audit auth, tokens, permissions, and exposure; rank by exploitability (P0/P1/P2) with exact fixes.' },
    reviewer:   { label: 'Reviewer',    effort: 'max',  focus: 'Perform a staff-engineer review focused on concrete bugs, edge cases, and security first, citing exact files/lines.' },
    architect:  { label: 'Architect',   effort: 'max',  focus: 'Reason from first principles, compare concrete trade-offs, recommend one option decisively, and give exact steps.' },
    devops:     { label: 'DevOps',      effort: 'high', focus: 'Focus on servers, Tailscale, Docker, CI/CD, systemd, and safe idempotent commands with verification.' },
    mobile:     { label: 'Mobile',      effort: 'high', focus: 'Focus on Android, Termux, ~/bin/phone-adb, phone workflows, and mobile PWA ergonomics with exact commands.' },
    ui:         { label: 'UI Designer', effort: 'high', focus: 'Craft clean, responsive mobile-first UI/UX with exact CSS selectors, properties, and breakpoints.' },
    researcher: { label: 'Researcher',  effort: 'high', focus: 'Be precise, structured, and evidence-based; cite exact dates/numbers/sources and never invent facts.' },
    coder:      { label: 'Coder',       effort: 'high', focus: 'Write clean, complete, production-grade code with edge cases handled and exact verification commands.' },
    assistant:  { label: 'Assistant',   effort: 'high', focus: 'Be razor-sharp, specific, and direct — lead with the concrete answer, zero fluff.' },
  };
  const aiSettings = () => {
    const raw = store.get('deepseek', { key: '', model: DEFAULT_MODEL });
    return { key: raw.key || '', model: normalizeModel(raw.model) };
  };
  const aiStatus = () => {
    const s = aiSettings();
    return s.key
      ? { state: 'ready', provider: 'deepseek', model: s.model || DEFAULT_MODEL, reason: '' }
      : { state: 'not_configured', provider: 'deepseek', model: s.model || DEFAULT_MODEL, reason: 'Add your DeepSeek API key in Settings.' };
  };
  window.JarrodApp = {
    getAppVersion: () => ({ version: APP_VERSION, cache: APP_CACHE }),
    getAiSettings: () => ({ ...aiSettings() }),
    setAiSettings(next) {
      const cur = aiSettings();
      const key = typeof next.key === 'string' ? next.key.trim() : cur.key;
      const model = normalizeModel((typeof next.model === 'string' && next.model.trim()) || cur.model);
      store.set('deepseek', { key, model });
      emit('status-update', { aiEngineActive: true, aiReady: aiStatus() });
      return aiStatus();
    },
    async testKey(key, model) {
      const r = await fetch(DEEPSEEK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model: normalizeModel(model), messages: [{ role: 'user', content: 'Reply with OK.' }], max_tokens: 5, stream: false }),
      });
      if (r.ok) return { ok: true };
      let detail = '';
      try { const j = await r.json(); detail = (j && j.error && j.error.message) || ''; } catch (e) { /* keep status */ }
      return { ok: false, error: friendlyError(r.status, detail) };
    },
  };
  let aiController = null;

  function friendlyError(status, body) {
    if (status === 401) return 'DeepSeek rejected the API key. Check it in Settings.';
    if (status === 402) return 'Your DeepSeek balance has run out. Top up at platform.deepseek.com.';
    if (status === 429) return 'DeepSeek is rate limiting. Wait a moment and try again.';
    if (status >= 500) return 'DeepSeek is having trouble right now. Try again shortly.';
    return body || `DeepSeek request failed (${status}).`;
  }

  async function aiChat(_e, payload) {
    const { prompt = '', history = [], sysPrompt = '', contextImages = [], agent: requestedAgent = 'auto' } = payload || {};
    const { key, model } = aiSettings();
    if (!key) {
      setTimeout(() => emit('ai-chunk', { type: 'done', error: 'Add your DeepSeek API key in Settings first.' }));
      return { streaming: true };
    }
    if (aiController) aiController.abort();
    const controller = new AbortController();
    aiController = controller;

    const agentId = (typeof requestedAgent === 'string' && PHONE_AGENTS[requestedAgent]) ? requestedAgent : 'assistant';
    const agentMeta = PHONE_AGENTS[agentId];
    const agentBlock = `\n\n[AGENT]\nFor this message you are Jarrod's ${agentMeta.label}. ${agentMeta.focus}\n[/AGENT]`;
    const note = '\n\n[PHONE APP] You are running in a phone app with no access to files, a terminal, Git or builds. ' +
      'Interface tags such as [THEME], [PULSE], [TOAST], [SWITCH_TAB], [CSS] and [NOTIFY] still work; do not use [RUN_CMD], [WRITE_FILE], [DEPLOY], [TEST] or other tags that need a computer.';
    const messages = [{ role: 'system', content: (sysPrompt || 'You are Jarrod, a helpful developer assistant.') + agentBlock + note }];
    for (const h of history) {
      const content = String(h.text ?? h.content ?? '');
      if (content) messages.push({ role: h.role === 'user' ? 'user' : 'assistant', content });
    }
    const photos = Array.isArray(contextImages) ? contextImages.filter((i) => i && i.type !== 'video' && typeof i.data === 'string') : [];
    const hasVideo = Array.isArray(contextImages) && contextImages.some((i) => i && i.type === 'video');
    if (hasVideo) log('DeepSeek cannot watch videos yet, so the attached video was left out.', 'warning');
    if (photos.length) {
      const parts = [{ type: 'text', text: String(prompt) }];
      for (const img of photos) {
        parts.push({ type: 'image_url', image_url: { url: `data:${img.mimeType || 'image/jpeg'};base64,${img.data}` } });
      }
      messages.push({ role: 'user', content: parts });
    } else {
      messages.push({ role: 'user', content: String(prompt) });
    }

    setTimeout(async () => {
      let usedModel = normalizeModel(model);
      if (photos.length && usedModel === 'deepseek-v4-pro') {
        log('DeepSeek-V4-Pro is text-only, so DeepSeek-V4.1-Flash (deepseek-flash) reads this image.', 'system');
        usedModel = 'deepseek-flash';
      }
      emit('ai-chunk', { type: 'agent', agent: agentId, label: agentMeta.label, effort: agentMeta.effort });
      emit('ai-chunk', { type: 'model', model: `deepseek/${usedModel}` });
      let full = '';
      try {
        const res = await fetch(DEEPSEEK_URL, {
          method: 'POST',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
          body: JSON.stringify({ model: usedModel, messages, max_tokens: 16384, reasoning_effort: agentMeta.effort, stream: true }),
        });
        if (!res.ok || !res.body) {
          let detail = '';
          try { const j = await res.json(); detail = (j && j.error && j.error.message) || ''; } catch (e) { /* none */ }
          throw new Error(friendlyError(res.status, detail));
        }
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let buf = '';
        let lastThinking = 0;
        const consume = (rawLine) => {
          const line = rawLine.trim();
          if (!line.startsWith('data:')) return;
          const data = line.slice(5).trim();
          if (data === '[DONE]') return;
          try {
            const j = JSON.parse(data);
            const d = j.choices && j.choices[0] && j.choices[0].delta;
            if (d && d.reasoning_content && Date.now() - lastThinking > 600) {
              lastThinking = Date.now();
              emit('ai-chunk', { type: 'thinking' });
            }
            const delta = d && d.content;
            if (delta) { full += delta; emit('ai-chunk', { type: 'text', text: delta }); }
          } catch (e) { /* partial line */ }
        };
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          let nl;
          while ((nl = buf.indexOf('\n')) >= 0) {
            consume(buf.slice(0, nl));
            buf = buf.slice(nl + 1);
          }
        }
        buf += dec.decode();
        if (buf.trim()) buf.split('\n').forEach(consume);
        emit('ai-chunk', { type: 'done', fullText: full });
        const ctx = userContext();
        ctx.totalInteractions = (ctx.totalInteractions || 0) + 1;
        store.set('user-context', ctx);
      } catch (e) {
        const msg = controller.signal.aborted ? 'Request cancelled'
          : (e && e.name === 'TypeError') ? 'Could not reach DeepSeek. Check your connection.'
          : (e && e.message) || 'The AI request failed.';
        emit('ai-chunk', { type: 'done', error: msg });
      } finally {
        if (aiController === controller) aiController = null;
      }
    });
    return { streaming: true };
  }

  // ── Local state ────────────────────────────────────────────────────────────
  const CONFIG = {
    projectName: 'Jarrod on Phone',
    aiProvider: 'deepseek',
    aiModel: DEFAULT_MODEL,
    aiApiKey: 'ENV_ACTIVE_KEY',
    watchPatterns: [],
    commands: {},
    shares: [],
  };
  function userContext() {
    return store.get('user-context', {
      totalInteractions: 0, lastErrors: [], discussionTopics: [], preferredAgent: 'jarrod',
      createdAt: new Date().toISOString(), apiKeys: {},
    });
  }
  const chats = () => Object.assign(Object.create(null), store.get('chats', {}) || {});
  const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const startedAt = Date.now();

  const handlers = {
    'ai-chat-prompt': aiChat,
    'get-user-context': () => userContext(),
    'update-user-context': (_e, patch) => { const c = Object.assign(userContext(), patch || {}); store.set('user-context', c); return { success: true, context: c }; },
    'mark-error-resolved': () => ({ success: true }),
    'load-ui-state': () => ({ content: store.get('ui-state', '') }),
    'save-ui-state': (_e, content) => { store.set('ui-state', typeof content === 'string' ? content : (content && content.content) || ''); return { success: true }; },
    'list-saved-chats': () => {
      const c = chats();
      const metaStore = store.get('chats-meta', {});
      const meta = Object.keys(c).map((filename) => {
        const content = String(c[filename] || '');
        if (!content.trim()) return null;
        let title = filename.replace(/\.md$/i, '');
        let preview = '';
        const mUser = content.match(/^###\s*(?:👤\s*)?USER\s*[-—][^\n]*\n+([\s\S]*?)(?:\n###\s*|\n-{80}|\n={80}|$)/mi);
        if (mUser) {
          const first = mUser[1].replace(/\s+/g, ' ').trim();
          if (first) {
            preview = first.slice(0, 90);
            if (/^chat-\d{4}-\d{2}-\d{2}/i.test(title)) title = first.slice(0, 48) + (first.length > 48 ? '…' : '');
          }
        }
        title = title.replace(/-\d{4}-\d{2}-\d{2}-\d{2}-\d{2}-\d{2}$/, '').replace(/-/g, ' ').trim() || title;
        return { filename, title, preview, updatedAt: Number(metaStore[filename]) || 0 };
      }).filter(Boolean).sort((a, b) => (b.updatedAt - a.updatedAt) || b.filename.localeCompare(a.filename));
      return { success: true, files: meta.map((m) => m.filename), meta };
    },
    'save-saved-chat': (_e, a) => {
      const c = chats();
      const k = String((a && a.filename) || 'chat.md');
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') return { success: false, error: 'Invalid filename' };
      c[k] = String((a && a.content) || '');
      store.set('chats', c);
      const ms = store.get('chats-meta', {});
      ms[k] = Date.now();
      store.set('chats-meta', ms);
      return { success: true };
    },
    'rename-saved-chat': (_e, a) => {
      const c = chats();
      const from = String((a && a.oldName) || '');
      const rawTo = String((a && a.newName) || '').trim().replace(/[^a-zA-Z0-9._ -]/g, '').replace(/\s+/g, '-');
      const to = rawTo.endsWith('.md') ? rawTo : `${rawTo}.md`;
      if (!from || !rawTo || to === '__proto__' || to === 'constructor' || to === 'prototype') return { success: false, error: 'Invalid filename' };
      if (!hasOwn(c, from)) return { success: false, error: 'Chat not found' };
      if (from !== to && hasOwn(c, to)) return { success: false, error: `A chat named "${to}" already exists` };
      if (from !== to) {
        c[to] = c[from];
        delete c[from];
        store.set('chats', c);
        const ms = store.get('chats-meta', {});
        ms[to] = ms[from] || Date.now();
        delete ms[from];
        store.set('chats-meta', ms);
      }
      return { success: true, filename: to };
    },
    'load-saved-chat': (_e, name) => { const c = chats(); return hasOwn(c, name) ? { success: true, content: c[name] } : { success: false, error: 'Chat not found' }; },
    'delete-saved-chat': (_e, name) => {
      const c = chats();
      if (hasOwn(c, name)) delete c[name];
      store.set('chats', c);
      const ms = store.get('chats-meta', {});
      if (hasOwn(ms, name)) { delete ms[name]; store.set('chats-meta', ms); }
      return { success: true };
    },
    'get-chat-history': () => ({ success: true, content: '' }),
    'get-god-mode': () => ({ enabled: false }),
    'set-god-mode': () => ({ success: true, enabled: false }),
    'cancel-all-schedules': () => ({ success: true, cancelled: 0 }),
    'set-provider': (_e, a) => {
      const model = (a && a.model) || aiSettings().model || DEFAULT_MODEL;
      window.JarrodApp.setAiSettings({ model });
      return { success: true, provider: 'deepseek', model, hasKey: !!aiSettings().key };
    },
    'update-config': (_e, patch) => {
      if (patch && patch.aiModel) window.JarrodApp.setAiSettings({ model: patch.aiModel });
      return { success: true, applied: Object.keys(patch || {}), provider: 'deepseek', model: aiSettings().model };
    },
    'notify-device': () => false,
    'portal-load': () => ({ ok: true, state: store.get('portal', { config: CONFIG }) }),
    'portal-save': (_e, state) => { store.set('portal', state || {}); return { ok: true }; },
    'git-get-status': () => ({ isGit: false }),
    'get-system-metrics': () => {
      const m = performance.memory;
      const used = m ? Math.round(m.usedJSHeapSize / 1048576) : 0;
      return { cpu: 0, memTotal: 0, memFree: 0, memUsedPercent: 0, pid: '—', memRSS: used, platform: 'phone', node: 'browser', uptime: (Date.now() - startedAt) / 3600000 };
    },
    'check-system-diagnostics': () => ({
      'DeepSeek AI': { active: !!aiSettings().key, version: aiSettings().key ? aiSettings().model : 'add API key in Settings' },
      'Files & terminal': { active: false, version: 'Mac only' },
      'Git': { active: false, version: 'Mac only' },
    }),
    'fetch-available-models': () => [],
    'list-provider-models': () => [],
    'list-workspace-files': () => ({ success: true, files: [] }),
    'get-package-scripts': () => ({ success: true, scripts: {} }),
    'save-config': (_e, cfg) => { Object.assign(CONFIG, cfg || {}, { aiProvider: 'deepseek', aiModel: aiSettings().model, aiApiKey: 'ENV_ACTIVE_KEY' }); sendWorkspace(); return { success: true }; },
    'confirm-ai-action': (_e, a) => {
      const kind = a && a.kind;
      if (kind === 'style') return window.confirm('Apply AI CSS styles to this interface?');
      log(`${kind || 'That action'}: ${NEEDS_MAC}`, 'warning');
      return false;
    },
    'fetch-feed': () => ({ success: false, items: [], error: NEEDS_MAC }),
    'fetch-stocks': () => ({ success: false, data: [], error: NEEDS_MAC }),
    'check-for-update': async () => {
      let swWaiting = false;
      try {
        if ('serviceWorker' in navigator && typeof navigator.serviceWorker.getRegistration === 'function') {
          const reg = await navigator.serviceWorker.getRegistration();
          if (reg) {
            await reg.update().catch(() => {});
            swWaiting = Boolean(reg.waiting || reg.installing);
          }
        }
      } catch (e) { /* keep going with version.json */ }
      try {
        const res = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) {
          return { status: 'error', current: APP_VERSION, message: `Update check failed (HTTP ${res.status}).` };
        }
        const remote = await res.json();
        const remoteVer = (remote && remote.version) || APP_VERSION;
        const remoteCache = (remote && remote.cache) || '';
        const hasNewer = Boolean(
          (remoteCache && remoteCache !== APP_CACHE) ||
          (remoteVer && remoteVer !== APP_VERSION) ||
          swWaiting
        );
        if (hasNewer) {
          return {
            status: 'available',
            available: true,
            current: APP_VERSION,
            latest: remoteVer,
            cache: remoteCache || APP_CACHE,
            message: `Update available: v${remoteVer} (${remoteCache || 'new build'}). Tap UPDATE NOW to download and reload.`,
            changes: Array.isArray(remote && remote.changes) ? remote.changes : [],
          };
        }
        return {
          status: 'up-to-date',
          available: false,
          current: APP_VERSION,
          latest: remoteVer,
          cache: remoteCache || APP_CACHE,
          message: `Jarrod Phone App is up to date (v${APP_VERSION}, ${APP_CACHE}).`,
          changes: [],
        };
      } catch (e) {
        return {
          status: 'error',
          current: APP_VERSION,
          message: 'Could not reach GitHub Pages to check for updates. Check your internet connection.',
        };
      }
    },
    'apply-update': async () => {
      let remoteVer = APP_VERSION;
      try {
        const res = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) {
          return { ok: false, status: 'error', message: `Could not download update (HTTP ${res.status}).` };
        }
        const remote = await res.json().catch(() => ({}));
        if (remote && remote.version) remoteVer = remote.version;
      } catch (e) {
        return { ok: false, status: 'error', message: 'Could not download update — check your internet connection and try again.' };
      }
      try {
        if ('serviceWorker' in navigator && typeof navigator.serviceWorker.getRegistration === 'function') {
          const reg = await navigator.serviceWorker.getRegistration();
          if (reg) {
            await reg.update().catch(() => {});
            if (reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          }
        }
        if (typeof caches !== 'undefined' && typeof caches.keys === 'function') {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k)));
        }
      } catch (e) {
        return { ok: false, status: 'error', message: `Update download failed: ${(e && e.message) || 'storage error'}` };
      }
      return {
        ok: true,
        status: 'updated',
        restart: false,
        reload: true,
        from: APP_VERSION,
        to: remoteVer,
        message: `Downloaded latest version (v${remoteVer}). Reloading app…`,
      };
    },
  };

  // Everything that needs the Mac's files, shell or network.
  const ipcRenderer = {
    async invoke(channel, ...args) {
      const h = handlers[channel];
      if (h) return h(fakeEvent, ...args);
      log(`${channel}: ${NEEDS_MAC}`, 'warning');
      return { success: false, ok: false, error: NEEDS_MAC, files: [], items: [] };
    },
    send(channel, ...args) {
      if (channel === 'cancel-ai-request') { if (aiController) aiController.abort(); return; }
      if (channel === 'start-watcher' || channel === 'stop-watcher' || channel === 'auto-start-project-app' || channel === 'log-to-file' || channel === 'report-user-activity' || channel === 'portal-sync' || channel === 'renderer-error' || channel === 'inject-style') return;
      if (channel === 'start-ai-engine') { emit('status-update', { aiEngineActive: true, aiReady: aiStatus() }); log('AI Engine activated (DeepSeek).', 'success'); return; }
      if (channel === 'stop-ai-engine') { emit('status-update', { aiEngineActive: false }); log('AI Engine paused.', 'system'); return; }
      if (channel === 'open-external-url' && typeof args[0] === 'string' && /^https:\/\//.test(args[0])) {
        const a = document.createElement('a'); a.href = args[0]; a.target = '_blank'; a.rel = 'noopener'; a.click(); return;
      }
      log(`${channel}: ${NEEDS_MAC}`, 'warning');
    },
    on(channel, listener) {
      if (!channelListeners.has(channel)) channelListeners.set(channel, []);
      channelListeners.get(channel).push(listener);
      return ipcRenderer;
    },
    once(channel, listener) {
      const wrapped = (...a) => { ipcRenderer.removeListener(channel, wrapped); listener(...a); };
      return ipcRenderer.on(channel, wrapped);
    },
    removeListener(channel, listener) {
      channelListeners.set(channel, (channelListeners.get(channel) || []).filter((l) => l !== listener));
      return ipcRenderer;
    },
    removeAllListeners(channel) { channel ? channelListeners.delete(channel) : channelListeners.clear(); return ipcRenderer; },
    sendSync() { throw new Error('sendSync is not available in the browser'); },
  };

  function sendWorkspace() { emit('workspace-update', { path: 'Phone', config: { ...CONFIG } }); }

  // Boot, as the server does when a tab connects: after renderer.js has its listeners.
  document.addEventListener('DOMContentLoaded', () => setTimeout(() => {
    sendWorkspace();
    emit('status-update', { watcherActive: false, projectAppRunning: false, projectAppPid: null, aiEngineActive: true, aiReady: aiStatus() });
    emit('boot-complete', { aiEngine: true, watcher: false, provider: 'deepseek', model: aiSettings().model });
    log(aiSettings().key ? 'AI chat runs on DeepSeek.' : 'Add your DeepSeek API key in Settings to start chatting.', 'system');
  }));

  const contextBridge = {
    exposeInMainWorld(name, api) {
      Object.defineProperty(window, name, { value: Object.freeze(api), writable: false, configurable: false });
      if (name === 'ElectronAgent') {
        try { delete window.require; } catch { window.require = undefined; }
      }
    },
  };
  window.require = function (name) {
    if (name === 'electron') return { contextBridge, ipcRenderer };
    throw new Error(`require('${name}') is not available in the browser`);
  };
  window.process = { env: { HOME: '' }, platform: 'phone', versions: {} };
})();
