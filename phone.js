// Phone layout (mobile-first default): one top bar, a bottom tab bar, a saved-chats
// drawer and the chat as the start screen. It drives the app's own (hidden) tab buttons,
// so renderer.js keeps all its logic, and [SWITCH_TAB] tags from the AI still move the
// bottom bar.
//
// It runs in three places and adapts to each:
//   • the full server (server.js, on Oracle Cloud, Android Termux, or Mac): every feature
//     works, so it adds Tasks and System tabs. Mobile-first is the default everywhere; pass
//     ?desktop in the URL to open the legacy desktop HUD.
//   • the companion phone PWA (docs/, window.JarrodApp): can redirect straight to your
//     main Jarrod server, or run standalone DeepSeek chat.
//   • the claude.ai copy: chat only.
// Shared by all three: docs/ gets a copy through `npm run phone-app:sync`.
(function () {
  'use strict';
  const MODE = window.JarrodApp ? 'app' : (window.__JARROD_ENV ? 'server' : 'artifact');
  const FULL = MODE === 'server';
  const MAIN_URL_KEY = 'jarrod-main-server-url';
  const MAIN_AUTO_KEY = 'jarrod-main-server-auto';
  const isSafeServerUrl = (u) => /^https:\/\/[^\s]+$/i.test(u) || /^http:\/\/(?:127\.0\.0\.1|localhost|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+|100\.\d+\.\d+\.\d+)(?::\d+)?(?:\/[^\s]*)?$/i.test(u);
  if (MODE === 'app' && !/[?&]stay\b/.test(location.search)) {
    try {
      const savedUrl = (localStorage.getItem(MAIN_URL_KEY) || '').trim();
      if (localStorage.getItem(MAIN_AUTO_KEY) === '1' && isSafeServerUrl(savedUrl)) {
        location.replace(savedUrl);
        return;
      }
    } catch (e) { /* storage unavailable */ }
  }
  if (FULL && /[?&]desktop\b/.test(location.search)) return;

  // Line icons (24×24, stroke = currentColor), so they follow the theme's text colours.
  const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    chat: svg('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>'),
    console: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>'),
    system: svg('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
    settings: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    builder: svg('<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>'),
    menu: svg('<path d="M4 7h16M4 12h16M4 17h10"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    tasks: svg('<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>'),
    play: svg('<path d="M7 5l12 7-12 7V5z"/>'),
    stop: svg('<rect x="6" y="6" width="12" height="12" rx="2"/>'),
    command: svg('<path d="M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6z"/>'),
    download: svg('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
    chevron: svg('<path d="M9 6l6 6-6 6"/>'),
    mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
    wake: svg('<path d="M4 12h2M8 8v8M12 5v14M16 8v8M18 12h2"/>'),
    speaker: svg('<path d="M4 9h4l5-4v14l-5-4H4V9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'),
    speakerOff: svg('<path d="M4 9h4l5-4v14l-5-4H4V9z"/><path d="M17 9.5l5 5M22 9.5l-5 5"/>'),
  };

  // Chat first: four tabs. On the full server, Tasks opens from System.
  const TABS = FULL
    ? [
      { id: 'ai', ico: ICON.chat, label: 'Chat' },
      { id: 'logs', ico: ICON.console, label: 'Console' },
      { id: 'system', ico: ICON.system, label: 'System' },
      { id: 'config', ico: ICON.settings, label: 'Settings' },
    ]
    : [
      { id: 'ai', ico: ICON.chat, label: 'Chat' },
      { id: 'logs', ico: ICON.console, label: 'Console' },
      { id: 'uibuilder', ico: ICON.builder, label: 'Builder' },
      { id: 'config', ico: ICON.settings, label: 'Settings' },
    ];
  // A panel reached from inside another tab lights that tab in the bar.
  const NAV_PARENT = { scripts: 'system', downloads: 'system' };

  function init() {
    document.body.classList.add('phone', FULL ? 'phone-full' : 'phone-lite');
    if (MODE === 'app') document.body.classList.add('phone-app');
    const loader = document.getElementById('quantum-loader');
    if (loader) loader.classList.add('hidden');
    // Keep the phone viewport cleanly pinned above the virtual keyboard on Android Chrome & iOS Safari.
    // Only listen to resize (never scroll, which fires every frame and can lock scrolling on Android).
    if (window.visualViewport) {
      let lastH = 0;
      let rafId = 0;
      const syncViewport = () => {
        if (rafId) return;
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          const h = Math.round(window.visualViewport.height);
          if (h > 200 && h !== lastH) {
            const shrank = lastH > 0 && h < lastH - 80;
            lastH = h;
            document.documentElement.style.setProperty('--ph-vh', `${h}px`);
            const chatEl = document.getElementById('ai-chat-body');
            if (shrank && chatEl && document.body.classList.contains('typing')) {
              chatEl.scrollTop = chatEl.scrollHeight;
            }
          }
        });
      };
      window.visualViewport.addEventListener('resize', syncViewport);
      syncViewport();
    }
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
      const ttl = document.createElement('span'); ttl.className = 'tab-title'; ttl.textContent = 'System';
      head.appendChild(ttl);
      // Actions as a quiet list. Each row presses the app's own (hidden) button, so
      // renderer.js keeps the logic.
      const actions = document.createElement('div'); actions.className = 'panel ph-rows';
      const ROWS = [
        { ico: ICON.tasks, label: 'Tasks', go: () => showTab('scripts') },
        { ico: ICON.download, label: 'Downloads', labelId: 'ph-row-downloads-label', go: () => showTab('downloads'), needs: 'tab-content-downloads' },
        { ico: ICON.play, label: 'Launch project app', id: 'btn-launch-app' },
        { ico: ICON.stop, label: 'Stop project app', id: 'btn-stop-app' },
        { ico: ICON.command, label: 'Command palette', id: 'btn-cmd-palette' },
      ];
      for (const r of ROWS) {
        if (r.id && !document.getElementById(r.id)) continue;
        if (r.needs && !document.getElementById(r.needs)) continue;
        const b = document.createElement('button'); b.type = 'button'; b.className = 'ph-row';
        b.innerHTML = r.ico;
        const t = document.createElement('span'); t.textContent = r.label;
        if (r.labelId) t.id = r.labelId;
        b.appendChild(t);
        if (r.go) { const c = document.createElement('span'); c.className = 'ph-chev'; c.innerHTML = ICON.chevron; b.appendChild(c); }
        b.addEventListener('click', () => { if (r.go) r.go(); else document.getElementById(r.id)?.click(); });
        actions.appendChild(b);
      }
      const conn = document.createElement('section');
      conn.className = 'panel phone-connections';
      conn.setAttribute('aria-labelledby', 'conn-title');
      const ch = document.createElement('h3'); ch.className = 'panel-title'; ch.id = 'conn-title'; ch.textContent = 'Connections';
      const list = document.createElement('div'); list.className = 'phone-conn-list'; list.textContent = 'Checking…';
      conn.append(ch, list);
      systemPanel.append(head, conn, actions);
      systemPanel._connList = list;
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
        refreshConnections(systemPanel._connList);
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
      b.innerHTML = t.ico;
      const lab = document.createElement('span'); lab.textContent = t.label;
      b.appendChild(lab);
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
      const real = active ? active.dataset.tab : '';
      const id = sys ? 'system' : (NAV_PARENT[real] || real);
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
    if (sidebar && !sidebar.querySelector('.phone-drawer-head')) {
      const dh = document.createElement('div');
      dh.className = 'phone-drawer-head';
      const dt = document.createElement('span');
      dt.textContent = 'Chats';
      const dc = document.createElement('button');
      dc.type = 'button';
      dc.className = 'phone-icon-btn round';
      dc.textContent = '✕';
      dc.setAttribute('aria-label', 'Close saved chats');
      dc.addEventListener('click', closeDrawer);
      dh.append(dt, dc);
      sidebar.prepend(dh);
    }

    // ── Top bar: drawer button, name + open chat, new chat, AI light ──────────
    const headerLeft = document.querySelector('.header-left');
    const headerTitle = document.querySelector('.header-title');
    const headerRight = document.querySelector('.header-right');
    const menu = document.createElement('button');
    menu.type = 'button'; menu.className = 'phone-icon-btn round'; menu.innerHTML = ICON.menu;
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
    fresh.type = 'button'; fresh.className = 'phone-icon-btn round'; fresh.innerHTML = ICON.plus;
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
      list.addEventListener('click', (e) => { if (!e.target.closest('button, input')) setTimeout(closeDrawer, 50); });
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
    const hello = document.createElement('h2'); hello.textContent = 'What can I help with?';
    welcome.appendChild(hello);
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
    if (inputArea) {
      // Move image preview strip outside the single-row pill composer so thumbnails never squish the input.
      const preview = document.getElementById('ai-image-preview');
      if (preview && preview.parentElement === inputArea) inputArea.before(preview);
      inputArea.before(welcome);
    }
    const syncWelcome = () => { welcome.hidden = !!(body && body.querySelector('.user-bubble')); };
    if (body) new MutationObserver(syncWelcome).observe(body, { childList: true });
    syncWelcome();

    setupVoice();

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

    // Panel titles in plain words.
    const TITLES = { logs: 'Console', scripts: 'Tasks', downloads: 'Downloads', config: 'Settings', uibuilder: 'Builder' };
    for (const [id, text] of Object.entries(TITLES)) {
      const t = document.querySelector(`#tab-content-${id} .tab-title`); if (t) t.textContent = text;
    }
    if (FULL) {
      for (const subId of ['scripts', 'downloads']) {
        const hdr = document.querySelector(`#tab-content-${subId} .tab-header`);
        if (hdr && !hdr.querySelector('.phone-back-btn')) {
          const back = document.createElement('button');
          back.type = 'button';
          back.className = 'phone-icon-btn phone-back-btn';
          back.textContent = '‹ System';
          back.setAttribute('aria-label', 'Back to System');
          back.addEventListener('click', () => showTab('system'));
          hdr.prepend(back);
        }
      }
    }
    const cliInput = document.getElementById('terminal-cli-input');
    if (cliInput) cliInput.placeholder = 'Run command or /help…';
    const revealBtn = document.getElementById('btn-dl-reveal');
    if (revealBtn && window.process && window.process.platform && window.process.platform !== 'darwin') {
      revealBtn.textContent = '📂 Show folder';
    }
    const cw = document.getElementById('btn-change-workspace'); if (cw) cw.textContent = 'Change folder';
    const ow = document.getElementById('btn-open-workspace'); if (ow) ow.textContent = 'Open folder';
    // System Pulse labels in plain words.
    const PULSE = { CPU: 'CPU', PID: 'Process', PATH: 'Workspace', MEM: 'Memory', TASKS: 'Tasks', 'AI ENGINE': 'AI engine', 'SELF-MOD': 'Self-editing', PORTAL: 'Saved state' };
    for (const l of document.querySelectorAll('#pulse-sidebar-panel .pulse-label')) { const t = PULSE[l.textContent.trim()]; if (t) l.textContent = t; }
    const nc = document.getElementById('btn-new-chat'); if (nc) nc.textContent = 'New chat';
    const sc = document.getElementById('btn-save-chat'); if (sc) sc.textContent = 'Save this chat';
    const clear = document.getElementById('btn-clear-logs'); if (clear) clear.textContent = 'Clear';
    const send = document.getElementById('btn-ai-send'); if (send) send.setAttribute('aria-label', 'Send');

    buildAiSettings(showTab);
    groupSettings();

    // Start on the chat (or, in the app, on Settings until a DeepSeek key is saved).
    setTimeout(() => {
      const needsKey = MODE === 'app' && !window.JarrodApp.getAiSettings().key;
      showTab('ai');
      syncNav();
      if (needsKey) setTimeout(() => showTab('config'), 1200);
    }, 0);

    if (MODE === 'app') {
      setupAppUpdater(app, main);
      if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
        navigator.serviceWorker.register('sw.js').then((reg) => {
          if (reg.waiting) window.dispatchEvent(new CustomEvent('jarrod-app-update-available', { detail: { message: 'A new version of Jarrod is ready. Tap Update to reload.' } }));
          reg.addEventListener('updatefound', () => {
            const worker = reg.installing;
            if (!worker) return;
            worker.addEventListener('statechange', () => {
              if (worker.state === 'installed' && navigator.serviceWorker.controller) {
                window.dispatchEvent(new CustomEvent('jarrod-app-update-available', { detail: { message: 'A new version of Jarrod is ready. Tap Update to reload.' } }));
              }
            });
          });
        }).catch(() => { /* runs fine without offline support */ });
      }
    }
  }

  function setupAppUpdater(app, main) {
    const banner = document.createElement('div');
    banner.id = 'phone-update-banner';
    banner.className = 'phone-update-banner';
    banner.hidden = true;
    const msg = document.createElement('span');
    msg.textContent = 'A newer version of Jarrod is available.';
    const actions = document.createElement('div');
    actions.className = 'phone-update-banner-actions';
    const goBtn = document.createElement('button');
    goBtn.type = 'button';
    goBtn.className = 'phone-primary';
    goBtn.textContent = 'Update';
    const dismissBtn = document.createElement('button');
    dismissBtn.type = 'button';
    dismissBtn.className = 'phone-icon-btn';
    dismissBtn.textContent = '✕';
    dismissBtn.setAttribute('aria-label', 'Dismiss update notice');
    actions.append(goBtn, dismissBtn);
    banner.append(msg, actions);
    if (main && main.parentElement === app) main.before(banner);
    else app.prepend(banner);

    const showBanner = (text) => {
      if (text) msg.textContent = text;
      banner.hidden = false;
    };
    dismissBtn.addEventListener('click', () => { banner.hidden = true; });
    goBtn.addEventListener('click', async () => {
      if (!window.ElectronAgent || typeof window.ElectronAgent.applyUpdate !== 'function') return;
      goBtn.disabled = true;
      goBtn.textContent = 'Updating…';
      try {
        const r = await window.ElectronAgent.applyUpdate({ force: true });
        if (r && r.ok) {
          msg.textContent = r.message || 'Reloading…';
          setTimeout(() => location.reload(), 500);
          return;
        }
        msg.textContent = (r && r.message) || 'Update failed.';
      } catch (e) {
        msg.textContent = `Update failed: ${e.message}`;
      }
      goBtn.disabled = false;
      goBtn.textContent = 'Update';
    });

    window.addEventListener('jarrod-app-update-available', (ev) => {
      showBanner((ev && ev.detail && ev.detail.message) || 'A new version of Jarrod is ready.');
    });

    // Quiet startup check so installed PWAs notice new GitHub Pages builds automatically.
    setTimeout(async () => {
      if (!window.ElectronAgent || typeof window.ElectronAgent.checkForUpdate !== 'function') return;
      try {
        const r = await window.ElectronAgent.checkForUpdate();
        if (r && r.status === 'available') {
          showBanner(`Update available: v${r.latest || 'new'} — tap Update to download.`);
          const statusEl = document.getElementById('update-status');
          const applyBtn = document.getElementById('btn-apply-update');
          if (statusEl && r.message) statusEl.textContent = r.message;
          if (applyBtn) applyBtn.hidden = false;
        }
      } catch (e) { /* offline: stay quiet */ }
    }, 2500);
  }

  // ── Voice: talk to Jarrod, hear it answer, + hands-free "Hey Jarrod" wake word ──
  // The mic button uses the browser's speech recognition (Chrome on Android, over https):
  // what you say goes into the box and is sent when you stop. With "Hey Jarrod" on,
  // Jarrod listens continuously for "Hey Jarrod [Agent]" (one-shot or two-step), sends
  // your command, speaks the reply aloud, and resumes listening automatically.
  const VOICE_KEY = 'jarrod-read-aloud';
  const WAKE_KEY = 'jarrod-hey-jarrod';
  const readAloudAlways = () => { try { return localStorage.getItem(VOICE_KEY) === '1'; } catch (e) { return false; } };
  const wakeWordEnabled = () => { try { return localStorage.getItem(WAKE_KEY) === '1'; } catch (e) { return false; } };
  const setWakeWordPref = (on) => {
    try { localStorage.setItem(WAKE_KEY, on ? '1' : '0'); } catch (e) {}
    window.dispatchEvent(new Event('jarrod-hey-jarrod'));
  };

  function playWakeChime(kind = 'wake') {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const now = ctx.currentTime;
      const notes = kind === 'send' ? [660, 880] : kind === 'cancel' ? [440, 330] : [523.25, 659.25];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.001, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.09, now + i * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.18);
      });
      setTimeout(() => { try { ctx.close(); } catch (_) {} }, 450);
    } catch (_) {}
  }

  function setupVoice() {
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const box = document.getElementById('ai-chat-input');
    const send = document.getElementById('btn-ai-send');
    const area = document.querySelector('.chat-input-area');
    if (!box || !send || !area) return;
    const synth = window.speechSynthesis;
    let spokenTurn = false;
    let spokenTurnListening = false;
    let resumeWakeAfterSpeech = () => {};

    // Say one reply aloud, without code blocks. Tapping its speaker again stops it.
    let speakingBtn = null;
    const idle = (btn) => { if (btn) { btn.classList.remove('speaking'); btn.setAttribute('aria-label', 'Read this reply aloud'); } };
    const speakReply = (bubble) => {
      if (!synth || !bubble) return false;
      const textEl = bubble.querySelector('.bot-text');
      if (!textEl) return false;
      const copy = textEl.cloneNode(true);
      copy.querySelectorAll('pre, code, .thinking-indicator').forEach((n) => n.remove());
      const text = copy.textContent.replace(/\s+/g, ' ').trim().slice(0, 1500);
      if (!text) return false;
      synth.cancel(); idle(speakingBtn);
      const btn = bubble.querySelector(':scope > .phone-say');
      const u = new SpeechSynthesisUtterance(text);
      u.lang = navigator.language || 'en-AU';
      let finished = false;
      let safetyTimer = 0;
      const done = (fromTimer = false) => {
        if (finished) return;
        finished = true;
        clearTimeout(safetyTimer);
        if (fromTimer && synth && synth.speaking) { try { synth.cancel(); } catch (_) {} }
        if (speakingBtn === btn) { idle(btn); speakingBtn = null; }
        resumeWakeAfterSpeech();
      };
      u.onend = () => done(false);
      u.onerror = () => done(false);
      safetyTimer = setTimeout(() => done(true), Math.min(Math.max(text.length * 100, 5000), 35000));
      if (btn) { btn.classList.add('speaking'); btn.setAttribute('aria-label', 'Stop reading'); speakingBtn = btn; }
      synth.speak(u);
      return true;
    };
    const stopSpeaking = () => { if (synth) synth.cancel(); idle(speakingBtn); speakingBtn = null; };
    // The finished reply: the last of Jarrod's messages once the chat is idle again.
    const sayLastReply = () => {
      const bots = document.querySelectorAll('#ai-chat-body .bot-bubble');
      return speakReply(bots[bots.length - 1]);
    };

    // A speaker under each finished reply (not on the one still being written).
    const chatBody = document.getElementById('ai-chat-body');
    const addSpeakers = () => {
      if (!synth || !chatBody || send.classList.contains('btn-stop')) return;
      for (const b of chatBody.querySelectorAll('.bot-bubble')) {
        if (b.querySelector(':scope > .phone-say') || !b.querySelector('.bot-text')) continue;
        const sb = document.createElement('button');
        sb.type = 'button'; sb.className = 'phone-say'; sb.innerHTML = ICON.speaker;
        sb.setAttribute('aria-label', 'Read this reply aloud');
        sb.addEventListener('click', () => (speakingBtn === sb ? stopSpeaking() : speakReply(b)));
        b.appendChild(sb);
      }
    };
    let addTimer = 0;
    if (chatBody) new MutationObserver(() => { clearTimeout(addTimer); addTimer = setTimeout(addSpeakers, 300); }).observe(chatBody, { childList: true });
    addSpeakers();

    // Talk-back in the top bar: on, Jarrod says every reply; off, only replies to what you say.
    const headerRight = document.querySelector('.header-right');
    if (synth && headerRight) {
      const tb = document.createElement('button');
      tb.type = 'button'; tb.className = 'phone-icon-btn round phone-talkback';
      const paint = () => {
        const on = readAloudAlways();
        tb.innerHTML = on ? ICON.speaker : ICON.speakerOff;
        tb.classList.toggle('on', on);
        tb.setAttribute('aria-pressed', on ? 'true' : 'false');
        tb.setAttribute('aria-label', on ? 'Talk-back on: Jarrod reads every reply' : 'Talk-back off');
      };
      tb.addEventListener('click', () => {
        const on = !readAloudAlways();
        try { localStorage.setItem(VOICE_KEY, on ? '1' : '0'); } catch (e) {}
        paint();
        if (!on) stopSpeaking();
        window.uiManager?.showToast(on ? 'Talk-back on: Jarrod will read every reply.' : 'Talk-back off.', 'info', 2500);
        window.dispatchEvent(new Event('jarrod-talkback'));
      });
      window.addEventListener('jarrod-talkback', paint);
      paint();
      headerRight.prepend(tb);
    }
    let idleTimer = 0;
    let userStopped = false;
    send.addEventListener('click', () => { if (send.classList.contains('btn-stop')) userStopped = true; });
    new MutationObserver(() => {
      const busy = send.classList.contains('btn-stop');
      clearTimeout(idleTimer);
      if (busy) { userStopped = false; return; }
      // A results follow-up starts right after a reply ends: wait to be sure the chat is idle.
      idleTimer = setTimeout(() => {
        if (send.classList.contains('btn-stop')) return;
        addSpeakers();
        let spoke = false;
        if (!userStopped && (spokenTurn || readAloudAlways())) spoke = !!sayLastReply();
        spokenTurn = false;
        userStopped = false;
        if (!spoke) resumeWakeAfterSpeech();
      }, 1200);
    }).observe(send, { attributes: true, attributeFilter: ['class'] });
    // Instant local UI replies (e.g. "dark mode") never toggle btn-stop: handle TTS & conversation resume immediately.
    window.addEventListener('jarrod-local-reply', () => {
      addSpeakers();
      let spoke = false;
      if (spokenTurn || readAloudAlways()) spoke = !!sayLastReply();
      spokenTurn = false;
      userStopped = false;
      if (!spoke) resumeWakeAfterSpeech();
    });
    // Typing or sending yourself stops the voice.
    box.addEventListener('input', () => { if (!spokenTurnListening) stopSpeaking(); });

    if (!Rec) return; // no speech recognition in this browser: read-aloud still works

    const IS_ANDROID_BROWSER = /Android/i.test(navigator.userAgent || '');
    const playCue = (kind) => {
      // On Android Chrome, opening Web Audio AudioContext right before SpeechRecognition.start()
      // steals Android Audio Focus and leaves the mic deaf on Turn 2; Android already plays its own OS beep.
      if (!IS_ANDROID_BROWSER) playWakeChime(kind);
    };

    const wakeApi = window.JarrodWakeWord || {
      parseWakePhrase: (s) => {
        const m = String(s || '').trim().match(/^(?:[\s\S]*\b)?((?:hey|ok|okay|hi|yo)\s+(?:jarrod|jared|jarred|jarod|gerard)(?:\s+agent)?)\b[\s,.:;!?\u2013\u2014-]*([\s\S]*)$/i);
        return m ? { matched: true, wakePhrase: m[1], command: (m[2] || '').trim() } : { matched: false, wakePhrase: '', command: '' };
      },
      isCancelPhrase: (s) => /^(?:cancel|never\s*mind|stop\s+listening)[\s.!?]*$/i.test(String(s || '').trim()),
      isEndConversationPhrase: (s) => /^(?:bye|goodbye|thanks?(?:\s+jarrod)?|that'?s\s+all|done|cancel|never\s*mind|stop\s+listening)[\s.!?]*$/i.test(String(s || '').trim()),
    };

    const mic = document.createElement('button');
    mic.type = 'button'; mic.className = 'phone-mic';
    mic.setAttribute('aria-label', 'Talk to Jarrod');
    mic.innerHTML = ICON.mic;
    send.before(mic);

    // ── Hands-free "Hey Jarrod" wake word + Full Conversation Mode ──────────
    // Once awakened by "Hey Jarrod", Jarrod stays in conversation mode across turns:
    // after each spoken reply, the mic automatically reopens listening directly for
    // your next sentence (no need to repeat "Hey Jarrod") for up to 30s of silence,
    // or until you say "bye" / "thanks Jarrod" / "that's all" / "stop listening".
    // On Android Chrome, continuous=false matches the native SpeechRecognizer model
    // so Turn 2, Turn 3, ... always capture cleanly without going deaf or duplicating words.
    const CONVO_IDLE_MS = 30000;
    let wakeBtn = null;
    let wakeRec = null;
    let wakeAwake = false;
    let inConversation = false;
    let convoDeadline = 0;
    let wakeRestartTimer = 0;
    let wakeCommitTimer = 0;
    let wakeAwakeTimer = 0;
    let wakePendingCmd = '';
    let wakeBackoff = 350;
    let wakeLock = null;
    let manualRec = null;

    const defaultPlaceholder = () => (wakeWordEnabled() ? 'Say "Hey Jarrod"…' : 'Message Jarrod…');
    const paintWake = () => {
      const on = wakeWordEnabled();
      const activeListening = on && (wakeAwake || inConversation);
      if (wakeBtn) {
        wakeBtn.classList.toggle('armed', on && !activeListening);
        wakeBtn.classList.toggle('awake', activeListening);
        wakeBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        wakeBtn.setAttribute('aria-label', !on ? 'Hey Jarrod wake word off' : (activeListening ? 'In voice conversation — listening' : 'Hey Jarrod wake word on'));
        wakeBtn.title = !on ? 'Turn on "Hey Jarrod" hands-free voice' : (activeListening ? 'In voice conversation (tap to turn off)' : 'Hands-free "Hey Jarrod" active (tap to turn off)');
        const lbl = wakeBtn.querySelector('span');
        if (lbl) lbl.textContent = !on ? 'Hey' : (activeListening ? 'Listening…' : 'Hey •');
      }
      if (!manualRec) {
        box.placeholder = activeListening ? 'Keep talking… (say "bye" to stop)' : defaultPlaceholder();
      }
    };

    const releaseWakeLock = () => {
      if (wakeLock) { try { wakeLock.release(); } catch (_) {} wakeLock = null; }
    };
    const acquireWakeLock = async () => {
      if (!wakeWordEnabled() || document.visibilityState !== 'visible' || wakeLock) return;
      try {
        if (navigator.wakeLock && typeof navigator.wakeLock.request === 'function') {
          wakeLock = await navigator.wakeLock.request('screen');
          wakeLock.addEventListener('release', () => { wakeLock = null; });
        }
      } catch (_) {}
    };

    const clearWakeTimers = () => {
      clearTimeout(wakeRestartTimer); wakeRestartTimer = 0;
      clearTimeout(wakeCommitTimer); wakeCommitTimer = 0;
      clearTimeout(wakeAwakeTimer); wakeAwakeTimer = 0;
    };

    const armConversationWindow = () => {
      inConversation = true;
      wakeAwake = true;
      spokenTurnListening = true;
      convoDeadline = Date.now() + CONVO_IDLE_MS;
      clearTimeout(wakeAwakeTimer);
      wakeAwakeTimer = setTimeout(() => {
        if (inConversation && !wakePendingCmd.trim() && !send.classList.contains('btn-stop')) {
          inConversation = false;
          wakeAwake = false;
          spokenTurnListening = false;
          convoDeadline = 0;
          paintWake();
        }
      }, CONVO_IDLE_MS);
    };

    const exitConversation = (notifyMsg = '') => {
      clearWakeTimers();
      wakePendingCmd = '';
      inConversation = false;
      wakeAwake = false;
      spokenTurnListening = false;
      convoDeadline = 0;
      paintWake();
      if (notifyMsg) window.uiManager?.showToast(notifyMsg, 'info', 2000);
    };

    const stopWakeRec = (keepConversation = false) => {
      clearWakeTimers();
      wakePendingCmd = '';
      if (!keepConversation) {
        inConversation = false;
        wakeAwake = false;
        spokenTurnListening = false;
        convoDeadline = 0;
      } else {
        wakeAwake = false;
        spokenTurnListening = false;
      }
      const r = wakeRec;
      wakeRec = null;
      if (r) {
        r.onstart = null; r.onresult = null; r.onerror = null; r.onend = null;
        try { r.abort(); } catch (_) { try { r.stop(); } catch (_) {} }
      }
      paintWake();
    };

    const canRunWake = () => (
      wakeWordEnabled()
      && document.visibilityState === 'visible'
      && !manualRec
      && !send.classList.contains('btn-stop')
      && !(synth && synth.speaking)
    );

    const scheduleWakeRestart = (delayMs) => {
      clearTimeout(wakeRestartTimer);
      if (!canRunWake()) return;
      wakeRestartTimer = setTimeout(() => {
        wakeRestartTimer = 0;
        if (canRunWake() && !wakeRec) startWakeRec();
      }, delayMs);
    };

    const commitWakeCommand = (overrideCmd) => {
      const cmd = String(overrideCmd !== undefined ? overrideCmd : wakePendingCmd).trim();
      clearWakeTimers();
      wakePendingCmd = '';
      if (!cmd) return;
      if (wakeApi.isEndConversationPhrase(cmd)) {
        playCue('cancel');
        box.value = '';
        box.dispatchEvent(new Event('input', { bubbles: true }));
        exitConversation('Voice conversation ended — say "Hey Jarrod" anytime.');
        return;
      }
      playCue('send');
      inConversation = true;
      stopWakeRec(true);
      box.value = cmd;
      box.dispatchEvent(new Event('input', { bubbles: true }));
      if (!send.classList.contains('btn-stop')) {
        spokenTurn = true;
        send.click();
        // Safety fallback for synchronous local UI commands (e.g. "dark mode") that never toggle btn-stop:
        setTimeout(() => {
          if (inConversation && !send.classList.contains('btn-stop') && !(synth && synth.speaking) && !wakeRec && !wakeRestartTimer) {
            resumeWakeAfterSpeech();
          }
        }, 2500);
      }
    };

    const startWakeRec = () => {
      if (!canRunWake() || wakeRec) return;
      acquireWakeLock();
      if (inConversation && (!convoDeadline || Date.now() < convoDeadline)) {
        armConversationWindow();
      } else if (inConversation && Date.now() >= convoDeadline) {
        inConversation = false;
        wakeAwake = false;
        spokenTurnListening = false;
      }

      const r = new Rec();
      r.lang = navigator.language || 'en-AU';
      r.interimResults = true;
      // CRITICAL: Android Chrome SpeechRecognition goes deaf or duplicates after Turn 1 when continuous=true.
      // Single-utterance mode (continuous=false) works reliably every turn on Android and seamlessly loops via onend!
      r.continuous = !IS_ANDROID_BROWSER;
      wakeRec = r;
      let handledThrough = 0;
      let sessionHeard = '';

      r.onstart = () => {
        wakeBackoff = 350;
        paintWake();
      };

      r.onresult = (e) => {
        if (r !== wakeRec) return;
        const startIdx = IS_ANDROID_BROWSER ? 0 : Math.max(handledThrough, e.resultIndex || 0);
        let chunk = '';
        let latestIsFinal = false;
        for (let i = startIdx; i < e.results.length; i++) {
          chunk += (chunk ? ' ' : '') + String(e.results[i][0]?.transcript || '');
          if (i === e.results.length - 1) latestIsFinal = !!e.results[i].isFinal;
        }
        chunk = chunk.replace(/\s+/g, ' ').trim();
        if (!chunk) return;
        sessionHeard = chunk;

        // Android single-utterance mode: show live preview while speaking, then commit cleanly in onend!
        if (IS_ANDROID_BROWSER) {
          if (wakeAwake) {
            const parsed = wakeApi.parseWakePhrase(chunk);
            const liveCmd = parsed.matched ? parsed.command : chunk;
            if (liveCmd) {
              convoDeadline = Date.now() + CONVO_IDLE_MS;
              wakePendingCmd = liveCmd;
              box.value = liveCmd;
              box.dispatchEvent(new Event('input', { bubbles: true }));
            }
          } else {
            const parsed = wakeApi.parseWakePhrase(chunk);
            if (parsed.matched && parsed.command) {
              wakePendingCmd = parsed.command;
              box.value = parsed.command;
              box.dispatchEvent(new Event('input', { bubbles: true }));
            }
          }
          return;
        }

        // Desktop continuous mode
        if (!wakeAwake) {
          const parsed = wakeApi.parseWakePhrase(chunk);
          if (!parsed.matched) {
            if (latestIsFinal) handledThrough = e.results.length;
            return;
          }
          stopSpeaking();
          armConversationWindow();
          playCue('wake');
          paintWake();
          if (parsed.command) {
            wakePendingCmd = parsed.command;
            box.value = wakePendingCmd;
            box.dispatchEvent(new Event('input', { bubbles: true }));
            clearTimeout(wakeCommitTimer);
            wakeCommitTimer = setTimeout(() => {
              handledThrough = e.results.length;
              commitWakeCommand();
            }, latestIsFinal ? 350 : 1050);
          } else {
            if (latestIsFinal) handledThrough = e.results.length;
            window.uiManager?.showToast('Hey Jarrod — listening…', 'info', 2000);
          }
          return;
        }

        const parsed = wakeApi.parseWakePhrase(chunk);
        const cmd = parsed.matched ? parsed.command : chunk;
        if (!cmd) {
          if (latestIsFinal) handledThrough = e.results.length;
          return;
        }
        if (wakeApi.isEndConversationPhrase(cmd)) {
          handledThrough = e.results.length;
          playCue('cancel');
          box.value = '';
          box.dispatchEvent(new Event('input', { bubbles: true }));
          exitConversation('Voice conversation ended — say "Hey Jarrod" anytime.');
          return;
        }
        convoDeadline = Date.now() + CONVO_IDLE_MS;
        wakePendingCmd = cmd;
        box.value = cmd;
        box.dispatchEvent(new Event('input', { bubbles: true }));
        clearTimeout(wakeAwakeTimer);
        wakeAwakeTimer = setTimeout(() => {
          if (wakePendingCmd.trim()) commitWakeCommand();
        }, 7000);
        clearTimeout(wakeCommitTimer);
        wakeCommitTimer = setTimeout(() => {
          handledThrough = e.results.length;
          commitWakeCommand();
        }, latestIsFinal ? 350 : 1150);
      };

      r.onerror = (e) => {
        if (r !== wakeRec) return;
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
          setWakeWordPref(false);
          stopWakeRec(false);
          releaseWakeLock();
          window.uiManager?.showToast('Allow the microphone for this site to use "Hey Jarrod".', 'warning', 6000);
          return;
        }
        if (e.error === 'audio-capture') {
          wakeBackoff = Math.min(wakeBackoff * 2, 2500);
        }
      };

      r.onend = () => {
        if (r !== wakeRec) return;
        wakeRec = null;

        if (IS_ANDROID_BROWSER) {
          const heard = sessionHeard.trim();
          sessionHeard = '';
          if (heard) {
            if (!wakeAwake) {
              const parsed = wakeApi.parseWakePhrase(heard);
              if (parsed.matched) {
                stopSpeaking();
                armConversationWindow();
                paintWake();
                if (parsed.command) {
                  commitWakeCommand(parsed.command);
                  return;
                }
                window.uiManager?.showToast('Hey Jarrod — listening…', 'info', 2000);
                scheduleWakeRestart(250);
                return;
              }
            } else {
              const parsed = wakeApi.parseWakePhrase(heard);
              const cmd = (parsed.matched ? parsed.command : heard).trim();
              if (cmd) {
                commitWakeCommand(cmd);
                return;
              }
            }
          }
          // Nothing usable heard in this utterance: keep conversation alive until convoDeadline expires.
          if (!inConversation || (convoDeadline && Date.now() >= convoDeadline)) {
            inConversation = false;
            wakeAwake = false;
            spokenTurnListening = false;
            convoDeadline = 0;
          }
          paintWake();
          if (canRunWake()) {
            scheduleWakeRestart(inConversation ? 350 : wakeBackoff);
            if (!inConversation) wakeBackoff = Math.min(wakeBackoff + 150, 1000);
          }
          return;
        }

        // Desktop continuous mode onend
        if (wakeAwake && wakePendingCmd.trim()) {
          commitWakeCommand();
          return;
        }
        if (!inConversation || (convoDeadline && Date.now() >= convoDeadline)) {
          inConversation = false;
          wakeAwake = false;
          spokenTurnListening = false;
          convoDeadline = 0;
        }
        paintWake();
        if (canRunWake()) {
          const delay = inConversation ? 250 : wakeBackoff;
          wakeBackoff = Math.min(wakeBackoff + 200, 1200);
          scheduleWakeRestart(delay);
        }
      };

      try {
        r.start();
      } catch (_) {
        wakeRec = null;
        scheduleWakeRestart(700);
      }
    };

    resumeWakeAfterSpeech = () => {
      if (!wakeWordEnabled() || document.visibilityState !== 'visible' || manualRec || send.classList.contains('btn-stop')) return;
      if (inConversation) {
        convoDeadline = Date.now() + CONVO_IDLE_MS;
        clearTimeout(wakeRestartTimer);
        wakeRestartTimer = setTimeout(() => {
          wakeRestartTimer = 0;
          if (!wakeWordEnabled() || document.visibilityState !== 'visible' || manualRec || send.classList.contains('btn-stop')) return;
          if (synth && synth.speaking && !speakingBtn) { try { synth.cancel(); } catch (_) {} }
          if (canRunWake() && inConversation) {
            playCue('wake');
            if (!wakeRec) startWakeRec();
          }
        }, 700);
      } else {
        clearTimeout(wakeRestartTimer);
        wakeRestartTimer = setTimeout(() => {
          wakeRestartTimer = 0;
          if (synth && synth.speaking && !speakingBtn) { try { synth.cancel(); } catch (_) {} }
          if (canRunWake() && !wakeRec) startWakeRec();
        }, 700);
      }
    };

    if (headerRight) {
      wakeBtn = document.createElement('button');
      wakeBtn.type = 'button';
      wakeBtn.className = 'phone-icon-btn phone-wake';
      wakeBtn.innerHTML = `${ICON.wake}<span>Hey</span>`;
      wakeBtn.addEventListener('click', () => {
        const next = !wakeWordEnabled();
        setWakeWordPref(next);
        if (next) {
          stopSpeaking();
          startWakeRec();
          window.uiManager?.showToast('Hands-free on — say "Hey Jarrod" to start a conversation.', 'success', 2800);
        } else {
          stopWakeRec(false);
          releaseWakeLock();
          window.uiManager?.showToast('Hey Jarrod wake word off.', 'info', 2000);
        }
      });
      headerRight.prepend(wakeBtn);
    }

    window.addEventListener('jarrod-hey-jarrod', () => {
      paintWake();
      if (wakeWordEnabled()) {
        if (canRunWake() && !wakeRec) startWakeRec();
      } else {
        stopWakeRec(false);
        releaseWakeLock();
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        stopWakeRec(false);
        releaseWakeLock();
      } else if (canRunWake()) {
        scheduleWakeRestart(350);
      }
    });

    // Pause wake listener whenever Jarrod starts replying (keep inConversation intact so it resumes in conversation!).
    new MutationObserver(() => {
      if (send.classList.contains('btn-stop') && wakeRec) stopWakeRec(inConversation);
    }).observe(send, { attributes: true, attributeFilter: ['class'] });

    paintWake();
    if (canRunWake()) scheduleWakeRestart(600);
    // Android Chrome sometimes blocks SpeechRecognition.start() before a user gesture after reload:
    // the first tap or keypress anywhere arms it seamlessly.
    const gestureArm = () => {
      if (canRunWake() && !wakeRec) startWakeRec();
    };
    document.addEventListener('pointerdown', gestureArm, { passive: true });
    document.addEventListener('keydown', gestureArm, { passive: true });

    // ── Manual push-to-talk mic button ──────────────────────────────────────
    const stopManual = () => { if (manualRec) manualRec.stop(); };
    mic.addEventListener('click', () => {
      if (manualRec) return stopManual();
      stopWakeRec(false);
      stopSpeaking(); spokenTurnListening = true;
      manualRec = new Rec();
      manualRec.lang = navigator.language || 'en-AU';
      manualRec.interimResults = true;
      manualRec.continuous = false;
      let heard = '';
      mic.classList.add('listening'); mic.setAttribute('aria-label', 'Stop listening');
      box.placeholder = 'Listening…';
      manualRec.onresult = (e) => {
        heard = Array.from(e.results).map((r) => r[0].transcript).join('');
        box.value = heard; box.dispatchEvent(new Event('input', { bubbles: true }));
      };
      manualRec.onerror = (e) => {
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed')
          window.uiManager?.showToast('Allow the microphone for this site (tap the lock icon in the address bar).', 'warning', 6000);
      };
      manualRec.onend = () => {
        manualRec = null; spokenTurnListening = false;
        mic.classList.remove('listening'); mic.setAttribute('aria-label', 'Talk to Jarrod');
        box.placeholder = defaultPlaceholder();
        if (heard.trim() && !send.classList.contains('btn-stop')) { spokenTurn = true; send.click(); }
        else if (canRunWake()) scheduleWakeRestart(400);
      };
      try { manualRec.start(); } catch (e) {
        manualRec = null;
        spokenTurnListening = false;
        mic.classList.remove('listening');
        mic.setAttribute('aria-label', 'Talk to Jarrod');
        box.placeholder = defaultPlaceholder();
        if (canRunWake()) scheduleWakeRestart(600);
      }
    });
  }

  // Settings on the full server: AI first, then Workspace, Custom instructions and
  // Updates folded away. renderer.js re-renders #zone-config-panel on every load, so this
  // regroups each new render. Field ids stay the same, so renderer.js still saves them.
  function groupSettings() {
    const panel = document.getElementById('tab-content-config');
    const zone = document.getElementById('zone-config-panel');
    if (!panel || !zone) return;
    const LABELS = {
      'cfg-ai-provider': 'AI engine', 'cfg-ai-model': 'Model', 'cfg-ai-apikey': 'API key',
      'cfg-proj-name': 'Project name', 'cfg-watch-patterns': 'Files to watch (comma separated)',
      'cfg-cmd-start': 'Start command', 'cfg-cmd-sync': 'Sync command', 'cfg-cmd-build': 'Build command',
      'new-directive-text': 'New instruction',
    };
    const field = (id) => {
      const el = zone.querySelector('#' + id);
      if (!el) return null;
      let wrap = el.parentElement;
      while (wrap && wrap !== zone && !wrap.querySelector(':scope > label')) wrap = wrap.parentElement;
      if (!wrap || wrap === zone) return null;
      const lab = wrap.querySelector(':scope > label');
      if (LABELS[id]) lab.textContent = LABELS[id];
      lab.htmlFor = id;
      return wrap;
    };
    const section = (title, open, hint) => {
      const el = document.createElement(open ? 'section' : 'details');
      el.className = 'ph-group';
      const h = document.createElement(open ? 'h2' : 'summary');
      if (open) h.className = 'ph-group-title';
      h.textContent = title;
      el.appendChild(h);
      if (hint) { const p = document.createElement('p'); p.className = 'ph-hint'; p.textContent = hint; el.appendChild(p); }
      return el;
    };
    // The Workspace buttons and the Updates card are not part of the re-rendered zone: keep
    // them, and put them back into each new grouping.
    const actionsBar = panel.querySelector('.tab-actions');
    const updates = document.getElementById('update-section');
    const directives = () => {
      const q = (id) => zone.querySelector('#' + id);
      const list = q('directives-list-container');
      const card = list && list.closest('.panel-card');
      const di = section('Custom instructions', false, 'Jarrod follows these in every chat.');
      if (card) {
        const h = card.querySelector(':scope > h3'); if (h) h.classList.add('ph-hidden');
        const p = card.querySelector(':scope > p'); if (p) p.classList.add('ph-hidden');
        field('new-directive-text');
        const add = q('btn-add-directive'); if (add) add.textContent = 'Add instruction';
        for (const b of card.querySelectorAll('.delete-directive-btn')) b.textContent = 'Delete';
        while (card.firstChild) di.appendChild(card.firstChild);
        card.classList.add('ph-hidden');
      }
      return card ? di : null;
    };
    const regroup = () => {
      // The grouping lives inside the zone, so the next render replaces it whole and no
      // field id is ever on the page twice (renderer.js binds by id right after rendering).
      const q = (id) => zone.querySelector('#' + id);
      if (!q('cfg-ai-provider') || zone.querySelector(':scope > .ph-settings')) return;
      // The installed app keeps its own DeepSeek card, plus App Updates and Custom instructions.
      if (!FULL) {
        const box = document.createElement('div');
        box.className = 'ph-settings';
        if (MODE === 'app' && updates) {
          const ver = window.JarrodApp && typeof window.JarrodApp.getAppVersion === 'function'
            ? window.JarrodApp.getAppVersion() : null;
          const hint = ver ? `Installed build: v${ver.version} (${ver.cache}).` : 'Check for and download the latest app version.';
          const up = section('App Updates', true, hint);
          const statusEl = updates.querySelector('#update-status');
          if (statusEl && /Check whether a newer version/.test(statusEl.textContent)) {
            statusEl.textContent = 'Tap Check for updates to download the latest Jarrod Phone App from GitHub Pages.';
          }
          const actionsEl = updates.querySelector('.update-actions');
          if (actionsEl && !updates.querySelector('#btn-redownload-app')) {
            const redl = document.createElement('button');
            redl.type = 'button';
            redl.id = 'btn-redownload-app';
            redl.className = 'btn btn-ghost';
            redl.textContent = 'RE-DOWNLOAD LATEST';
            redl.addEventListener('click', async () => {
              if (!window.ElectronAgent || typeof window.ElectronAgent.applyUpdate !== 'function') return;
              redl.disabled = true;
              if (statusEl) statusEl.textContent = 'Downloading latest app build…';
              try {
                const r = await window.ElectronAgent.applyUpdate({ force: true });
                if (statusEl) statusEl.textContent = (r && r.message) || 'Updated.';
                if (r && r.ok) { setTimeout(() => location.reload(), 600); return; }
              } catch (e) {
                if (statusEl) statusEl.textContent = `Download failed: ${e.message}`;
              }
              redl.disabled = false;
            });
            actionsEl.appendChild(redl);
          }
          up.appendChild(updates);
          box.appendChild(up);
        }
        const di = directives();
        if (di) box.appendChild(di);
        if (box.childElementCount) zone.prepend(box);
        return;
      }
      const box = document.createElement('div'); box.className = 'ph-settings';

      const ai = section('AI', true);
      for (const id of ['cfg-ai-provider', 'cfg-ai-model', 'cfg-ai-apikey']) { const f = field(id); if (f) ai.appendChild(f); }
      for (const id of ['cfg-auto-allow-prompts', 'cfg-god-mode']) {
        const cb = q(id);
        if (cb && cb.closest('label')) {
          const lbl = cb.closest('label');
          lbl.classList.add('ph-switch');
          ai.appendChild(lbl);
        }
      }
      // Hide duplicate desktop Talk-Back checkbox (phone UI provides its own Talk-Back toggle below)
      const deskTb = q('cfg-talkback');
      if (deskTb && deskTb.closest('label')) deskTb.closest('label').classList.add('ph-hidden');
      const save = q('btn-save-cfg');
      if (save) { save.textContent = 'Save settings'; ai.appendChild(save); }
      const auto = q('btn-auto-detect-sync');
      if (auto) { auto.textContent = 'Auto: best engine, model and agent'; ai.appendChild(auto); }
      if (window.speechSynthesis) {
        const row = document.createElement('label'); row.className = 'ph-switch';
        const cb = document.createElement('input'); cb.type = 'checkbox'; cb.dataset.talkbackSwitch = '1'; cb.checked = readAloudAlways();
        cb.addEventListener('change', () => { try { localStorage.setItem(VOICE_KEY, cb.checked ? '1' : '0'); } catch (e) {} window.dispatchEvent(new Event('jarrod-talkback')); });
        const t = document.createElement('span'); t.textContent = 'Talk-back: read every reply aloud (replies to what you say are always read)';
        row.append(cb, t); ai.appendChild(row);
      }
      if (window.SpeechRecognition || window.webkitSpeechRecognition) {
        const row = document.createElement('label'); row.className = 'ph-switch';
        const cb = document.createElement('input'); cb.type = 'checkbox'; cb.dataset.wakeSwitch = '1'; cb.checked = wakeWordEnabled();
        cb.addEventListener('change', () => setWakeWordPref(cb.checked));
        const t = document.createElement('span'); t.textContent = '"Hey Jarrod" wake word: hands-free listening (say "Hey Jarrod" + your command)';
        row.append(cb, t); ai.appendChild(row);
      }

      const ws = section('Workspace', false);
      const pathLabel = [...zone.querySelectorAll('label')].find((l) => /WORKSPACE PATH/i.test(l.textContent));
      if (pathLabel) { pathLabel.textContent = 'Folder'; const v = pathLabel.nextElementSibling; if (v) v.classList.add('ph-path'); ws.appendChild(pathLabel.parentElement); }
      if (actionsBar) ws.appendChild(actionsBar);
      for (const id of ['cfg-proj-name', 'cfg-watch-patterns', 'cfg-cmd-start', 'cfg-cmd-sync', 'cfg-cmd-build']) { const f = field(id); if (f) ws.appendChild(f); }
      const wsNote = document.createElement('p'); wsNote.className = 'ph-hint';
      wsNote.textContent = 'Save settings (under AI) also saves these.';
      ws.appendChild(wsNote);

      const di = directives() || section('Custom instructions', false);

      const themeSection = () => {
        const sec = section('Appearance', false);
        const grid = document.createElement('div');
        grid.className = 'ph-theme-grid';
        const THEMES = [
          ['neon', 'Neon'], ['light', 'Light'], ['aurora', 'Aurora'],
          ['matrix', 'Matrix'], ['retro', 'Retro 90s'], ['magma', 'Magma'],
          ['deepsea', 'Deepsea'], ['cosmos', 'Cosmos'], ['mono', 'Mono'],
        ];
        const paintThemes = () => {
          const cur = window.uiManager?.state?.theme || 'neon';
          for (const b of grid.querySelectorAll('button')) b.classList.toggle('active', b.dataset.phTheme === cur);
        };
        for (const [id, label] of THEMES) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'ph-theme-btn';
          btn.dataset.phTheme = id;
          btn.textContent = label;
          btn.addEventListener('click', () => {
            window.uiManager?.clearThemeBlockingStyles?.();
            window.uiManager?.setTheme?.(id);
            paintThemes();
          });
          grid.appendChild(btn);
        }
        paintThemes();
        sec.appendChild(grid);
        return sec;
      };

      const up = section('Updates', false);
      if (updates) up.appendChild(updates);

      box.append(ai, themeSection(), ws, di, up);
      // Hide the emptied desktop panel; anything the UI Builder placed in the zone stays.
      for (const el of zone.children) if (el.classList.contains('panel') && !el.querySelector('input, select, textarea, button')) el.classList.add('ph-hidden');
      zone.prepend(box);
    };
    new MutationObserver(regroup).observe(zone, { childList: true });
    window.addEventListener('jarrod-talkback', () => {
      const cb = zone.querySelector('input[data-talkback-switch="1"]');
      if (cb) cb.checked = readAloudAlways();
    });
    window.addEventListener('jarrod-hey-jarrod', () => {
      const cb = zone.querySelector('input[data-wake-switch="1"]');
      if (cb) cb.checked = wakeWordEnabled();
    });
    regroup();
  }

  // Connections overview: AI engines (with fallback), GitHub, phone features, MCP.
  async function refreshConnections(list) {
    const api = window.ElectronAgent;
    if (!list || !api || typeof api.getConnections !== 'function') return;
    let c;
    try { c = await api.getConnections(); } catch (e) { list.textContent = 'Could not check connections.'; return; }
    list.replaceChildren();
    const row = (label, ok, detail, extra) => {
      const r = document.createElement('div'); r.className = 'phone-conn-row';
      const dot = document.createElement('span'); dot.className = `phone-conn-dot ${ok ? 'ok' : 'off'}`; dot.setAttribute('aria-hidden', 'true');
      const txt = document.createElement('div'); txt.className = 'phone-conn-text';
      const l = document.createElement('strong'); l.textContent = label;
      const d = document.createElement('span'); d.textContent = `${ok ? '' : 'Not connected · '}${detail || ''}`;
      txt.append(l, d);
      r.append(dot, txt);
      if (extra) r.appendChild(extra);
      list.appendChild(r);
    };
    const head = (t) => { const h = document.createElement('div'); h.className = 'phone-conn-head'; h.textContent = t; list.appendChild(h); };
    head(`AI engines${c.fallback ? ' · automatic fallback on' : ''}`);
    for (const e of c.engines || []) row(e.label, e.ok, e.detail);
    head('Services');
    if (c.github) row('GitHub', c.github.ok, c.github.detail);
    if (c.phone) row('Phone features', c.phone.ok, c.phone.detail);
    if (c.mcp) {
      const copy = document.createElement('button');
      copy.type = 'button'; copy.className = 'phone-icon-btn'; copy.textContent = 'Copy';
      copy.title = c.mcp.command;
      copy.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(c.mcp.command); copy.textContent = 'Copied'; }
        catch (e) { copy.textContent = 'Copy failed'; }
        setTimeout(() => { copy.textContent = 'Copy'; }, 1500);
      });
      row('Claude Code (MCP)', c.mcp.ok, `${c.mcp.detail}. Copy the setup command:`, copy);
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

    // Main Jarrod Agent server card: directs companion PWA users to the main jarrodagent server.
    const mainCard = document.createElement('section');
    mainCard.className = 'phone-ai-card';
    mainCard.setAttribute('aria-labelledby', 'main-app-card-title');
    const mh = document.createElement('h3'); mh.id = 'main-app-card-title'; mh.textContent = 'Main Jarrod Agent App';
    const mIntro = document.createElement('p');
    mIntro.className = 'phone-ai-note';
    mIntro.append('The main Jarrod Agent app (Oracle Cloud + Tailscale, Android Termux, multi-AI fallback, ADB, and tools) lives at ');
    const repoLink = document.createElement('a');
    repoLink.href = 'https://github.com/jarrodcox1992/jarrodagent';
    repoLink.target = '_blank';
    repoLink.rel = 'noopener';
    repoLink.textContent = 'jarrodcox1992/jarrodagent';
    mIntro.append(repoLink, '. Paste your private Jarrod server link below to jump straight there.');

    const urlLabel = document.createElement('label'); urlLabel.htmlFor = 'main-server-url'; urlLabel.textContent = 'Main server URL';
    const urlInput = document.createElement('input');
    urlInput.id = 'main-server-url'; urlInput.type = 'url'; urlInput.autocomplete = 'off'; urlInput.spellcheck = false;
    urlInput.placeholder = 'https://jarrod.your-tailnet.ts.net/#token=…';
    try { urlInput.value = localStorage.getItem(MAIN_URL_KEY) || ''; } catch (e) {}

    const autoRow = document.createElement('label'); autoRow.className = 'ph-switch';
    const autoCb = document.createElement('input'); autoCb.type = 'checkbox';
    try { autoCb.checked = localStorage.getItem(MAIN_AUTO_KEY) === '1'; } catch (e) {}
    const autoText = document.createElement('span'); autoText.textContent = 'Auto-open main Jarrod server on launch (use ?stay=1 to return here)';
    autoRow.append(autoCb, autoText);

    const mActions = document.createElement('div'); mActions.className = 'phone-ai-row';
    const openBtn = document.createElement('button'); openBtn.type = 'button'; openBtn.className = 'phone-primary'; openBtn.textContent = 'Save & open main app';
    const clearBtn = document.createElement('button'); clearBtn.type = 'button'; clearBtn.className = 'phone-icon-btn'; clearBtn.textContent = 'Clear';
    mActions.append(openBtn, clearBtn);
    const mStatus = document.createElement('p'); mStatus.className = 'phone-ai-status'; mStatus.setAttribute('role', 'status');
    mStatus.textContent = urlInput.value ? 'Main server link saved.' : 'No server link saved yet.';

    openBtn.addEventListener('click', () => {
      const val = urlInput.value.trim();
      if (!isSafeServerUrl(val)) {
        mStatus.textContent = 'Enter a valid https:// (or http://127.0.0.1) Jarrod server URL.';
        urlInput.focus();
        return;
      }
      try {
        localStorage.setItem(MAIN_URL_KEY, val);
        localStorage.setItem(MAIN_AUTO_KEY, autoCb.checked ? '1' : '0');
      } catch (e) {}
      mStatus.textContent = 'Opening Main Jarrod Agent App…';
      location.href = val;
    });
    autoCb.addEventListener('change', () => {
      try { localStorage.setItem(MAIN_AUTO_KEY, autoCb.checked ? '1' : '0'); } catch (e) {}
    });
    clearBtn.addEventListener('click', () => {
      urlInput.value = '';
      autoCb.checked = false;
      try { localStorage.removeItem(MAIN_URL_KEY); localStorage.setItem(MAIN_AUTO_KEY, '0'); } catch (e) {}
      mStatus.textContent = 'Main server link cleared.';
    });
    mainCard.append(mh, mIntro, urlLabel, urlInput, autoRow, mActions, mStatus);

    const header = panel.querySelector('.tab-header');
    if (header) header.after(mainCard, card); else panel.prepend(mainCard, card);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
