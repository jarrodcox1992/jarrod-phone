// Phone layout: one top bar, a bottom tab bar, a saved-chats drawer and the chat as the
// start screen. It drives the app's own (hidden) tab buttons, so renderer.js keeps all
// its logic, and [SWITCH_TAB] tags from the AI still move the bottom bar.
//
// It runs in three places and adapts to each:
//   • the full server (server.js, on a Mac or on Android in Termux): every feature works,
//     so it adds Tasks and System tabs. Used only on a narrow screen, or with ?phone.
//   • the installed phone app (docs/, window.JarrodApp): DeepSeek chat only; adds the
//     DeepSeek key card to Settings.
//   • the claude.ai copy: chat only.
// Shared by all three: docs/ gets a copy through `npm run phone-app:sync`.
(function () {
  'use strict';
  const MODE = window.JarrodApp ? 'app' : (window.__JARROD_ENV ? 'server' : 'artifact');
  const FULL = MODE === 'server';
  if (FULL && !/[?&]phone\b/.test(location.search) && !window.matchMedia('(max-width: 820px)').matches) return;

  const TABS = FULL
    ? [
      { id: 'ai', ico: '💬', label: 'Chat' },
      { id: 'logs', ico: '📟', label: 'Console' },
      { id: 'scripts', ico: '🚀', label: 'Tasks' },
      { id: 'system', ico: '🛰️', label: 'System' },
      { id: 'config', ico: '⚙️', label: 'Settings' },
    ]
    : [
      { id: 'ai', ico: '💬', label: 'Chat' },
      { id: 'logs', ico: '📟', label: 'Console' },
      { id: 'uibuilder', ico: '🎨', label: 'Builder' },
      { id: 'config', ico: '⚙️', label: 'Settings' },
    ];

  function init() {
    document.body.classList.add('phone', FULL ? 'phone-full' : 'phone-lite');
    const loader = document.getElementById('quantum-loader');
    if (loader) loader.classList.add('hidden');
    const app = document.querySelector('.app');
    const main = document.querySelector('.main');
    if (!app || !main) return;

    // ── System tab (full server only): the header controls and sidebar panels ──
    let systemPanel = null;
    if (FULL) {
      systemPanel = document.createElement('div');
      systemPanel.id = 'tab-content-system';
      systemPanel.className = 'tab-panel phone-system';
      systemPanel.style.display = 'none';
      const head = document.createElement('div'); head.className = 'tab-header';
      const ttl = document.createElement('span'); ttl.className = 'tab-title'; ttl.textContent = 'SYSTEM';
      head.appendChild(ttl);
      const actions = document.createElement('div'); actions.className = 'phone-actions';
      for (const id of ['btn-watch-toggle', 'btn-launch-app', 'btn-stop-app', 'btn-cmd-palette']) {
        const b = document.getElementById(id); if (b) actions.appendChild(b);
      }
      systemPanel.append(head, actions);
      for (const id of ['boot-status-panel', 'build-sidebar-panel', 'metrics-sidebar-panel', 'pulse-sidebar-panel', 'diagnostics-sidebar-panel']) {
        const p = document.getElementById(id); if (p) systemPanel.appendChild(p);
      }
      const content = document.querySelector('.tab-content');
      if (content) content.appendChild(systemPanel);
    }
    function showSystem(on) {
      if (!systemPanel) return;
      if (on) {
        for (const b of document.querySelectorAll('.tabs .tab')) b.classList.remove('active');
        for (const v of document.querySelectorAll('.tab-panel')) { v.classList.remove('active'); v.style.display = 'none'; }
        systemPanel.classList.add('active'); systemPanel.style.display = 'flex';
      } else {
        systemPanel.classList.remove('active'); systemPanel.style.display = 'none';
      }
      syncNav();
    }
    // Any real tab switch (a click or an AI [SWITCH_TAB]) leaves the System tab.
    const tabs = document.querySelector('.tabs');
    if (tabs && systemPanel) tabs.addEventListener('click', () => showSystem(false), true);

    // ── Bottom tab bar ────────────────────────────────────────────────────────
    const nav = document.createElement('nav');
    nav.className = 'phone-nav';
    nav.style.gridTemplateColumns = `repeat(${TABS.length}, minmax(0, 1fr))`;
    nav.setAttribute('aria-label', 'Sections');
    for (const t of TABS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.tab = t.id;
      const ico = document.createElement('span'); ico.className = 'ico'; ico.textContent = t.ico; ico.setAttribute('aria-hidden', 'true');
      const lab = document.createElement('span'); lab.textContent = t.label;
      b.append(ico, lab);
      b.addEventListener('click', () => { showTab(t.id); closeDrawer(); });
      nav.appendChild(b);
    }
    app.appendChild(nav);

    function showTab(id) {
      if (id === 'system') return showSystem(true);
      const real = document.querySelector(`.tabs .tab[data-tab="${id}"]`);
      if (real && (!real.classList.contains('active') || (systemPanel && systemPanel.classList.contains('active')))) real.click();
    }
    function syncNav() {
      const sys = systemPanel && systemPanel.classList.contains('active');
      const active = document.querySelector('.tabs .tab.active');
      const id = sys ? 'system' : (active ? active.dataset.tab : '');
      for (const b of nav.querySelectorAll('button')) {
        if (b.dataset.tab === id) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
      }
    }
    if (tabs) new MutationObserver(syncNav).observe(tabs, { subtree: true, attributes: true, attributeFilter: ['class'] });

    // ── Saved-chats drawer ────────────────────────────────────────────────────
    const sidebar = document.querySelector('.chat-sidebar');
    const layout = document.querySelector('.ai-layout');
    const scrim = document.createElement('div');
    scrim.className = 'phone-scrim';
    if (layout) layout.appendChild(scrim);
    function openDrawer() { if (sidebar) { sidebar.classList.add('open'); scrim.classList.add('open'); } }
    function closeDrawer() { if (sidebar) { sidebar.classList.remove('open'); scrim.classList.remove('open'); } }
    scrim.addEventListener('click', closeDrawer);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });

    // ── Top bar: drawer button, name + open chat, new chat, AI light ──────────
    const headerLeft = document.querySelector('.header-left');
    const headerTitle = document.querySelector('.header-title');
    const headerRight = document.querySelector('.header-right');
    const menu = document.createElement('button');
    menu.type = 'button'; menu.className = 'phone-icon-btn round'; menu.textContent = '☰';
    menu.setAttribute('aria-label', 'Saved chats');
    menu.addEventListener('click', () => { showTab('ai'); openDrawer(); });
    if (headerLeft) headerLeft.prepend(menu);
    const title = document.createElement('span');
    title.className = 'phone-chat-title'; title.textContent = 'New chat';
    if (headerTitle) {
      const h1 = headerTitle.querySelector('h1'); if (h1) h1.textContent = 'Jarrod';
      headerTitle.appendChild(title);
    }
    const fresh = document.createElement('button');
    fresh.type = 'button'; fresh.className = 'phone-icon-btn round'; fresh.textContent = '＋';
    fresh.setAttribute('aria-label', 'New chat');
    fresh.addEventListener('click', () => { showTab('ai'); const b = document.getElementById('btn-new-chat'); if (b) b.click(); });
    if (headerRight) headerRight.prepend(fresh);

    const list = document.getElementById('saved-chats-list');
    const syncTitle = () => {
      const act = list && list.querySelector('.active-chat');
      const name = act ? (act.querySelector('.chat-item-title') || act).textContent.trim() : '';
      title.textContent = name || 'New chat';
    };
    if (list) {
      new MutationObserver(syncTitle).observe(list, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
      list.addEventListener('click', (e) => { if (!e.target.closest('button')) setTimeout(closeDrawer, 50); });
    }
    syncTitle();
    if (sidebar) sidebar.addEventListener('click', (e) => { if (e.target.closest('#btn-new-chat')) setTimeout(closeDrawer, 50); });

    // ── Quick prompts while the chat is empty ─────────────────────────────────
    const PROMPTS = FULL
      ? ['What can you do from here?', 'List the files in my workspace', 'Run the tests', 'Help me debug an error']
      : ['What can you do on my phone?', 'Switch to the aurora theme', 'Help me plan a new feature', 'Help me debug an error'];
    const body = document.getElementById('ai-chat-body');
    const inputArea = document.querySelector('.chat-input-area');
    const welcome = document.createElement('div');
    welcome.className = 'phone-welcome';
    welcome.setAttribute('aria-label', 'Suggestions');
    for (const p of PROMPTS) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = p;
      b.addEventListener('click', () => {
        const box = document.getElementById('ai-chat-input');
        const send = document.getElementById('btn-ai-send');
        if (!box || !send) return;
        box.value = p; box.dispatchEvent(new Event('input', { bubbles: true })); send.click();
      });
      welcome.appendChild(b);
    }
    if (inputArea) inputArea.before(welcome);
    const syncWelcome = () => { welcome.hidden = !!(body && body.querySelector('.user-bubble')); };
    if (body) new MutationObserver(syncWelcome).observe(body, { childList: true });
    syncWelcome();

    // Start-up notices are noise on a phone; errors and the AI's own notices still show.
    const QUIET = /Nexus is online|Quantum Nexus v[\d.]+ Online/;
    new MutationObserver((records) => {
      for (const r of records) for (const n of r.addedNodes) {
        if (n.nodeType === 1 && n.classList.contains('toast-notification') && QUIET.test(n.textContent)) n.remove();
      }
    }).observe(document.body, { childList: true, subtree: true });

    const input = document.getElementById('ai-chat-input');
    if (input) {
      input.placeholder = 'Message Jarrod…';
      input.addEventListener('focus', () => document.body.classList.add('typing'));
      input.addEventListener('blur', () => setTimeout(() => document.body.classList.remove('typing'), 120));
    }

    buildAiSettings(showTab);

    // Start on the chat (or, in the app, on Settings until a DeepSeek key is saved).
    setTimeout(() => {
      const needsKey = MODE === 'app' && !window.JarrodApp.getAiSettings().key;
      showTab('ai');
      syncNav();
      if (needsKey) setTimeout(() => showTab('config'), 1200);
    }, 0);

    if (MODE === 'app' && 'serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('sw.js').catch(() => { /* runs fine without offline support */ });
    }
  }

  // DeepSeek key and model, at the top of Settings (installed app only). The key stays
  // on this phone.
  function buildAiSettings(showTab) {
    const app = window.JarrodApp;
    const panel = document.getElementById('tab-content-config');
    if (!app || !panel) return;
    const cur = app.getAiSettings();
    const card = document.createElement('section');
    card.className = 'phone-ai-card';
    card.setAttribute('aria-labelledby', 'ai-card-title');

    const h = document.createElement('h3'); h.id = 'ai-card-title'; h.textContent = 'DeepSeek AI';
    const intro = document.createElement('p');
    intro.className = 'phone-ai-note';
    intro.append('Jarrod uses your DeepSeek API key. It is saved only on this phone and sent only to DeepSeek. Get a key at ');
    const link = document.createElement('a'); link.href = 'https://platform.deepseek.com/api_keys'; link.target = '_blank'; link.rel = 'noopener';
    link.textContent = 'platform.deepseek.com'; intro.append(link, '.');

    const keyLabel = document.createElement('label'); keyLabel.htmlFor = 'ds-key'; keyLabel.textContent = 'API key';
    const keyRow = document.createElement('div'); keyRow.className = 'phone-ai-row';
    const key = document.createElement('input');
    key.id = 'ds-key'; key.type = 'password'; key.autocomplete = 'off'; key.spellcheck = false;
    key.placeholder = 'sk-…'; key.value = cur.key || '';
    const show = document.createElement('button'); show.type = 'button'; show.className = 'phone-icon-btn'; show.textContent = 'Show';
    show.addEventListener('click', () => { const hid = key.type === 'password'; key.type = hid ? 'text' : 'password'; show.textContent = hid ? 'Hide' : 'Show'; });
    keyRow.append(key, show);

    const modelLabel = document.createElement('label'); modelLabel.htmlFor = 'ds-model'; modelLabel.textContent = 'Model';
    const model = document.createElement('input');
    model.id = 'ds-model'; model.setAttribute('list', 'ds-models'); model.autocomplete = 'off'; model.spellcheck = false;
    model.value = cur.model || 'deepseek-flash';
    const list = document.createElement('datalist'); list.id = 'ds-models';
    for (const m of ['deepseek-flash', 'deepseek-v4-pro']) { const o = document.createElement('option'); o.value = m; list.appendChild(o); }

    const actions = document.createElement('div'); actions.className = 'phone-ai-row';
    const save = document.createElement('button'); save.type = 'button'; save.className = 'phone-primary'; save.textContent = 'Save and test';
    const clear = document.createElement('button'); clear.type = 'button'; clear.className = 'phone-icon-btn'; clear.textContent = 'Remove key';
    actions.append(save, clear);
    const status = document.createElement('p'); status.className = 'phone-ai-status'; status.setAttribute('role', 'status');
    status.textContent = cur.key ? 'Key saved.' : 'No key yet.';

    save.addEventListener('click', async () => {
      const k = key.value.trim();
      if (!k) { status.textContent = 'Paste your DeepSeek API key first.'; key.focus(); return; }
      save.disabled = true; status.textContent = 'Testing the key with DeepSeek…';
      try {
        const r = await app.testKey(k, model.value.trim());
        if (r.ok) {
          app.setAiSettings({ key: k, model: model.value });
          status.textContent = 'Working. Jarrod is ready to chat.';
          setTimeout(() => showTab('ai'), 700);
        } else {
          status.textContent = r.error || 'DeepSeek did not accept that key.';
        }
      } catch (e) {
        status.textContent = 'Could not reach DeepSeek. Check your connection and try again.';
      } finally { save.disabled = false; }
    });
    clear.addEventListener('click', () => { key.value = ''; app.setAiSettings({ key: '' }); status.textContent = 'Key removed from this phone.'; });

    card.append(h, intro, keyLabel, keyRow, modelLabel, model, list, actions, status);
    const header = panel.querySelector('.tab-header');
    if (header) header.after(card); else panel.prepend(card);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
