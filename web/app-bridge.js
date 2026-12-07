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
  const DEEPSEEK_URL = 'https://api.deepseek.com/chat/completions';
  const DEFAULT_MODEL = 'deepseek-flash';
  const aiSettings = () => store.get('deepseek', { key: '', model: DEFAULT_MODEL });
  const aiStatus = () => {
    const s = aiSettings();
    return s.key
      ? { state: 'ready', provider: 'deepseek', model: s.model || DEFAULT_MODEL, reason: '' }
      : { state: 'not_configured', provider: 'deepseek', model: s.model || DEFAULT_MODEL, reason: 'Add your DeepSeek API key in Settings.' };
  };
  window.JarrodApp = {
    getAiSettings: () => ({ ...aiSettings() }),
    setAiSettings(next) {
      const cur = aiSettings();
      const key = typeof next.key === 'string' ? next.key.trim() : cur.key;
      const model = (typeof next.model === 'string' && next.model.trim()) || cur.model || DEFAULT_MODEL;
      store.set('deepseek', { key, model });
      emit('status-update', { aiEngineActive: true, aiReady: aiStatus() });
      return aiStatus();
    },
    async testKey(key, model) {
      const r = await fetch(DEEPSEEK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model: model || DEFAULT_MODEL, messages: [{ role: 'user', content: 'Reply with OK.' }], max_tokens: 5, stream: false }),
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
    const { prompt = '', history = [], sysPrompt = '', contextImages = [] } = payload || {};
    const { key, model } = aiSettings();
    if (!key) {
      setTimeout(() => emit('ai-chunk', { type: 'done', error: 'Add your DeepSeek API key in Settings first.' }));
      return { streaming: true };
    }
    if (aiController) aiController.abort();
    const controller = new AbortController();
    aiController = controller;

    const note = '\n\n[PHONE APP] You are running in a phone app with no access to files, a terminal, Git or builds. ' +
      'Interface tags such as [THEME], [PULSE], [TOAST], [SWITCH_TAB], [CSS] and [NOTIFY] still work; do not use [RUN_CMD], [WRITE_FILE], [DEPLOY], [TEST] or other tags that need a computer.';
    const messages = [{ role: 'system', content: (sysPrompt || 'You are Jarrod, a helpful developer assistant.') + note }];
    for (const h of history) {
      const content = String(h.text ?? h.content ?? '');
      if (content) messages.push({ role: h.role === 'user' ? 'user' : 'assistant', content });
    }
    messages.push({ role: 'user', content: String(prompt) });
    if (Array.isArray(contextImages) && contextImages.length) log("DeepSeek can't read images, so the attached image was left out.", 'warning');

    setTimeout(async () => {
      const usedModel = model || DEFAULT_MODEL;
      emit('ai-chunk', { type: 'model', model: `deepseek/${usedModel}` });
      let full = '';
      try {
        const res = await fetch(DEEPSEEK_URL, {
          method: 'POST',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
          body: JSON.stringify({ model: usedModel, messages, stream: true }),
        });
        if (!res.ok || !res.body) {
          let detail = '';
          try { const j = await res.json(); detail = (j && j.error && j.error.message) || ''; } catch (e) { /* none */ }
          throw new Error(friendlyError(res.status, detail));
        }
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let buf = '';
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          let nl;
          while ((nl = buf.indexOf('\n')) >= 0) {
            const line = buf.slice(0, nl).trim();
            buf = buf.slice(nl + 1);
            if (!line.startsWith('data:')) continue;
            const data = line.slice(5).trim();
            if (data === '[DONE]') continue;
            try {
              const j = JSON.parse(data);
              const delta = j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content;
              if (delta) { full += delta; emit('ai-chunk', { type: 'text', text: delta }); }
            } catch (e) { /* partial line */ }
          }
        }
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
  const chats = () => store.get('chats', {});
  const startedAt = Date.now();

  const handlers = {
    'ai-chat-prompt': aiChat,
    'get-user-context': () => userContext(),
    'update-user-context': (_e, patch) => { const c = Object.assign(userContext(), patch || {}); store.set('user-context', c); return { success: true, context: c }; },
    'mark-error-resolved': () => ({ success: true }),
    'load-ui-state': () => ({ content: store.get('ui-state', '') }),
    'save-ui-state': (_e, content) => { store.set('ui-state', typeof content === 'string' ? content : (content && content.content) || ''); return { success: true }; },
    'list-saved-chats': () => ({ success: true, files: Object.keys(chats()).sort().reverse() }),
    'save-saved-chat': (_e, a) => { const c = chats(); c[String((a && a.filename) || 'chat.md')] = String((a && a.content) || ''); store.set('chats', c); return { success: true }; },
    'load-saved-chat': (_e, name) => { const c = chats(); return name in c ? { success: true, content: c[name] } : { success: false, error: 'Chat not found' }; },
    'delete-saved-chat': (_e, name) => { const c = chats(); delete c[name]; store.set('chats', c); return { success: true }; },
    'get-chat-history': () => ({ success: true, history: [] }),
    'portal-load': () => ({ ok: true, state: store.get('portal', { config: CONFIG }) }),
    'portal-save': (_e, state) => { store.set('portal', state || {}); return { ok: true }; },
    'git-get-status': () => ({ isGit: false }),
    'get-system-metrics': () => {
      const m = performance.memory;
      const used = m ? Math.round(m.usedJSHeapSize / 1048576) : 0;
      return { cpu: 0, memTotal: 0, memFree: 0, memUsedPercent: 0, pid: '—', memRSS: used, platform: 'phone', node: 'browser', uptime: (Date.now() - startedAt) / 3600000 };
    },
    'check-system-diagnostics': () => ({
      'Claude AI': { active: true, version: 'connected' },
      'Files & terminal': { active: false, version: 'Mac only' },
      'Git': { active: false, version: 'Mac only' },
    }),
    'fetch-available-models': () => [],
    'list-provider-models': () => [],
    'list-workspace-files': () => ({ success: true, files: [] }),
    'get-package-scripts': () => ({ success: true, scripts: {} }),
    'save-config': (_e, cfg) => { Object.assign(CONFIG, cfg || {}, { aiProvider: 'deepseek', aiModel: aiSettings().model, aiApiKey: 'ENV_ACTIVE_KEY' }); sendWorkspace(); return { success: true }; },
    'confirm-ai-action': (_e, a) => { const kind = a && a.kind; log(`${kind || 'That action'}: ${NEEDS_MAC}`, 'warning'); return false; },
    'fetch-feed': () => ({ success: false, items: [], error: NEEDS_MAC }),
    'fetch-stocks': () => ({ success: false, data: [], error: NEEDS_MAC }),
    'check-for-update': () => ({ available: false }),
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
      if (channel === 'start-watcher' || channel === 'stop-watcher' || channel === 'log-to-file' || channel === 'report-user-activity' || channel === 'portal-sync' || channel === 'renderer-error' || channel === 'inject-style') return;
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
    },
  };
  window.require = function (name) {
    if (name === 'electron') return { contextBridge, ipcRenderer };
    throw new Error(`require('${name}') is not available in the browser`);
  };
  window.process = { env: { HOME: '' }, platform: 'phone', versions: {} };
})();
