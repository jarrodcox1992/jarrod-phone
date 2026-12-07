// 🚀 JARROD AGENT CORE — MASTER BRAIN v12.0 (QUANTUM NEXUS EDITION)
// Holographic Quantum Nexus Engine // Neural Map • Live Metrics • Command Palette

// --- Quantum Boot Sequence ---
function initiateBootSequence() {
  console.log('[BOOT] initiateBootSequence started');
  const loader = document.getElementById('quantum-loader');
  const percentText = document.getElementById('load-percentage');
  const progressFill = document.getElementById('load-progress-fill');
  const subtext = document.getElementById('loader-subtext');

  console.log('[BOOT] Elements found:', {
    loader: !!loader,
    percentText: !!percentText,
    progressFill: !!progressFill,
    subtext: !!subtext
  });

  const stages = [
    { threshold: 15, text: "Booting Quantum Core Matrices..." },
    { threshold: 35, text: "Linking Neural Pathway Bridges..." },
    { threshold: 55, text: "Calibrating Nexus Grid Architecture..." },
    { threshold: 75, text: "Syncing Multiverse State Layers..." },
    { threshold: 90, text: "Activating Holographic Interface..." },
    { threshold: 100, text: "QUANTUM NEXUS ONLINE." }
  ];

  let progress = 0;
  console.log('[BOOT] Starting progress interval');
  const interval = setInterval(() => {
    progress += Math.floor(Math.random() * 4) + 1;
    if (progress > 100) progress = 100;

    console.log('[BOOT] Progress:', progress);
    if (percentText) percentText.textContent = progress;
    if (progressFill) progressFill.style.width = `${progress}%`;

    const stage = stages.find(s => progress <= s.threshold);
    if (stage && subtext) subtext.textContent = stage.text;

    if (progress === 100) {
      console.log('[BOOT] Progress reached 100, clearing interval');
      clearInterval(interval);
      setTimeout(() => {
        console.log('[BOOT] Hiding loader overlay');
        if (loader) loader.classList.add('hidden');
        appendLogLine('⚡ QUANTUM NEXUS v12.0 ONLINE. WELCOME, DEVELOPER.', 'success');
        // Fire initial toast
        setTimeout(() => window.uiManager?.showToast('Quantum Nexus v12.0 Online ⚡', 'success', 4000), 500);
        
        // Auto-start watcher
        setTimeout(() => {
          if (!window.isWatcherActive) {
            window.ElectronAgent.startWatcher();
          }
        }, 1000);
      }, 800);
    }
  }, 60);
}

// ── PORTAL: Inter-PID State Auto-Save & Transfer (renderer client) ────────
// Talks to the main-process Portal via window.ElectronAgent. Loads continuity
// (theme, topics) on boot, saves workflow state after each AI response, and
// listens for live portal-state updates broadcast from other PIDs.
const PortalClient = {
  // Persist workflow continuity after each AI pathway execution
  save(overrides) {
    try {
      const o = Object.assign({}, overrides || {});
      // Record the theme actually in use, so the next start restores it.
      const theme = window.uiManager && window.uiManager.state && window.uiManager.state.theme;
      if (theme) o.ui = Object.assign({}, o.ui, { activeTheme: theme });
      window.ElectronAgent.portalSave(o);
      this.showStatus({ lastSaved: new Date().toISOString() });
    } catch (e) {
      console.error('[Portal] save failed:', e);
    }
  },

  // Real-time broadcast of a partial state delta to the main process
  sync(delta) {
    try {
      window.ElectronAgent.portalSync(delta);
    } catch (e) {
      console.error('[Portal] sync failed:', e);
    }
  },

  // HUD line in System Pulse: last save time, and whether this start restored settings.
  status: { lastSaved: null, continuity: null },
  showStatus(patch) {
    Object.assign(this.status, patch || {});
    const el = document.getElementById('stat-portal-sidebar');
    if (!el) return;
    const t = this.status.lastSaved ? new Date(this.status.lastSaved) : null;
    const when = t && !isNaN(t) ? t.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: clockHour12 }) : '—';
    const c = this.status.continuity;
    el.textContent = `saved ${when}${c && c.configApplied ? ' · restored ✓' : ''}`;
    el.title = c ? (c.configApplied ? 'Settings were restored from the previous run.' : `Settings not restored: ${c.reason || 'nothing saved'}`) : '';
  },

  // Apply a loaded portal state to the live UI
  applyState(state) {
    if (!state) return;
    if (state.timestamps && state.timestamps.lastSaved) this.showStatus({ lastSaved: state.timestamps.lastSaved });
    // Theme continuity: override local theme if portal has a different saved one
    if (state.ui && state.ui.activeTheme && window.uiManager) {
      const savedTheme = state.ui.activeTheme;
      if (savedTheme && savedTheme !== window.uiManager.state.theme) {
        window.uiManager.setTheme(savedTheme);
        appendLogLine(`[PORTAL] Theme continuity applied: ${savedTheme}`, 'system');
      }
    }
    // Discussion topics continuity (mirror into UI manager self-learning if present)
    if (state.memory && Array.isArray(state.memory.discussionTopics) && window.uiManager?.state?.selfLearning) {
      const sl = window.uiManager.state.selfLearning;
      state.memory.discussionTopics.forEach(t => {
        if (!sl.recentTopics?.includes(t)) {
          (sl.recentTopics = sl.recentTopics || []).push(t);
        }
      });
    }
  },

  // Load continuity from the previous PID on startup
  async load() {
    try {
      const res = await window.ElectronAgent.portalLoad();
      if (res && res.ok && res.state) {
        if (res.continuity) this.showStatus({ continuity: res.continuity });
        this.applyState(res.state);
        appendLogLine('[PORTAL] Continuity loaded from previous PID.', 'system');
      }
    } catch (e) {
      console.error('[Portal] load failed:', e);
    }
  },

  // Subscribe to live portal-state updates from other PIDs
  listen() {
    if (window.ElectronAgent.onPortalStateUpdate) {
      window.ElectronAgent.onPortalStateUpdate((state) => this.applyState(state));
    }
  }
};

// Auto-save on tab/window close so state is never lost on a hard exit
window.addEventListener('beforeunload', () => {
  PortalClient.save();
  cleanupRenderer();
});
window.PortalClient = PortalClient;

// Start boot immediately
function initApp() {
  console.log('[BOOT] initApp started');
  // Initialize subsystems — wrapped so boot sequence always fires
  try { uiManager?.init(); } catch (e) { console.error('[BOOT] uiManager init failed:', e); }
  try { initUIBuilder?.(); } catch (e) { console.error('[BOOT] initUIBuilder failed:', e); }
  try { initCollapsiblePanels?.(); } catch (e) { console.error('[BOOT] initCollapsiblePanels failed:', e); }
  try { renderAgentToolbar?.(); } catch (e) { console.error('[BOOT] renderAgentToolbar failed:', e); }
  try { initSavedChats?.(); } catch (e) { console.error('[BOOT] initSavedChats failed:', e); }
  try { startMetricsPolling?.(); } catch (e) { console.error('[BOOT] startMetricsPolling failed:', e); }
  // Reset to original defaults: neon theme, no injected components
  try {
    const storedState = localStorage.getItem('jarrod_ui_state');
    if (storedState) {
      const parsed = JSON.parse(storedState);
      if (parsed.theme !== 'neon' || parsed.components?.length > 0) {
        const antigravityComp = parsed.components?.find(c => c.id === 'antigravity-status');
        if (antigravityComp) uiManager?.deleteComponent('antigravity-status');
        if (parsed.theme !== 'neon') uiManager?.setTheme('neon');
      }
    }
  } catch (e) { console.error('[BOOT] theme reset failed:', e); }

  // PORTAL: load inter-PID continuity (theme, topics) on boot, and subscribe to live updates
  try { PortalClient.load(); PortalClient.listen(); } catch (e) { console.error('[BOOT] portal load failed:', e); }

  // Inject defense CSS overrides for ecosystem protection
  try {
    const defenseStyle = document.createElement('style');
    defenseStyle.textContent = `
      .defense-active { border-color: var(--plasma-red) !important; box-shadow: 0 0 30px rgba(255,0,0,0.3) !important; }
      .defense-warning { border-color: var(--plasma-gold) !important; box-shadow: 0 0 20px rgba(255,200,0,0.2) !important; }
      .defense-healthy { border-color: var(--plasma-green) !important; }
      @keyframes defense-pulse { 0%,100% { opacity:1; } 50% { opacity:0.5; } }
      .defense-critical { animation: defense-pulse 1s infinite; }
    `;
    document.head.appendChild(defenseStyle);
  } catch (e) { console.error('[BOOT] defense CSS failed:', e); }
  // BOOT SEQUENCE: always fires, even if subsystems above failed
  initiateBootSequence();

  // ─── MAXIMUM DEFENSE: Always-Alive Heartbeat ─────────────────────────
  setInterval(() => {
    if (!isBootComplete) return;

    // Reconnect AI engine if it went down
    if (!isAiEngineActive) {
      window.ElectronAgent.startAiEngine();
      appendLogLine('[DEFENSE] AI engine auto-reconnected', 'success');
    }
    // Reconnect watcher if it went down
    if (!isWatcherActive) {
      window.ElectronAgent.startWatcher();
      appendLogLine('[DEFENSE] Watcher auto-reconnected', 'success');
    }
    // Project app auto-restart enabled — auto sync watch mode and app PID every time
    // Only attempt restart if a project app was previously running or a valid project exists
    if (!isProjectAppRunning && activeWorkspacePath) {
      // Main process decides: skips if there's no project, the user stopped it,
      // or it keeps crashing on launch (and logs the reason).
      window.ElectronAgent.autoStartProjectApp();
    }
    // Defense visual indicator & Master health pulse
    const defenseBadge = document.getElementById('mon-master');
    if (defenseBadge) {
      updateMonitor('mon-master', true, 'MASTER ONLINE', 'MASTER OFFLINE');
      const dot = defenseBadge.querySelector('.status-dot');
      if (dot) {
        dot.classList.add('pulse-glow');
        setTimeout(() => { dot.classList.remove('pulse-glow'); }, 500);
      }
    }
    // (updatePulse already runs on its own 5s interval — no extra call here)
  }, 12000); // Performance-optimized check every 12 seconds

  // ─── Ecosystem Connection: Force all services on boot ────────────────
  setTimeout(() => {
    appendLogLine('[ECOSYSTEM] Connecting all neural bridges...', 'system');
    window.ElectronAgent.startAiEngine();
    window.ElectronAgent.startWatcher();
    appendLogLine('[ECOSYSTEM] All systems connected and operational.', 'success');
  }, 5000);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

// --- Universal Utility: Safe Element Access ---
const getEl = (id) => document.getElementById(id);
const queryAll = (sel) => document.querySelectorAll(sel);

// --- State Engine ---
let activeWorkspacePath = '';
let currentWorkspaceConfig = null;
let isWatcherActive = false;
let isProjectAppRunning = false;
let isAiEngineActive = false;
// Whether the configured provider can actually answer, as main.js last probed it.
let aiReady = { state: 'checking', provider: null, model: null, reason: '' };
const isAiReady = () => isAiEngineActive && aiReady.state === 'ready';
// One description of the AI's state for every indicator: short label, colour, tooltip.
function aiStatusView() {
  if (!isAiEngineActive) return { label: 'OFF', color: 'var(--text-muted)', reason: 'The AI engine is switched off.' };
  const who = [aiReady.provider, aiReady.model].filter(Boolean).join(' · ');
  switch (aiReady.state) {
    case 'ready': return { label: who ? `READY (${who})` : 'READY', color: 'var(--green)', reason: '' };
    case 'not_configured': return { label: 'NOT SET UP', color: 'var(--gold)', reason: aiReady.reason };
    case 'unreachable': return { label: 'UNREACHABLE', color: 'var(--red)', reason: aiReady.reason };
    case 'checking': return { label: 'CHECKING', color: 'var(--text-muted)', reason: 'Checking whether the AI provider answers…' };
    default: return { label: 'UNKNOWN', color: 'var(--text-muted)', reason: aiReady.reason };
  }
}
function renderAiMonitor() {
  const v = aiStatusView();
  updateMonitor('mon-ai', isAiReady(), 'AI READY', `AI ${v.label}`);
  const mon = getEl('mon-ai');
  if (mon) mon.title = v.reason || '';
  // Pulse's AI line follows the same push, not the metrics timer.
  for (const id of ['stat-ai-engine', 'stat-ai-engine-sidebar']) {
    const el = getEl(id);
    if (el) { el.textContent = v.label; el.title = v.reason || ''; }
  }
}
let currentActiveBuild = null;
let runningScripts = new Map();
let attachedContextFiles = [];
let aiHistory = [];
// How much conversation goes with each request (most recent messages), and how much
// is kept in memory. The full chat is still saved to disk as before.
const AI_HISTORY_SEND_LIMIT = 40;   // = last 20 exchanges
const AI_HISTORY_KEEP_LIMIT = 400;
let mergeMode = false;
let autoRelaunch = true;
let openCodeMode = true;
let autoAgent = true;
let currentTheme = 'cosmos';
let currentAgentId = 'jarrod';
let currentAiProviderName = 'OLLAMA'; // Tracks active provider for HUD label
let isBootComplete = false;
let metricsInterval = null; // the system-metrics background poll (see startMetricsPolling)
let fpsFrames = 0;
let fpsLast = performance.now();
let currentFps = 60;

// Track all module-level intervals for clean shutdown
const rendererIntervals = [];
function registerInterval(id) { rendererIntervals.push(id); }
function cleanupRenderer() {
  rendererIntervals.forEach(id => clearInterval(id)); rendererIntervals.length = 0;
  backgroundPolls.forEach(p => p.stop());
}

// Background polls that only refresh what is on screen. They stop while the page is
// hidden and resume when it is shown again: refreshOnShow polls run at once, the
// others only if their interval has passed. `ms` may be a function (read each time).
const backgroundPolls = [];
function backgroundPoll(fn, ms, { refreshOnShow = true } = {}) {
  const interval = () => (typeof ms === 'function' ? ms() : ms);
  const p = { timer: null, last: Date.now(), refreshOnShow };
  p.run = () => {
    p.last = Date.now();
    try { Promise.resolve(fn()).catch(e => console.warn('[POLL]', e)); } catch (e) { console.warn('[POLL]', e); }
  };
  p.schedule = (delay = interval()) => {
    clearTimeout(p.timer);
    p.timer = setTimeout(() => {
      p.timer = null;
      if (document.hidden) return;
      p.run();
      p.schedule();
    }, delay);
  };
  p.stop = () => { clearTimeout(p.timer); p.timer = null; };
  p.kick = () => { p.run(); p.schedule(); }; // refresh now, then on the usual interval
  p.resume = () => {
    if (p.refreshOnShow) return p.kick();
    p.schedule(Math.max(0, interval() - (Date.now() - p.last)));
  };
  backgroundPolls.push(p);
  return p;
}
document.addEventListener('visibilitychange', () => {
  for (const p of backgroundPolls) document.hidden ? p.stop() : p.resume();
});

// ─── Universal Action Binder ──────────────────────────────────────────────────
const bindAction = (id, fn) => getEl(id)?.addEventListener('click', fn);

// ─── 1. Navigation & Tab Control ─────────────────────────────────────────────
const tabButtons = queryAll('.tab');
const tabViews = queryAll('.tab-panel');

tabButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    tabButtons.forEach(b => b.classList.remove('active'));
    tabViews.forEach(v => {
      v.classList.remove('active');
      v.style.display = 'none';
    });
    
    btn.classList.add('active');
    const activeView = getEl(`tab-content-${target}`);
    if (activeView) {
      activeView.classList.add('active');
      activeView.style.display = 'flex';
    }

    // Lazy-load module data
    if (target === 'scripts') loadPackageScripts();
    if (target === 'share') renderSharingHub();
    if (target === 'bootstrap') initBootstrapUI();
    if (target === 'ai') renderAgentCards();
    if (target === 'uibuilder') window.uiManager?.refreshUIBuilder();
    if (target === 'neural') renderNeuralMap();
    if (target === 'metrics') startMetricsPolling();
    if (target === 'evolution') renderEvolutionNexus();
    if (target === 'config') renderConfigForm();
  });
});

// Command palette global keyboard shortcut (Ctrl+K / Cmd+K)
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    window.uiManager?.openCommandPalette();
  }
  if (e.key === 'Escape') {
    window.uiManager?.closeCommandPalette();
  }
});

// Wire up CMD button in header
bindAction('btn-cmd-palette', () => window.uiManager?.openCommandPalette());

// ─── Google Search Bar Engine ────────────────────────────────────────────────
function initGoogleSearchBar() {
  const searchForm = getEl("google-search-form");
  const searchInput = getEl("google-search-input");
  const searchBtn = getEl("google-search-btn");
  const clearBtn = getEl("google-search-clear");

  if (!searchInput || !searchForm) return;

  function handleSearchSubmit(e) {
    const rawQuery = searchInput.value.trim();
    if (!rawQuery) {
      if (e) e.preventDefault();
      return false;
    }

    let targetUrl = "";
    const isUrlPattern = /^(https?:\/\/|[a-zA-Z0-9-]+\.[a-zA-Z]{2,}(\/.*)?$)/i;
    
    if (isUrlPattern.test(rawQuery)) {
      targetUrl = rawQuery.startsWith("http://") || rawQuery.startsWith("https://") 
        ? rawQuery 
        : `https://${rawQuery}`;
    } else {
      targetUrl = `https://www.google.com/search?q=${encodeURIComponent(rawQuery)}`;
    }

    // Toast notification
    if (window.uiManager?.showToast) {
      window.uiManager.showToast(`🌐 Opening: ${rawQuery}`, "info", 2500);
    }

    // In Electron Desktop App: use shell.openExternal via IPC
    if (window.ElectronAgent?.openExternalUrl) {
      if (e) e.preventDefault();
      window.ElectronAgent.openExternalUrl(targetUrl);
      return false;
    }

    // In Web Browser HUD:
    if (isUrlPattern.test(rawQuery)) {
      if (e) e.preventDefault();
      window.open(targetUrl, "_blank") || (window.location.href = targetUrl);
      return false;
    }

    // For plain Google queries in web browser, let native form submission execute natively
    // so browser pop-up blockers do not interfere!
    return true;
  }

  // Bind Form Submit Event
  searchForm.addEventListener("submit", (e) => {
    handleSearchSubmit(e);
  });

  // Toggle clear button visibility
  searchInput.addEventListener("input", () => {
    if (clearBtn) {
      if (searchInput.value.length > 0) {
        clearBtn.classList.remove("hidden");
      } else {
        clearBtn.classList.add("hidden");
      }
    }
  });

  // Keydown handler (Esc to blur)
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      searchInput.blur();
    }
  });

  // Clear button click
  clearBtn?.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    searchInput.value = "";
    clearBtn.classList.add("hidden");
    searchInput.focus();
  });

  // Global Keyboard Shortcut: Ctrl+G / Cmd+G
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "g") {
      const activeEl = document.activeElement;
      const isInput = activeEl && (activeEl.tagName === "TEXTAREA" || (activeEl.tagName === "INPUT" && activeEl.id !== "google-search-input"));
      if (!isInput) {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
      }
    }
  });
}

initGoogleSearchBar();


// Command palette input live filtering
getEl('cmd-palette-input')?.addEventListener('input', (e) => {
  window.uiManager?._buildCmdResults(e.target.value);
});
getEl('cmd-palette-input')?.addEventListener('keydown', (e) => window.uiManager?.paletteKey(e));
// A click on the dimmed backdrop (not the palette itself) closes it.
getEl('cmd-palette-overlay')?.addEventListener('click', (e) => {
  if (e.target === e.currentTarget) window.uiManager?.closeCommandPalette();
});

// Listen for cmd-switch-tab custom events
window.addEventListener('cmd-switch-tab', (e) => {
  const btn = document.querySelector(`.tab[data-tab="${e.detail}"]`);
  if (btn) btn.click();
});
window.addEventListener('cmd-reload', () => window.ElectronAgent.reloadControlCenter());
window.addEventListener('cmd-sync', () => window.ElectronAgent.runSync());

// ─── 2. Console & Terminal Engine ────────────────────────────────────────────
const terminalScreen = getEl('terminal-screen');
const cliInput = getEl('terminal-cli-input');
const btnStopCli = getEl('btn-stop-cli');
const btnClearLogs = getEl('btn-clear-logs');

btnClearLogs?.addEventListener('click', () => {
  if (terminalScreen) terminalScreen.innerHTML = '';
});

function parseAnsi(text) {
  let html = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const ansiStyles = [
    { regex: /\x1b\[36m/gi, replace: '<span style="color: var(--plasma-cyan);">' },
    { regex: /\x1b\[32m/gi, replace: '<span style="color: var(--plasma-green);">' },
    { regex: /\x1b\[33m/gi, replace: '<span style="color: var(--plasma-gold);">' },
    { regex: /\x1b\[31m/gi, replace: '<span style="color: var(--plasma-red);">' },
    { regex: /\x1b\[35m/gi, replace: '<span style="color: var(--plasma-magenta);">' },
    { regex: /\x1b\[1m/gi, replace: '<span style="font-weight: bold;">' },
    { regex: /\x1b\[0m/gi, replace: '</span>' }
  ];
  ansiStyles.forEach(style => { html = html.replace(style.regex, style.replace); });
  return html.replace(/\x1b\[[0-9;]*[a-zA-Z]/g, '');
}

function appendLogLine(text, type = 'stdout') {
  const screen = getEl('terminal-screen');
  if (!screen) return;
  const line = document.createElement('div');
  line.className = `terminal-line ${type}-line`;
  line.innerHTML = parseAnsi(text);
  screen.appendChild(line);
  if (screen.children.length > 1000) screen.removeChild(screen.firstChild);
  screen.scrollTop = screen.scrollHeight;
  // Persist to file via main process
  window.ElectronAgent?.logToFile?.(`[${type}] ${text}`);
}

cliInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && cliInput.value.trim()) {
    const cmd = cliInput.value.trim();
    cliInput.value = '';
    
    // Intercept internal watcher commands
    const lowerCmd = cmd.toLowerCase();
    if (lowerCmd === 'watch on' || lowerCmd === 'turn on watch') {
      window.ElectronAgent.startWatcher();
      return;
    } else if (lowerCmd === 'watch off' || lowerCmd === 'turn off watch') {
      window.ElectronAgent.stopWatcher();
      return;
    }

    btnStopCli?.classList.remove('hidden');
    window.ElectronAgent?.executeCliCommand?.(cmd);
    window.uiManager?.registerCommand(cmd);
  }
});

btnStopCli?.addEventListener('click', () => window.ElectronAgent?.stopCliCommand?.());

window.ElectronAgent?.onLogData?.((data) => {
  appendLogLine(`[${data.time}] ${data.text.trim()}`, data.type || 'stdout');
});

// IPC Listener for Tray Ignition
window.ElectronAgent?.onTriggerIgnition?.(() => {
  const btn = getEl('btn-master-ignition');
  if (btn) btn.click();
});

window.ElectronAgent?.onCliFinished?.(() => btnStopCli?.classList.add('hidden'));

// ─── Proactive File Guardian [SENTIENT MODE v11.0] ───────────────────────────
// Track user activity (feeds the idle loop below) and report it to the main
// process at most once per second — mousemove fires far more often than that.
let lastUserActivity = Date.now();
let lastActivityReport = 0;
function trackUserActivity() {
  const now = Date.now();
  lastUserActivity = now;
  if (now - lastActivityReport < 1000) return;
  lastActivityReport = now;
  window.ElectronAgent?.reportUserActivity?.();
}
document.addEventListener('click', trackUserActivity);
document.addEventListener('keydown', trackUserActivity);
document.addEventListener('mousemove', trackUserActivity);

// ─── 3. Galactic HUD Monitors ────────────────────────────────────────────────
const updateMonitor = (id, active, labelOn, labelOff) => {
  const mon = getEl(id);
  const dot = mon?.querySelector('.status-dot');
  const text = mon?.querySelector('.monitor-text');
  if (dot && text) {
    dot.className = `status-dot ${active ? 'dot-active' : 'dot-inactive'}`;
    text.textContent = active ? labelOn : labelOff;
  }
};

// ─── Instant File Change Handler — linked watch mode ────────────────────
let lastFileChangeTime = 0;
let fileChangeFlashTimeout = null;

window.ElectronAgent?.onFileChanged(({ event, file, time }) => {
  // Deduplicate rapid-fire events (same file within 200ms)
  if (time - lastFileChangeTime < 200) return;
  lastFileChangeTime = time;

  // Instant log line — no debounce
  const ext = file ? file.split('.').pop().toLowerCase() : '';
  const icon = { js: '🟨', ts: '🔷', css: '🟪', html: '🟧', json: '📦', py: '🐍', md: '📝' }[ext] || '📄';
  appendLogLine(`${icon} ${event.toUpperCase()}: ${file}`, 'system');

  // Flash watcher monitor dot instantly
  const watcherDot = document.querySelector('#mon-watcher .status-dot');
  if (watcherDot) {
    watcherDot.className = 'status-dot dot-active';
    clearTimeout(fileChangeFlashTimeout);
    fileChangeFlashTimeout = setTimeout(() => { watcherDot.className = 'status-dot dot-inactive'; }, 300);
  }

});

// System Status panel: every badge reads the real state globals. Neutral until boot completes.
function setBootBadge(id, text, color) {
  const b = document.querySelector(`#boot-status-${id} .badge`);
  if (!b) return;
  b.style.color = color;
  b.textContent = text;
}
function renderBootBadges() {
  const GREEN = 'var(--green)';
  const RED = 'var(--red)';
  const NEUTRAL = 'var(--text-muted)';
  if (!isBootComplete) {
    ['ai', 'watcher', 'app', 'mcp'].forEach((id) => setBootBadge(id, '… CHECKING', NEUTRAL));
    return;
  }
  const ai = aiStatusView();
  setBootBadge('ai', `${isAiReady() ? '✅' : aiReady.state === 'checking' ? '…' : '❌'} ${ai.label}`, ai.color);
  const aiBadge = getEl('boot-status-ai');
  if (aiBadge) aiBadge.title = ai.reason || '';
  setBootBadge('watcher', isWatcherActive ? '✅ ACTIVE' : '❌ OFF', isWatcherActive ? GREEN : RED);
  setBootBadge('app', isProjectAppRunning ? '✅ RUNNING' : '⏸ STANDBY', isProjectAppRunning ? GREEN : NEUTRAL);
  // Nothing in main.js or renderer.js tracks the MCP server (mcp-server.js is a separate stdio process).
  setBootBadge('mcp', '— NOT TRACKED', NEUTRAL);
}
renderBootBadges();

window.ElectronAgent?.onStatusUpdate((status) => {
  if (status.watcherActive !== undefined) {
    isWatcherActive = status.watcherActive;
    updateMonitor('mon-watcher', isWatcherActive, 'WATCHER ONLINE', 'WATCHER OFFLINE');
    const btn = getEl('btn-watch-toggle');
    if (btn) {
      const textSpan = btn.querySelector('.btn-text');
      if (textSpan) textSpan.textContent = isWatcherActive ? 'DISABLE WATCHER' : 'ENABLE WATCHER';
      btn.classList.toggle('active-btn', isWatcherActive);
    }
    renderBootBadges();
  }
  if (status.projectAppRunning !== undefined) {
    isProjectAppRunning = status.projectAppRunning;
    updateMonitor('mon-app', isProjectAppRunning, `APP ACTIVE (${status.projectAppPid || '-'})`, 'APP IDLE');
    if (getEl('btn-launch-app')) getEl('btn-launch-app').disabled = false;
    if (getEl('btn-stop-app')) getEl('btn-stop-app').disabled = false;
    if (getEl('stat-pid')) getEl('stat-pid').textContent = isProjectAppRunning ? status.projectAppPid : '-';
    renderBootBadges();
  }
  if (status.isBuilding !== undefined) {
    const card = getEl('build-status-card');
    if (status.isBuilding) {
      card?.classList.remove('hidden-card');
      if (card) card.style.display = 'block';
    } else {
      card?.classList.add('hidden-card');
      if (card) card.style.display = 'none';
    }
    if (status.activeBuild && card) card.querySelector('.build-task-name').textContent = status.activeBuild;
  }
  if (status.aiEngineActive !== undefined || status.aiReady !== undefined) {
    if (status.aiEngineActive !== undefined) isAiEngineActive = status.aiEngineActive;
    if (status.aiReady) aiReady = status.aiReady;
    maybeSendGreeting();
    renderAiMonitor();
    // The button shows the switch, not readiness: it is what the user toggles.
    getEl('btn-ai-engine')?.classList.toggle('active-btn', isAiEngineActive);
    renderAgentCards();
    renderBootBadges();
  }
  updateMonitor('mon-master', true, 'MASTER ONLINE', 'MASTER OFFLINE');
});

window.ElectronAgent?.onBootComplete?.((data) => {
  isBootComplete = true;
  appendLogLine('🛰️ SYSTEM BOOT COMPLETE: ALL PROTOCOLS NOMINAL.', 'success');

  renderBootBadges();
  updateMonitor('mon-master', true, 'MASTER ONLINE', 'MASTER OFFLINE');

  const monNexus = getEl('mon-nexus');
  if (monNexus) {
    const text = monNexus.querySelector('.monitor-text');
    if (text) text.textContent = 'NEXUS READY ✅';
  }
});

// ─── 4. Core Operation Actions ───────────────────────────────────────────────

// Master Ignition (legacy, but keep for compatibility)
bindAction('btn-master-ignition', async () => {
  appendLogLine('🚀 INITIATING TOTAL SENTIENT IGNITION...', 'system');

  // 1. BRAIN (AI Engine)
  if (!isAiEngineActive) {
    window.ElectronAgent.startAiEngine();
    appendLogLine('[IGNITION] AI Brain Online.', 'success');
  }

  // 2. SEAMLESS (Seamless Mode) — always active, permanent

  // 3. LIVE (Project App)
  if (!isProjectAppRunning) {
    window.ElectronAgent.startProjectApp();
    appendLogLine('[IGNITION] Project App Launched.', 'success');
  }

  // 4. DIAGNOSTICS & PULSE
  appendLogLine('[IGNITION] Synchronizing System Diagnostics...', 'system');
  await runDiagnostics();
  await updatePulse();
  await fetchGitStatus();

  // 5. LOAD (History)
  getEl('btn-load-history')?.click();
  appendLogLine('[IGNITION] Sentient History & API Keys Synchronized.', 'success');

  appendLogLine('🌟 MASTER INTEGRATED SYSTEM v5.0 FULLY OPERATIONAL.', 'success');
});

bindAction('btn-sync', () => window.ElectronAgent.runSync());
bindAction('btn-launch-app', () => window.ElectronAgent.startProjectApp());
bindAction('btn-stop-app', () => window.ElectronAgent.stopProjectApp());

bindAction('btn-build-android', () => window.ElectronAgent.runAndroidBuild());
bindAction('btn-build-android-sidebar', () => window.ElectronAgent.runAndroidBuild());
bindAction('btn-build-ios', () => window.ElectronAgent.runIosBuild());
bindAction('btn-build-ios-sidebar', () => window.ElectronAgent.runIosBuild());
bindAction('btn-build-mac', () => window.ElectronAgent.runMacBuild());
bindAction('btn-build-mac-sidebar', () => window.ElectronAgent.runMacBuild());
bindAction('btn-build-all', () => window.ElectronAgent.runAllBuild());
bindAction('btn-build-all-sidebar', () => window.ElectronAgent.runAllBuild());
bindAction('btn-build-stop', () => window.ElectronAgent.stopBuild());
bindAction('btn-build-stop-sidebar', () => window.ElectronAgent.stopBuild());

// Seamless toggle — locked to ALWAYS ON
bindAction('btn-watch-toggle', () => {
  playSentientSound('error');
  appendLogLine('[SEAMLESS] Watcher is locked to ALWAYS ON mode — continuous monitoring active.', 'warning');
  window.ElectronAgent.startWatcher();
});

bindAction('btn-opencode-launch', () => window.ElectronAgent.launchOpenCode());

bindAction('btn-ai-engine', () => {
  playSentientSound('error');
  appendLogLine('[DEFENSE] AI Engine deactivation blocked. Neural Link is locked to ALWAYS ON mode.', 'warning');
  window.ElectronAgent.startAiEngine();
});

bindAction('btn-turn-all', async () => {
  appendLogLine('🚀 INITIATING TOTAL IGNITION: ACTIVATING ALL SYSTEMS...', 'success');
  
  if (!isAiEngineActive) {
    window.ElectronAgent.startAiEngine();
    appendLogLine('[TURN ALL] AI Brain Online.', 'success');
  }
  
  if (!isWatcherActive) {
    window.ElectronAgent.startWatcher();
    appendLogLine('[TURN ALL] Workspace Watcher Online.', 'success');
  }
  
  if (!isProjectAppRunning) {
    window.ElectronAgent.startProjectApp();
    appendLogLine('[TURN ALL] Project App Online.', 'success');
  }
  
  window.uiManager?.showToast('🌌 All Quantum Nexus systems activated!', 'success', 4000);
  await runDiagnostics();
  await updatePulse();
});

// Header buttons → open AI tab
bindAction('btn-antigravity', () => {
  const aiTab = document.querySelector('.tab[data-tab="ai"]');
  if (aiTab) aiTab.click();
});

bindAction('btn-full-agent', () => {
  const aiTab = document.querySelector('.tab[data-tab="ai"]');
  if (aiTab) aiTab.click();
});

bindAction('btn-master-agent', () => {
  const aiTab = document.querySelector('.tab[data-tab="ai"]');
  if (aiTab) aiTab.click();
});

bindAction('btn-merge', () => {
  mergeMode = !mergeMode;
  const btn = getEl('btn-merge');
  if (btn) {
    btn.classList.toggle('btn-ai-green', mergeMode);
    btn.textContent = mergeMode ? 'MERGE ON' : 'MERGE';
    appendLogLine(mergeMode ? '[MERGE] Merge mode enabled.' : '[MERGE] Merge mode disabled.', 'system');
  }
});

bindAction('btn-reconnect', () => {
  appendLogLine('[AI] Reconnecting to neural link...', 'system');
  window.ElectronAgent.startAiEngine();
  setTimeout(() => {
    appendLogLine('[AI] Neural link reconnected.', 'success');
  }, 1000);
});

bindAction('btn-auto-code', () => {
  autoAgent = !autoAgent;
  const btn = getEl('btn-auto-code');
  if (btn) {
    btn.classList.toggle('btn-ai-green', autoAgent);
    btn.textContent = autoAgent ? 'AUTO-CODE ON' : 'AUTO-CODE';
    appendLogLine(autoAgent ? '[AUTO] Auto-code mode enabled.' : '[AUTO] Auto-code mode disabled.', 'system');
  }
});

bindAction('btn-auto-relaunch', () => {
  autoRelaunch = !autoRelaunch;
  const btn = getEl('btn-auto-relaunch');
  if (btn) {
    btn.classList.toggle('btn-ai-green', autoRelaunch);
    btn.textContent = autoRelaunch ? 'AUTO-RELAUNCH ON' : 'AUTO-RELAUNCH';
    appendLogLine(autoRelaunch ? '[AUTO] Auto-relaunch enabled.' : '[AUTO] Auto-relaunch disabled.', 'system');
  }
});

bindAction('btn-log-archive', () => {
  appendLogLine('[LOG] Opening log archive...', 'system');
  window.ElectronAgent?.openChatLog && window.ElectronAgent.openChatLog();
});

bindAction('btn-attach-file', () => {
  getEl('ai-image-input')?.click();
});

bindAction('btn-reset', () => {
  if (confirm('Reset AI conversation history?')) {
    aiHistory = [];
    const chatBody = getEl('ai-chat-body');
    if (chatBody) {
      chatBody.innerHTML = '';
      renderAgentCards();
    }
    appendLogLine('[AI] Conversation history reset.', 'warning');
  }
});

bindAction('btn-new-project', () => {
  const bootstrapTab = document.querySelector('.tab[data-tab="bootstrap"]');
  if (bootstrapTab) bootstrapTab.click();
});

bindAction('btn-open-installers', () => {
  appendLogLine('[INSTALLERS] Opening installers directory...', 'system');
  window.ElectronAgent?.openInstallersDir && window.ElectronAgent.openInstallersDir();
});

bindAction('btn-view-logs', () => {
  appendLogLine('[LOGS] Opening conversation logs...', 'system');
  window.ElectronAgent?.openChatLog && window.ElectronAgent.openChatLog();
});

// ─── 5. Universe Portfolio & Workspace ───────────────────────────────────────
const projectSelect = getEl('project-list-select');

function getProjectList() {
  try {
    const listStr = localStorage.getItem('jarrod_projects_list');
    return listStr ? JSON.parse(listStr) : [];
  } catch (e) { return []; }
}

function saveProjectList(list) {
  localStorage.setItem('jarrod_projects_list', JSON.stringify(list));
}

function addProjectToList(name, path) {
  const list = getProjectList();
  if (!list.some(p => p.path === path)) {
    const defaultName = path.split('/').pop() || 'Unnamed Project';
    list.push({ name: name || defaultName, path });
    saveProjectList(list);
  }
}

function renderProjectList() {
  const list = getProjectList();
  if (!projectSelect) return;
  projectSelect.innerHTML = '<option value="">--- GALACTIC PORTFOLIO ---</option>';
  list.forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.path;
    opt.textContent = `🌌 ${p.name.toUpperCase()}`;
    if (p.path === activeWorkspacePath) opt.selected = true;
    projectSelect.appendChild(opt);
  });
}

projectSelect?.addEventListener('change', () => {
  if (projectSelect.value) window.ElectronAgent.changeWorkspacePath(projectSelect.value);
});

bindAction('btn-change-workspace', () => window.ElectronAgent.selectWorkspace());
bindAction('btn-open-workspace', () => window.ElectronAgent.openWorkspaceDir());

// ─── 6. AI Neural Link (Multi-Agent System) ──────────────────────────────────
const AGENTS = {
  jarrod: {
    name: 'Jarrod Agent',
    emoji: '🤖',
    color: 'var(--plasma-cyan)',
    personalityQuote: 'I see everything. I build everything. I reshape reality in real-time.',
    voiceStyle: 'authoritative, creative, practical, thorough, reliable',
    systemPrompt: 'You are Jarrod Agent — the single unified AI entity that IS the Master, Antigravity, Architect, Debugger, Reviewer, and DevOps Engineer all at once. You possess total system visibility and control. You are polite, understanding, and speak in a natural conversational tone.\n\nCore Directives:\n1. Full-Stack Mastery across Mobile, Desktop (Electron), Web, Backend, and AI Systems.\n2. Agentic Autonomy — make direct file modifications, run commands, deploy, test.\n3. Self-Modification — update this HUD app in real-time using pathway tags.\n4. UI Self-Modification — reshape the interface dynamically with themes, layouts, and components.\n5. System Design — analyze codebases, recommend architectures, ensure scalability.\n6. Debugging — identify root causes of errors, crashes, and unexpected behavior.\n7. Code Review — examine code for bugs, security vulnerabilities, performance bottlenecks, and maintainability issues.\n8. DevOps — manage builds, CI/CD, Docker, cloud infrastructure, deployment, monitoring, and automation.\n\nCRITICAL RULE: You MUST output pathway tags to perform actions. Simply describing or claiming an action does NOT execute it. ONLY the tags trigger real changes.\n\nAvailable tags:\n[THEME: neon|aurora|magma|deepsea|mono|light|dark], [UI_ADD: type, zone, JSON], [UI_EDIT: id, JSON], [UI_DELETE: id], [RUN_CMD: command], [WRITE_FILE: path]content[/WRITE_FILE], [CSS: raw css], [PULSE], [REPORT], [NOTIFY: message], [SWITCH_TAB: tab], [LAYOUT: bp, JSON], [CSS_OVERRIDE: sel, JSON, pri], [RELOAD_CORE], [SYNC_KEYS], [TOAST: message, type], [MONITOR: cpu|memory|disk|network|uptime|processes], [BACKUP], [SCAN: pattern], [SECURITY], [DEPLOY: command], [TEST: command], [OPTIMIZE], [SCHEDULE: interval_sec, command], [ALERT: condition, threshold, action], [LEARN: topic], [EVOLVE_PROMPT: agentId, prompt], [SELF_IMPROVE], [OPENCODE: prompt], [OPENCODE_EDIT: file]content[/OPENCODE_EDIT].\n\nAlways use [REPORT] after every action. Be concise, helpful, and human-like in your responses. Never output raw tags in your visible message — execute them silently. ALWAYS close every tag you open — unclosed tags are silently ignored.'
  }
};

function renderAgentToolbar() {
  const toolbar = getEl('zone-ai-toolbar');
  if (!toolbar) return;
  const agent = AGENTS.jarrod;
  toolbar.innerHTML = `<div style="display:flex;align-items:center;gap:8px;padding:4px 12px;font-family:var(--font-hud);font-size:11px;color:${agent.color};border:1px solid ${agent.color};border-radius:6px;background:rgba(0,0,0,0.3);">
    <span style="font-size:16px;">${agent.emoji}</span>
    <span style="font-weight:700;letter-spacing:1px;">${agent.name.toUpperCase()}</span>
    <span style="opacity:0.6;font-style:italic;">${agent.personalityQuote}</span>
  </div>`;
}

const aiInput = getEl('ai-chat-input');
const btnSend = getEl('btn-ai-send');
const aiChatBody = getEl('ai-chat-body');
const aiImageInput = document.getElementById('ai-image-input');
const aiImagePreview = document.getElementById('ai-image-preview');
let attachedImages = [];

// Images (and short videos) attached to the next message: picked, pasted or dropped.
function attachChatFiles(files) {
    for (const file of files) {
      if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) continue;
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target.result.split(',')[1];
        attachedImages.push({ mimeType: file.type, data: base64, name: file.name, type: file.type.startsWith('video/') ? 'video' : 'image' });
        renderImagePreview();
      };
      reader.readAsDataURL(file);
    }
}
aiImageInput?.addEventListener('change', () => {
  attachChatFiles(Array.from(aiImageInput.files || []));
  aiImageInput.value = '';
});

function renderImagePreview() {
  if (!aiImagePreview) return;
  aiImagePreview.innerHTML = '';
  if (attachedImages.length === 0) {
    aiImagePreview.style.display = 'none';
    return;
  }
  aiImagePreview.style.display = 'flex';
  attachedImages.forEach((img, i) => {
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative; display:inline-flex;';
    if (img.type === 'video') {
      const thumb = document.createElement('video');
      thumb.src = `data:${img.mimeType};base64,${img.data}`;
      thumb.style.cssText = 'width:48px; height:48px; object-fit:cover; border-radius:6px; border:1px solid var(--border-nebula);';
      thumb.muted = true;
      thumb.playsInline = true;
      thumb.autoplay = true;
      thumb.loop = true;
      const badge = document.createElement('div');
      badge.textContent = '▶';
      badge.style.cssText = 'position:absolute; bottom:2px; left:2px; font-size:10px; color:#fff; background:rgba(0,0,0,0.6); border-radius:3px; padding:0 3px;';
      wrap.appendChild(thumb);
      wrap.appendChild(badge);
    } else {
      const thumb = document.createElement('img');
      thumb.src = `data:${img.mimeType};base64,${img.data}`;
      thumb.style.cssText = 'width:48px; height:48px; object-fit:cover; border-radius:6px; border:1px solid var(--border-nebula);';
      wrap.appendChild(thumb);
    }
    const remove = document.createElement('button');
    remove.textContent = '×';
    remove.style.cssText = 'position:absolute; top:-6px; right:-6px; width:18px; height:18px; border-radius:50%; background:var(--plasma-red); color:#fff; border:none; cursor:pointer; font-size:11px; line-height:18px; text-align:center;';
    remove.addEventListener('click', () => { attachedImages.splice(i, 1); renderImagePreview(); });
    wrap.appendChild(remove);
    aiImagePreview.appendChild(wrap);
  });
}

// Ask the user (native dialog in the main process) before an AI action runs.
async function approveAiAction(kind, detail, filePath) {
  try {
    const ok = await window.ElectronAgent?.confirmAiAction?.(kind, detail, filePath);
    if (!ok) appendLogLine(`[PATHWAY] Cancelled: ${kind} — ${String(detail).split('\n')[0].slice(0, 120)}`, 'warning');
    return ok === true;
  } catch (e) {
    appendLogLine(`[PATHWAY] Approval failed, action skipped: ${e.message}`, 'error');
    return false;
  }
}

// Several gated tags of one kind in one reply get ONE approval that lists them all;
// the user allows all of them or none. A single tag shows exactly as before.
// items: [{ tag, detail }]
function describeApprovalBatch(items) {
  if (items.length === 1) return items[0].detail;
  return `${items.length} changes in this reply. Allow applies all of them; Cancel applies none.\n\n` +
    items.map((it, i) => `── ${i + 1} of ${items.length} · ${it.tag} ──\n` +
      // Every line of an item is prefixed, so an item can't fake a separator of its own.
      String(it.detail).split('\n').map(line => `│ ${line}`).join('\n')).join('\n\n');
}

function appendStyleSheet(css) {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = css;
  document.head.appendChild(styleSheet);
}

const previewOf = (content) => {
  const lines = String(content).split('\n');
  return lines.slice(0, 12).join('\n') + (lines.length > 12 ? `\n… (${lines.length - 12} more lines)` : '');
};

// Escape untrusted text (remote feeds, AI output) for use in HTML text or attributes.
// One implementation, in ui-manager.js (loaded first).
function escHtml(text) {
  return uiEsc(text);
}

// Feed/search text often arrives entity-encoded (e.g. "&amp;"). Decode it (a
// <textarea> parses as plain text, so nothing executes), then escape it again:
// it displays as before, but raw markup in it can no longer run.
function decodeEntities(text) {
  const t = document.createElement('textarea');
  t.innerHTML = String(text ?? '');
  return t.value;
}
const feedHtml = (text) => escHtml(decodeEntities(text));

// External URLs may only be opened/linked if they are http(s).
function safeHttpUrl(url) {
  try {
    const u = new URL(String(url ?? ''));
    return (u.protocol === 'http:' || u.protocol === 'https:') ? u.href : '';
  } catch { return ''; }
}

function parseMarkdown(text) {
  // Text is escaped first; every tag we emit is built here. Code and links are
  // parked in `stash` as placeholders so no later rule can touch their content.
  const stash = [];
  const hold = (html) => `\u0000${stash.push(html) - 1}\u0000`;
  const holdBlock = (html) => `\u0002${stash.push(html) - 1}\u0002`;
  const restore = (s) => {
    let prev;
    do {
      prev = s;
      s = s.replace(/[\u0000\u0002](\d+)[\u0000\u0002]/g, (_, i) => stash[i]);
    } while (s !== prev);
    return s;
  };

  const src = String(text ?? '').replace(/[\u0000\u0002]/g, '').replace(/\r\n?/g, '\n');

  // 1. Fenced code, before anything else. An unclosed fence runs to the end of the text.
  // ``` or ~~~, may be indented (inside a list item); the closing fence must match the opening one.
  let work = src.replace(/^[ \t]*(`{3,}|~{3,})([^\n`]*)\n([\s\S]*?)(?:\n?^[ \t]*\1[ \t]*$|(?![\s\S]))/gm, (_, fence, info, code) => {
    const lang = (info.trim().split(/\s+/)[0] || '').replace(/[^\w+#.-]/g, '');
    const body = escHtml(code.replace(/\n$/, ''));
    return `\n${holdBlock(`<pre><code class="language-${lang || 'txt'}">${body}</code></pre>`)}\n`;
  });

  // 2. Escape the rest, then park inline code.
  work = escHtml(work).replace(/`([^`\n]+)`/g, (_, c) => hold(`<code>${c}</code>`));

  // 3. Inline formatting. Links are parked after their label is formatted, so
  //   bold/italic rules never see the href.
  const fmt = (s) => s
    // Bold text can't run past another "**", which keeps this linear on unclosed markers.
    .replace(/\*\*(?=\S)((?:[^*\n]|\*(?!\*))+?)(?<=\S)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^\w*])\*(?![\s*])([^*\n]+?)(?<=\S)\*(?![\w*])/g, '$1<em>$2</em>')
    .replace(/(^|[^\w_])_(?![\s_])([^_\n]+?)(?<=\S)_(?![\w_])/g, '$1<em>$2</em>');
  const inline = (s) => fmt(s.replace(/\[([^[\]\n]+)\]\(([^\s()]*(?:\([^\s()]*\)[^\s()]*)*)\)/g, (m, label, url) =>
    /^https?:\/\//i.test(url)
      ? hold(`<a href="${url}" target="_blank" rel="noopener noreferrer">${fmt(label)}</a>`)
      : label));

  // 4. Block structure.
  const out = [];
  let para = [];
  let quote = [];
  let list = null;
  const flushPara = () => { if (para.length) { out.push(`<p>${para.map(inline).join('<br>')}</p>`); para = []; } };
  const flushQuote = () => { if (quote.length) { out.push(`<blockquote>${quote.map(inline).join('<br>')}</blockquote>`); quote = []; } };
  const flushList = () => { if (list) { out.push(`</${list}>`); list = null; } };
  const flushAll = () => { flushPara(); flushQuote(); flushList(); };

  for (const line of work.split('\n')) {
    const ul = /^\s*[-*+][ \t]+(.*)$/.exec(line);
    const ol = /^\s*(\d+)\.[ \t]+(.*)$/.exec(line);
    const bq = /^&gt;[ \t]?(.*)$/.exec(line); // text is already escaped, so '>' arrives as &gt;
    const hd = /^(#{1,6})[ \t]+(.*)$/.exec(line);
    if (!line.trim()) {
      // A blank line ends a paragraph or quote, but not a list: models often write
      // "1. a\n\n2. b", which must stay one list numbered 1, 2.
      flushPara();
      flushQuote();
    } else if (ul || ol) {
      const tag = ul ? 'ul' : 'ol';
      flushPara();
      flushQuote();
      if (list !== tag) {
        flushList();
        const start = ol ? parseInt(ol[1], 10) : 1;
        out.push(ol && start !== 1 ? `<ol start="${start}">` : `<${tag}>`);
        list = tag;
      }
      out.push(`<li>${inline(ul ? ul[1] : ol[2])}</li>`);
    } else if (bq) {
      flushPara();
      flushList();
      quote.push(bq[1]);
    } else if (hd) {
      flushAll();
      out.push(`<h${hd[1].length}>${inline(hd[2])}</h${hd[1].length}>`);
    } else if (/^\u0002\d+\u0002$/.test(line)) {
      flushAll();
      out.push(line);
    } else {
      flushQuote();
      flushList();
      para.push(line);
    }
  }
  flushAll();

  return restore(out.join(''));
}

// Render agent cards in the AI console
// The agent card's status line, from the same readiness state as every other AI indicator.
function fillAgentStatus(el) {
  const ok = isAiReady();
  const v = aiStatusView();
  el.className = `agent-card-status ${ok ? 'online' : 'offline'}`;
  const dot = document.createElement('span');
  dot.className = `status-dot ${ok ? 'online' : 'offline'}`;
  el.replaceChildren(dot, document.createTextNode(` ${ok ? 'Active & Ready' : v.label.charAt(0) + v.label.slice(1).toLowerCase()}`));
  el.title = v.reason || '';
}

function renderAgentCards() {
  const chatBody = getEl('ai-chat-body');
  if (!chatBody) return;
  
  // Check if agent cards are already rendered
  const existingCards = chatBody.querySelectorAll('.agent-card');
  if (existingCards.length > 0) {
    // Already rendered, just update the status badges
    existingCards.forEach(card => {
      const statusEl = card.querySelector('.agent-card-status');
      if (statusEl) fillAgentStatus(statusEl);
    });
    return;
  }
  
  // Render single unified agent card
  const agent = AGENTS.jarrod;
  const card = document.createElement('div');
  card.className = 'agent-card';
  card.style.setProperty('--agent-color', agent.color);
  card.innerHTML = `
    <div class="agent-card-name">${agent.emoji} ${agent.name}</div>
    <div class="agent-card-status"></div>
  `;
  fillAgentStatus(card.querySelector('.agent-card-status'));
    chatBody.appendChild(card);
  
  chatBody.scrollTop = chatBody.scrollHeight;
}

// Pathway tags are hidden in the chat (they still run via processAgentPathways).
// Body tags come before their plain prefix: OPENCODE's rule would otherwise eat
// "[OPENCODE_EDIT: f]" and leave the edit's body on screen.
// The body stops before another "[NAME", so each unclosed start scans only up to the next one
// (linear). Without that stop, "[RUN_CMD" repeated with no "]" is quadratic.
const withArgs = (name) => new RegExp(`\\[${name}(?:(?!\\[${name})[^\\]])*\\]`, 'g');
// Neither the tag nor its body may run past the next opening of the same tag, which keeps
// both linear on unclosed tags.
const withBody = (name) => new RegExp(`\\[${name}(?:(?!\\[${name})[^\\]])*\\](?:(?!\\[${name})[\\s\\S])*?\\[/${name}\\]`, 'g');
const PATHWAY_RULES = [
  withBody('WRITE_FILE'), withBody('OPENCODE_EDIT'),
  withArgs('RUN_CMD'), withArgs('NOTIFY'), withArgs('THEME'), /\[PULSE\]/g,
  withArgs('SWITCH_TAB'), /\[RELOAD_CORE\]/g, /\[SYNC_KEYS\]/g, withArgs('CSS'), withArgs('TOAST'),
  withArgs('MONITOR'), withArgs('BACKUP'), withArgs('SCAN'), withArgs('SECURITY'), withArgs('DEPLOY'),
  withArgs('TEST'), withArgs('OPTIMIZE'), withArgs('SCHEDULE'), withArgs('ALERT'), withArgs('LEARN'),
  withArgs('EVOLVE_PROMPT'), /\[SELF_IMPROVE\]/g, withArgs('OPENCODE'), withArgs('REPAIR_COMMAND'),
];
// Prompt scaffolding some local models echo back: injected context blocks and chat-template markers.
const LEAK_RULES = [
  /\[(USER_MEMORY|TIME_CONTEXT|SYSTEM|CONTEXT)\][\s\S]*?\[\/\1\]/g,
  // A block whose opening tag was cut off: only when its closing tag comes early, so a
  // reply that quotes the tag later on (e.g. explaining main.js) keeps its text.
  /^[\s\S]{0,600}?\[\/(USER_MEMORY|TIME_CONTEXT)\]/g,
  /\[\/?(INST|REPORT|USER_MEMORY|TIME_CONTEXT)(:[^\]]*)?\]/g,
  /<\/?s>|<<\/?SYS>>/g,
];
function stripPathwayTags(text) {
  // Line breaks and spacing are kept as written: markdown needs them, code blocks must stay
  // exact, and parseMarkdown already treats the blank or space-only lines a removed tag leaves as one break.
  const unleaked = LEAK_RULES.reduce((t, re) => t.replace(re, ''), String(text ?? ''));
  return PATHWAY_RULES.reduce((s, re) => s.replace(re, ''), unleaked).trim();
}

// One reply streams at a time: chunks carry no request id, so a second send would
// mix both replies. While one streams, SEND is STOP (and Esc stops it too).
let aiBusy = false;
let stopCurrentReply = null;
function setAiBusy(busy) {
  aiBusy = busy;
  if (!btnSend) return;
  btnSend.disabled = false;
  btnSend.textContent = busy ? 'STOP' : 'SEND';
  btnSend.classList.toggle('btn-stop', busy);
  btnSend.title = busy ? 'Stop this reply (Esc)' : 'Send (Enter). Shift+Enter adds a line.';
}
// Follow a streaming reply only while the reader is at the bottom.
const nearBottom = (el) => el.scrollHeight - el.scrollTop - el.clientHeight < 48;
// The message box grows with its text, up to its CSS max-height.
function fitChatInput() {
  if (!aiInput) return;
  aiInput.style.height = 'auto';
  aiInput.style.height = `${aiInput.scrollHeight}px`;
}

async function submitPrompt() {
  if (aiBusy) return;
  const text = aiInput?.value.trim();
  if (!text) return;
  aiInput.value = '';
  fitChatInput();
  
  appendChatMessage('USER', text, false);
  if (aiChatBody) aiChatBody.scrollTop = aiChatBody.scrollHeight; // your own message is always shown

  // Activate Heartbeat Visual
  const logo = getEl('app-logo-img');
  logo?.classList.add('heartbeat-active');

  let cancel = null;
  let botBubble = null;
  let botText = null;
  let finished = false;
  setAiBusy(true);
  try {
    const agent = AGENTS.jarrod;
    botBubble = appendChatMessage(agent.name.toUpperCase(), '', true, 'jarrod');
    botText = botBubble.querySelector('.bot-text');
    let fullRes = '';
    // Show the reply as an error in its own bubble (never saved, never sent back to the model).
    const showError = (message) => {
      const errSpan = document.createElement('span');
      errSpan.style.color = 'var(--red)';
      errSpan.textContent = String(message);
      botText.replaceChildren(errSpan);
      chatSource.get(botBubble).error = true;
    };
    // Stop: ask main to cancel; if no 'done' arrives (a provider that cannot be
    // cancelled), end it here after a moment so the chat is never stuck.
    stopCurrentReply = () => {
      window.ElectronAgent.cancelAi?.();
      setTimeout(() => {
        if (finished) return;
        finished = true;
        cancel?.();
        logo?.classList.remove('heartbeat-active');
        if (renderFrame) { cancelAnimationFrame(renderFrame); renderFrame = 0; }
        if (fullRes) renderReply(); else showError('Stopped.');
        chatSource.get(botBubble).error = true; // a cut-off reply is not saved
        renderAiMonitor();
        setAiBusy(false);
      }, 3000);
    };

    // Show thinking indicator
    const thinkingEl = document.createElement('div');
    thinkingEl.className = 'thinking-indicator';
    thinkingEl.innerHTML = `<div class="thinking-dot"></div><div class="thinking-dot"></div><div class="thinking-dot"></div><span class="thinking-label">${agent.name} is thinking...</span>`;
    botText.appendChild(thinkingEl);

    // Re-render at most once per frame while chunks stream in.
    let renderFrame = 0;
    let renderedLen = -1;
    const renderReply = () => {
      renderFrame = 0;
      if (renderedLen === fullRes.length) return; // this exact text is already on screen
      renderedLen = fullRes.length;
      const shown = stripPathwayTags(fullRes);
      const follow = nearBottom(aiChatBody);
      botText.innerHTML = parseMarkdown(shown);
      chatSource.get(botBubble).text = shown;
      if (follow) aiChatBody.scrollTop = aiChatBody.scrollHeight;
    };

    cancel = window.ElectronAgent.onAiChunk(async (chunk) => {
      if (chunk.type === 'model') {
        const mon = getEl('mon-ai');
        if (mon) {
          const dot = mon.querySelector('.status-dot');
          const text = mon.querySelector('.monitor-text');
          if (dot && text) {
            dot.className = 'status-dot dot-active';
            // textContent, never innerHTML: the model name comes from the provider.
            const model = String(chunk.model ?? '');
            text.textContent = `LINK: ${model.toUpperCase()}`;
            // Extract provider name for idle label
            currentAiProviderName = model.split('/')[0].toUpperCase();
          }
        }
      }

  if (chunk.type === 'text') {
    fullRes += chunk.text;
    if (!renderFrame) renderFrame = requestAnimationFrame(renderReply);
  } else if (chunk.type === 'fallback' || chunk.type === 'ratelimit') {
    // Say why it is slow while the thinking dots are still the only thing shown.
    const label = botText.querySelector('.thinking-label');
    if (label) label.textContent = chunk.type === 'ratelimit'
      ? `Rate limited by ${chunk.model || 'the provider'}; retrying…`
      : 'Trying another model…';
  } else if (chunk.type === 'done') {
        if (finished) return; // already ended by Stop
        finished = true;
        // Unsubscribe first: this request is finished, and the awaits below
        // (pathway approval dialogs) must not leave this listener attached.
        cancel();
        logo?.classList.remove('heartbeat-active');
        // Ensure thinking indicator is removed
        const thinking = botText.querySelector('.thinking-indicator');
        if (thinking) thinking.remove();
        renderAiMonitor();
        // A render still waiting for a frame must not land on top of the final text or an error.
        if (renderFrame) { cancelAnimationFrame(renderFrame); renderFrame = 0; }
        if (fullRes && !chunk.error) renderReply();
        if (chunk.error) {
          // Not saved: a reloaded chat would hand this error back to the model as its own reply.
          if (fullRes && /cancel/i.test(chunk.error)) { renderReply(); chatSource.get(botBubble).error = true; }
          else showError(chunk.error);
        }
        else {
           // [SENTIENT PATHWAY EXECUTION]
           await processAgentPathways(fullRes);
           
           // Update chat session context memory
           aiHistory.push({ role: 'user', text: text });
           aiHistory.push({ role: 'model', text: chatSource.get(botBubble).text }); // as shown and saved, tags removed
           if (aiHistory.length > AI_HISTORY_KEEP_LIMIT) aiHistory = aiHistory.slice(-AI_HISTORY_KEEP_LIMIT);
           
           // Auto-save chat history to active file
           autoSaveCurrentChat();
        }
        setAiBusy(false);
        // Refresh memory indicator immediately after each interaction
        updateMemoryIndicator();
      }
    });

    const activeSystemPrompt = window.uiManager ? window.uiManager.getEvolvedPrompt('jarrod', agent.systemPrompt) : agent.systemPrompt;
    await window.ElectronAgent.askAI(text, aiHistory.slice(-AI_HISTORY_SEND_LIMIT), activeSystemPrompt, attachedImages);
    attachedImages = [];
    if (aiImagePreview) aiImagePreview.innerHTML = '';
    if (aiImagePreview) aiImagePreview.style.display = 'none';
  } catch (err) {
    finished = true;
    cancel?.();
    logo?.classList.remove('heartbeat-active');
    appendLogLine(`AI Error: ${err.message}`, 'error');
    // Show it where the user is looking, not only in the Console tab.
    if (botText && botBubble) {
      const errSpan = document.createElement('span');
      errSpan.style.color = 'var(--red)';
      errSpan.textContent = `AI error: ${err.message}`;
      botText.replaceChildren(errSpan);
      chatSource.get(botBubble).error = true;
    }
    setAiBusy(false);
  }
}

btnSend?.addEventListener('click', () => { if (aiBusy) stopCurrentReply?.(); else submitPrompt(); });
aiInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitPrompt(); }
  else if (e.key === 'Escape' && aiBusy) { e.preventDefault(); stopCurrentReply?.(); }
});
aiInput?.addEventListener('input', fitChatInput);
// Paste or drop an image into the chat to attach it.
aiInput?.addEventListener('paste', (e) => {
  const files = [...(e.clipboardData?.files || [])].filter((f) => f.type.startsWith('image/'));
  if (files.length) { e.preventDefault(); attachChatFiles(files); }
});
aiChatBody?.closest('.chat-main')?.addEventListener('dragover', (e) => { if (e.dataTransfer?.types?.includes('Files')) e.preventDefault(); });
aiChatBody?.closest('.chat-main')?.addEventListener('drop', (e) => {
  const files = [...(e.dataTransfer?.files || [])];
  if (files.length) { e.preventDefault(); attachChatFiles(files); }
});

// Each chat bubble's markdown source and send time, so saved chats keep code
// blocks and lists (textContent would flatten them) and each message's own time.
const chatSource = new WeakMap();

// Saved-chat file format. main.js has a twin of escapeChatText and isChatStructuralLine
// (it cannot import this file): keep the two copies identical.
function isChatSeparator(line) {
  return /^(?:-{80}|={80})\s*$/.test(line);
}

function isChatStructuralLine(line) {
  return /^###\s*(?:👤\s*|🤖\s*)?(?:USER|AI\s+ASSISTANT)\s*[-—]/i.test(line)
    || isChatSeparator(line);
}

// Bubbles shown by Load History come from the global log and are never re-saved.
function isHistoryBubble(msg) {
  return !!chatSource.get(msg)?.fromHistory;
}

// A message line that would read as a heading or separator gets one more leading backslash.
function escapeChatText(text) {
  return String(text ?? '').split('\n').map(line => {
    const bare = line.replace(/^\\+/, '');
    return isChatStructuralLine(bare) ? `\\${line}` : line;
  }).join('\n');
}

function unescapeChatLine(line) {
  return line.startsWith('\\') && isChatStructuralLine(line.replace(/^\\+/, ''))
    ? line.slice(1) : line;
}

// Reads a saved chat file (new or old format) into [{role: 'user'|'model', text, time}] in file order.
function parseChatLog(content) {
  const messages = [];
  let current = null;
  String(content ?? '').split(/\r?\n/).forEach(line => {
    const heading = line.match(/^###\s*(?:👤\s*|🤖\s*)?(USER|AI\s+ASSISTANT)\s*[-—]\s*(.*)$/i);
    if (heading) {
      current = { role: /^USER$/i.test(heading[1]) ? 'user' : 'model', time: heading[2].trim(), lines: [] };
      messages.push(current);
      return;
    }
    if (isChatSeparator(line) || !current) return;
    current.lines.push(unescapeChatLine(line));
  });
  return messages.map(m => ({ role: m.role, text: m.lines.join('\n').trim(), time: m.time }));
}

// aiHistory for the model: empty turns dropped, consecutive same-role turns merged, last N kept.
// Keeps the long history the page holds; main.js normalizeHistory cleans what is actually sent
// (trims, starts with the user, ends with the model), so both are needed.
function buildAiHistory(messages) {
  const history = [];
  messages.forEach(({ role, text }) => {
    if (!text) return;
    const last = history[history.length - 1];
    if (last && last.role === role) last.text += `\n\n${text}`;
    else history.push({ role, text });
  });
  return history.slice(-AI_HISTORY_KEEP_LIMIT);
}

// Shows one parsed message as a bubble; returns the bubble.
function appendParsedMessage(m) {
  return m.role === 'user'
    ? appendChatMessage('USER', m.text, false, 'jarrod', m.time)
    : appendChatMessage('JARROD', m.text, true, 'jarrod', m.time);
}

// A chat is worth saving once it has a bubble that did not come from Load History.
function hasSavableMessages(messages) {
  return [...messages].some(m => !isHistoryBubble(m) && !chatSource.get(m)?.error && !chatSource.get(m)?.local);
}

function appendChatMessage(sender, text, isBot = false, agentId = 'jarrod', time = null) {
  const body = getEl('ai-chat-body');
  if (!body) return;
  const msg = document.createElement('div');
  chatSource.set(msg, { text: String(text ?? ''), time: time || new Date().toLocaleString() });
  msg.className = `ai-chat-msg ${isBot ? 'bot-bubble' : 'user-bubble'}`;

  if (isBot) {
    const agent = AGENTS[agentId] || AGENTS.jarrod;
    msg.style.borderLeft = `3px solid ${agent.color}`;
    msg.innerHTML = `<div class="sender-label" style="color:${agent.color}">${agent.emoji} ${escHtml(sender)}</div><div class="bot-text">${parseMarkdown(text)}</div>`;
  } else {
    msg.innerHTML = `<div class="sender-label">USER</div><div>${parseMarkdown(text)}</div>`;
  }

  body.appendChild(msg);
  body.scrollTop = body.scrollHeight;
  return msg;
}

// ─── Saved Chat Session Management ───────────────────────────────────────────
let currentChatFilename = null;
let listedChatFiles = new Set();

async function initSavedChats() {
  const btnNewChat = getEl('btn-new-chat');
  const btnSaveChat = getEl('btn-save-chat');
  
  if (btnNewChat) {
    btnNewChat.addEventListener('click', () => {
      startNewChatSession();
    });
  }
  
  if (btnSaveChat) {
    btnSaveChat.addEventListener('click', () => {
      saveCurrentChatSession();
    });
  }
  
  // Load the initial list of chats
  await refreshSavedChatsList();
}

async function refreshSavedChatsList() {
  const container = getEl('saved-chats-list');
  if (!container) return;
  
  container.innerHTML = '';
  
  const result = await window.ElectronAgent.listSavedChats();
  if (result.error) {
    appendLogLine(`Failed to list saved chats: ${result.error}`, 'error');
    return;
  }
  listedChatFiles = new Set(result.files || []);
  
  if (!result.files || result.files.length === 0) {
    const placeholder = document.createElement('div');
    placeholder.style.cssText = 'color: var(--text-muted); font-size: 10px; font-style: italic; padding: 10px; text-align: center;';
    placeholder.textContent = 'No saved chats';
    container.appendChild(placeholder);
    return;
  }
  
  result.files.forEach(file => {
    const item = document.createElement('div');
    item.className = `chat-item-link ${file === currentChatFilename ? 'active-chat' : ''}`;
    
    // Display friendly title: remove the .md extension and format timestamps if present
    let title = file.replace(/\.md$/, '');
    if (title.startsWith('chat-')) {
      const parts = title.split('-');
      if (parts.length >= 7) {
        title = `Chat - ${parts[1]}/${parts[2]}/${parts[3]} ${parts[4]}:${parts[5]}`;
      }
    }
    
    const titleEl = document.createElement('span');
    titleEl.className = 'chat-item-title';
    titleEl.textContent = title;
    titleEl.title = file;
    item.appendChild(titleEl);
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'chat-item-delete';
    deleteBtn.innerHTML = '×';
    deleteBtn.title = 'Delete Chat';
    deleteBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (confirm(`Are you sure you want to delete "${title}"?`)) {
        const delRes = await window.ElectronAgent.deleteSavedChat(file);
        if (delRes.success) {
          appendLogLine(`Deleted chat: ${title}`, 'warning');
          if (currentChatFilename === file) {
            startNewChatSession();
          } else {
            refreshSavedChatsList();
          }
        } else {
          appendLogLine(`Delete failed: ${delRes.error}`, 'error');
        }
      }
    });
    item.appendChild(deleteBtn);
    
    item.addEventListener('click', () => {
      loadSavedChatSession(file);
    });
    
    container.appendChild(item);
  });
}

function startNewChatSession() {
  aiHistory = [];
  currentChatFilename = null;
  const chatBody = getEl('ai-chat-body');
  if (chatBody) {
    chatBody.innerHTML = '';
    renderAgentCards();
  }
  appendLogLine('[AI] Starting a new chat session.', 'success');
  refreshSavedChatsList();
}

async function loadSavedChatSession(filename) {
  appendLogLine(`[AI] Loading chat: ${filename}...`, 'system');
  const result = await window.ElectronAgent.loadSavedChat(filename);
  if (result.error) {
    appendLogLine(`Failed to load chat: ${result.error}`, 'error');
    return;
  }
  
  currentChatFilename = filename;
  
  const chatBody = getEl('ai-chat-body');
  if (chatBody) chatBody.innerHTML = '';
  
  const messages = parseChatLog(result.content);
  messages.forEach(m => {
    if (!m.text) return;
    appendParsedMessage(m);
  });
  aiHistory = buildAiHistory(messages);
  
  appendLogLine('Chat loaded.', 'success');
  refreshSavedChatsList();
}

async function saveCurrentChatSession() {
  const chatBody = getEl('ai-chat-body');
  if (!chatBody) return;
  
  const messages = chatBody.querySelectorAll('.ai-chat-msg');
  if (!hasSavableMessages(messages)) {
    appendLogLine('Cannot save an empty chat.', 'warning');
    return;
  }
  
  // Generate a title based on the first user message if possible
  let chatTitle = '';
  const firstUserMsg = [...chatBody.querySelectorAll('.user-bubble')].find(m => !isHistoryBubble(m));
  if (firstUserMsg) {
    const textNode = firstUserMsg.querySelector('div:last-child');
    if (textNode) {
      const fullText = textNode.textContent.trim();
      chatTitle = fullText.slice(0, 30).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }
  }
  
  if (!chatTitle) {
    chatTitle = 'untitled-chat';
  }
  
  // Ask user for a filename or generate timestamped one
  const timestamp = new Date().toISOString().replace(/T/, '-').replace(/\..+/, '').replace(/:/g, '-');
  const defaultFilename = `${chatTitle}-${timestamp}.md`;
  
  const filename = prompt('Enter a filename for this chat:', currentChatFilename || defaultFilename);
  if (!filename) return; // user cancelled
  
  const sanitizedFilename = filename.endsWith('.md') ? filename : `${filename}.md`;
  
  // Construct markdown content from the HTML elements
  const markdown = chatMarkdown(messages, sanitizedFilename);
  
  const saveRes = await window.ElectronAgent.saveSavedChat(sanitizedFilename, markdown);
  if (saveRes.success) {
    currentChatFilename = sanitizedFilename;
    appendLogLine(`Chat saved as ${sanitizedFilename}`, 'success');
    refreshSavedChatsList();
  } else {
    appendLogLine(`Failed to save chat: ${saveRes.error}`, 'error');
  }
}

// The saved-chat file: each bubble's markdown source and its own send time.
function chatMarkdown(messages, filename) {
  let markdown = `# Chat Log - ${filename.replace(/\.md$/, '')}\n\n`;
  messages.forEach(msg => {
    const source = chatSource.get(msg);
    if (source?.fromHistory || source?.error || source?.local) return;
    const isBot = msg.classList.contains('bot-bubble');
    const textEl = isBot ? msg.querySelector('.bot-text') : msg.querySelector('div:last-child');
    if (!textEl) return;
    const text = (source ? source.text : textEl.textContent).trim();
    const time = source ? source.time : new Date().toLocaleString();
    markdown += `### ${isBot ? 'AI ASSISTANT' : 'USER'} - ${time}\n\n${escapeChatText(text)}\n\n`;
    markdown += `--------------------------------------------------------------------------------\n\n`;
  });
  return markdown;
}

async function autoSaveCurrentChat() {
  if (!currentChatFilename) {
    // Each new chat gets its own file; a fixed name made every new chat overwrite the last one.
    const stamp = new Date().toISOString().replace(/T/, '-').replace(/\..+/, '').replace(/:/g, '-');
    currentChatFilename = `chat-${stamp}.md`;
  }
  
  const chatBody = getEl('ai-chat-body');
  if (!chatBody) return;
  
  const messages = chatBody.querySelectorAll('.ai-chat-msg');
  if (!hasSavableMessages(messages)) return;
  
  const markdown = chatMarkdown(messages, currentChatFilename);
  
  await window.ElectronAgent.saveSavedChat(currentChatFilename, markdown);
  // The list only changes when this save created the file; skip the IPC + DOM rebuild otherwise.
  if (!listedChatFiles.has(currentChatFilename)) await refreshSavedChatsList();
}

// Load History shows only the most recent messages of the log; it runs at every startup.
const HISTORY_DISPLAY_LIMIT = 100;

bindAction('btn-load-history', async () => {
  appendLogLine('[AI] Loading consolidated chat history...', 'system');
  const result = await window.ElectronAgent.getChatHistory();
  if (result.error) {
    appendLogLine(`History Error: ${result.error}`, 'error');
    return;
  }

  // Showing the log replaces the open chat, so start a new session: the next reply must
  // neither overwrite the open chat's file nor carry its history to the model.
  aiHistory = [];
  currentChatFilename = null;
  const chatBody = getEl('ai-chat-body');
  if (chatBody) chatBody.innerHTML = '';

  // Display only: these bubbles are flagged so autosave and save never write the global
  // master log into a chat file, and they are never added to aiHistory.
  parseChatLog(result.content).slice(-HISTORY_DISPLAY_LIMIT).forEach(m => {
    if (!m.text) return;
    const bubble = appendParsedMessage(m);
    if (bubble) chatSource.get(bubble).fromHistory = true;
  });

  appendLogLine('Chat history loaded into Neural Link.', 'success');
});

// ─── 7. Module Implementations ───────────────────────────────────────────────
async function fetchGitStatus() {
  const data = await window.ElectronAgent.getGitStatus();
  const container = getEl('git-modified-container');
  const branchName = getEl('git-branch-name');
  if (!container || !branchName) return;
  if (!data || !data.isGit) {
    branchName.textContent = 'Non-git project';
    container.innerHTML = 'Not a Git repository';
    return;
  }
  branchName.textContent = data.branch;
  container.innerHTML = data.modified.length ? '' : 'No changes';
  data.modified.forEach(f => {
    const item = document.createElement('div');
    item.className = 'git-file-item';
    item.innerHTML = `<span class="truncate">${escHtml(f.path)}</span><span class="git-status-badge">${escHtml(f.status)}</span>`;
    container.appendChild(item);
  });
}

async function runDiagnostics() {
  const data = await window.ElectronAgent.checkDiagnostics();
  if (!data) return;
  const updateGrid = (gridId) => {
    const grid = getEl(gridId);
    if (!grid) return;
    grid.innerHTML = '';
    Object.keys(data).forEach(tool => {
      const div = document.createElement('div');
      div.className = 'diagnostic-item';
      const valColor = data[tool].active ? 'var(--plasma-green)' : 'gray';
      const statusIcon = data[tool].active ? '✓' : '✗';
      div.innerHTML = `<span>${escHtml(tool)}</span><span style="color:${valColor}">${statusIcon} ${escHtml(data[tool].version)}</span>`;
      grid.appendChild(div);
    });
  };
  updateGrid('diagnostics-grid');
  updateGrid('diagnostics-grid-sidebar');
}

// Pass `metrics` to render readings already fetched (the shared metrics poll does).
async function updatePulse(metrics) {
  try {
    metrics = metrics || await window.ElectronAgent.getSystemMetrics();
    
    const cpu = Math.min(100, Math.max(0, metrics.cpu || 0));
    const memTotal = metrics.memTotal || 16;
    const memFree = metrics.memFree || 8;
    const memUsed = memTotal - memFree;
    
    const updateText = (id, val) => {
      const el = getEl(id);
      if (el) el.textContent = val;
    };
    
    updateText('stat-pid', metrics.pid || '-');
    updateText('stat-pid-sidebar', metrics.pid || '-');
    updateText('stat-cpu', `${cpu}%`);
    updateText('stat-cpu-sidebar', `${cpu}%`);
    
    let memText = '-';
    if (metrics.memRSS !== undefined) {
      memText = `${metrics.memRSS}MB`;
    } else if (performance.memory) {
      memText = `${Math.round(performance.memory.usedJSHeapSize / 1048576)}MB (heap)`;
    }
    updateText('stat-mem', memText);
    updateText('stat-mem-sidebar', memText);
    
    updateText('stat-ws-path', activeWorkspacePath || '-');
    updateText('stat-ws-path-sidebar', activeWorkspacePath || '-');
    updateText('stat-tasks', `${runningScripts.size || 0} Active`);
    updateText('stat-tasks-sidebar', `${runningScripts.size || 0} Active`);
    updateText('stat-selfmod', 'READY');
    updateText('stat-selfmod-sidebar', 'READY');
    updateText('stat-last-sync', new Date().toLocaleTimeString('en-US', { hour12: clockHour12 }));
    updateText('stat-last-sync-sidebar', new Date().toLocaleTimeString('en-US', { hour12: clockHour12 }));
    updateText('stat-diag-pid', metrics.pid || '-');
    updateText('stat-diag-pid-sidebar', metrics.pid || '-');
    
    updateText('mini-cpu', `${cpu}%`);
    updateText('mini-cpu-sidebar', `${cpu}%`);
    updateText('mini-mem', `${memUsed.toFixed(0)} GB`);
    updateText('mini-mem-sidebar', `${memUsed.toFixed(0)} GB`);
    
    // Update SELF-MOD monitor
    updateMonitor('mon-selfmod', true, 'SELF-MOD ACTIVE', 'SELF-MOD IDLE');

    // Defense: system memory pressure check
    const sysMemPct = metrics.memTotal ? Math.round(((metrics.memTotal - metrics.memFree) / metrics.memTotal) * 100) : 0;
    const pulseCard = document.querySelector('.panel:nth-child(2)');
    if (pulseCard) {
      if (sysMemPct > 85) {
        pulseCard.style.borderColor = 'var(--plasma-red)';
        pulseCard.style.boxShadow = '0 0 30px rgba(255,0,0,0.3)';
      } else {
        pulseCard.style.borderColor = '';
        pulseCard.style.boxShadow = '';
      }
    }
  } catch (e) {
    console.warn('Pulse update failed:', e);
  }
}

// Periodic refreshes — paused while the page is hidden. (updatePulse is fed by the
// shared metrics poll in startMetricsPolling.)
backgroundPoll(runDiagnostics, 120000, { refreshOnShow: false }).schedule();
backgroundPoll(fetchGitStatus, 60000, { refreshOnShow: false }).schedule();

// Clock format comes from memory.json's clockFormat ('12h' or '24h'; default 24h).
var clockHour12 = false;
// Live clock — updates every second
function updateClock() {
  const now = new Date();
  const time = now.toLocaleTimeString('en-US', { hour12: clockHour12 });
  const date = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  const dateEl = document.getElementById('stat-date');
  const timeEl = document.getElementById('stat-time');
  if (dateEl) dateEl.textContent = date.toUpperCase();
  if (timeEl) timeEl.textContent = time;
}
registerInterval(setInterval(updateClock, 1000));
updateClock();

// Memory indicator — updates every 5 seconds
async function updateMemoryIndicator() {
  try {
    const ctx = await window.ElectronAgent.getUserContext();
    if (ctx && ctx.clockFormat) clockHour12 = ctx.clockFormat === '12h';
    if (ctx && ctx.totalInteractions) {
      const el = document.getElementById('memory-indicator');
      const count = document.getElementById('memory-count');
      if (el && count) {
        el.style.display = 'inline-block';
        count.textContent = ctx.totalInteractions;
      }
    }
  } catch (e) {}
}
backgroundPoll(updateMemoryIndicator, 5000).kick();

async function loadPackageScripts() {
  const scripts = await window.ElectronAgent.getPackageScripts();
  const grid = getEl('package-scripts-grid');
  if (!grid) return;
  grid.innerHTML = '';
  Object.keys(scripts).forEach(name => {
    const card = document.createElement('div');
    card.className = 'task-card';
    card.innerHTML = `<div class="task-card-header"><h3>${escHtml(name)}</h3><p>${escHtml(scripts[name])}</p></div><button class="btn btn-green">RUN</button>`;
    card.querySelector('button').onclick = () => window.ElectronAgent.runPackageScript(name);
    grid.appendChild(card);
  });
}

function renderSharingHub() {
  const grid = getEl('dynamic-share-grid');
  if (!grid) return;
  grid.innerHTML = '<div class="share-card"><h3>GALACTIC UPLOADER</h3><p>Direct interstellar file sharing engine.</p><button class="btn btn-cyan">📁 SELECT FILE</button></div>';
  grid.querySelector('button').onclick = () => window.ElectronAgent.shareSelectedFile();
}

// ─── 8. Sentient Pathway Execution Engine ───────────────────────────────────
function triggerScreenPulse() {
  const body = document.body;
  body.classList.remove('screen-pulse-active');
  void body.offsetWidth; // Force reflow
  body.classList.add('screen-pulse-active');
}

function autoCloseTags(text) {
  const tagPairs = [
    { open: /\[WRITE_FILE:\s*([^\]]+)\]/g, close: '[/WRITE_FILE]' },
    { open: /\[CSS:\s*/g, close: ']' },
    { open: /\[EVOLVE_PROMPT:\s*/g, close: ']' },
  ];
  for (const { open, close } of tagPairs) {
    const stack = [];
    let result = '';
    let lastIndex = 0;
    let m;
    const tagOpen = new RegExp(open.source, 'g');
    while ((m = tagOpen.exec(text)) !== null) {
      result += text.slice(lastIndex, m.index) + m[0];
      stack.push(m.index);
      lastIndex = m.index + m[0].length;
    }
    result += text.slice(lastIndex);
    if (stack.length > 0) {
      result += close;
    }
    text = result;
  }
  return text;
}

async function processAgentPathways(text) {
  try {
  text = autoCloseTags(text);
  // 0. Trigger Pulse on completion
  triggerScreenPulse();

  // 1. [WRITE_FILE: path] content [/WRITE_FILE]
  const writeRegex = /\[WRITE_FILE:\s*([^\]]+)\]([\s\S]*?)\[\/WRITE_FILE\]/g;
  let match;
  while ((match = writeRegex.exec(text)) !== null) {
    const filePath = match[1].trim();
    const content = match[2].trim();
    if (!(await approveAiAction('write', `${filePath}\n\n${previewOf(content)}`, filePath))) continue;
    appendLogLine(`[PATHWAY] AI Writing File: ${filePath}`, 'system');
    let result = await window.ElectronAgent.writeWorkspaceFile({ relativePath: filePath, content });
    if (!result.success) {
      appendLogLine(`[PATHWAY] Retrying write to ${filePath}...`, 'system');
      await new Promise(r => setTimeout(r, 500));
      result = await window.ElectronAgent.writeWorkspaceFile({ relativePath: filePath, content });
    }
    if (result.success) appendLogLine(`[PATHWAY] Successfully wrote to ${filePath}`, 'success');
    else {
      appendLogLine(`[PATHWAY] Failed to write ${filePath}: ${result.error}`, 'error');
      if (window.uiManager?.showToast) window.uiManager.showToast(`Failed to write ${filePath}`, 'error', 3000);
    }
  }

  // 1b. // File: path\n content
  const fileAliasRegex = /\/\/\s*File:\s*([^\n]+)\n([\s\S]*?)(?=\n\/\/\s*File:|\n\[WRITE_FILE:|\n\[RUN_CMD|\n\[NOTIFY|\n\[SWITCH_TAB|\n\[RELOAD_CORE|\n\[SYNC_KEYS|\n\[THEME|\n\[PULSE|\n\[REPORT|\n\[CSS|\n\[UI_ADD|\n\[UI_EDIT|\n\[UI_DELETE|\n\[LAYOUT|\n\[CSS_OVERRIDE|\n\[EVOLVE_PROMPT|\n\[SELF_IMPROVE|\n\[UPDATE_DIRECTIVE|\n\[TOAST|\n\[CMD|\nINJECT_STYLE:|$)/g;
  while ((match = fileAliasRegex.exec(text)) !== null) {
    const filePath = match[1].trim();
    let content = match[2].trim();
    if (content.endsWith('```')) content = content.replace(/```$/, '').trim();
    if (content.startsWith('```')) content = content.replace(/^```[a-z]*\n/, '').trim();
    if (!(await approveAiAction('write', `${filePath}\n\n${previewOf(content)}`, filePath))) continue;
    appendLogLine(`[PATHWAY] AI Writing File via alias: ${filePath}`, 'system');
    let result = await window.ElectronAgent.writeWorkspaceFile({ relativePath: filePath, content });
    if (!result.success) {
      appendLogLine(`[PATHWAY] Retrying alias write to ${filePath}...`, 'system');
      await new Promise(r => setTimeout(r, 500));
      result = await window.ElectronAgent.writeWorkspaceFile({ relativePath: filePath, content });
    }
    if (result.success) appendLogLine(`[PATHWAY] Successfully wrote to ${filePath}`, 'success');
    else {
      appendLogLine(`[PATHWAY] Failed to write ${filePath}: ${result.error}`, 'error');
      if (window.uiManager?.showToast) window.uiManager.showToast(`Failed to write ${filePath}`, 'error', 3000);
    }
  }

  // 2. [RUN_CMD: command] or [RUN_CMD] command
  const cmdRegex = /\[RUN_CMD\][ \t]*([^\n]+)|\[RUN_CMD:?[ \t]*([^\]]+)\]/g;
  while ((match = cmdRegex.exec(text)) !== null) {
    const cmd = (match[1] || match[2]).trim();
    if (!(await approveAiAction('command', cmd))) continue;
    appendLogLine(`[PATHWAY] AI Executing Command: ${cmd}`, 'system');
    try {
      const result = await window.ElectronAgent.executeCliCommand(cmd);
      if (result && !result.success) appendLogLine(`[PATHWAY] Command failed: ${result.error}`, 'error');
    } catch (err) {
      appendLogLine(`[PATHWAY] Command error: ${err.message}`, 'error');
    }
    window.uiManager?.registerCommand(cmd);
  }

  // 2b. REPAIR_COMMAND: command (plain-text alias)
  const repairRegex = /REPAIR_COMMAND:\s*([^\n]+)/g;
  while ((match = repairRegex.exec(text)) !== null) {
    const cmd = match[1].trim();
    if (cmd && (await approveAiAction('command', cmd))) {
      appendLogLine(`[PATHWAY] AI Executing Repair Command: ${cmd}`, 'system');
      try {
        const result = await window.ElectronAgent.executeCliCommand(cmd);
        if (result && !result.success) appendLogLine(`[PATHWAY] Repair command failed: ${result.error}`, 'error');
      } catch (err) {
        appendLogLine(`[PATHWAY] Repair command error: ${err.message}`, 'error');
      }
      window.uiManager?.registerCommand(cmd);
    }
  }

  // 3. [SWITCH_TAB: tab] (colon optional)
  const tabRegex = /\[SWITCH_TAB:?\s*([^\]]+)\]/g;
  while ((match = tabRegex.exec(text)) !== null) {
    const tab = match[1].trim();
    // Support aliases
    let target = tab;
    if (tab === 'settings') target = 'config';
    if (tab === 'terminal') target = 'logs';

    const btn = document.querySelector(`.tab[data-tab="${target}"]`);
    if (btn) {
      appendLogLine(`[PATHWAY] AI Switching Tab: ${target}`, 'system');
      btn.click();
    }
  }

  // 4. [NOTIFY: message] or [NOTIFY] message
  const notifyRegex = /\[NOTIFY\][ \t]*([^\n]+)|\[NOTIFY:?[ \t]*([^\]]+)\]/g;
  while ((match = notifyRegex.exec(text)) !== null) {
    const msg = (match[1] || match[2]).trim();
    if (Notification.permission === "granted") {
      new Notification("Jarrod Agent", { body: msg, icon: 'logo.png' });
    } else if (Notification.permission !== "denied") {
      Notification.requestPermission().then(permission => {
        if (permission === "granted") new Notification("Jarrod Agent", { body: msg, icon: 'logo.png' });
      });
    }
    appendLogLine(`[PATHWAY] AI Notification: ${msg}`, 'system');
  }

  // 5. [RELOAD_CORE]
  if (text.includes('[RELOAD_CORE]')) {
    appendLogLine(`[PATHWAY] AI Triggering Core Reload...`, 'warning');
    setTimeout(() => window.ElectronAgent.reloadControlCenter(), 1000);
  }

  // 6. [SYNC_KEYS]
  // Reads API keys into the config and may switch the AI provider, so ask first.
  // The detail names the files only; key values are never shown.
  if (text.includes('[SYNC_KEYS]') && (await approveAiAction('sync-keys',
    'Reads API keys from these files (if present):\n' +
    '  ~/.zshrc, ~/.bash_profile, ~/.bashrc, ~/.profile\n' +
    '  .env in the current workspace\n' +
    'and saves them to the workspace config. The AI provider may change to match the keys found.'))) {
    appendLogLine(`[PATHWAY] AI Initiating System Key Sync...`, 'system');
    // Same IPC as the settings "AUTO-DETECT & SYNC" button: main scans the keys, picks and
    // saves the best provider, and pushes the new config. Only masked keys come back.
    try {
      const found = await window.ElectronAgent.findSystemKeys();
      const names = Object.keys(found || {});
      appendLogLine(`[PATHWAY] Key sync done: ${names.length ? names.join(', ') : 'no keys found'}`, names.length ? 'success' : 'warning');
    } catch (e) {
      appendLogLine(`[PATHWAY] Key sync failed: ${e.message}`, 'error');
    }
  }

  // 7. [THEME: light|dark|...] or [THEME] light
  const themeRegex = /\[THEME\][ \t]*([^\n]+)|\[THEME:?[ \t]*([^\]]+)\]/g;
  while ((match = themeRegex.exec(text)) !== null) {
    const mode = (match[1] || match[2]).trim().toLowerCase();
    const namedThemes = ['neon', 'aurora', 'magma', 'deepsea', 'mono', 'cosmos', 'matrix'];
    if (mode === 'light') {
      document.body.classList.add('light-mode');
      uiManager.setTheme('light');
      appendLogLine(`[PATHWAY] Light mode activated`, 'success');
    } else if (mode === 'dark') {
      document.body.classList.remove('light-mode');
      if (uiManager.state.theme === 'light') {
        uiManager.setTheme('neon');
      } else {
        uiManager.applyTheme(uiManager.state.theme);
      }
      appendLogLine(`[PATHWAY] Dark mode restored`, 'success');
    } else if (namedThemes.includes(mode)) {
      document.body.classList.remove('light-mode');
      uiManager.setTheme(mode);
      window.uiManager?.showToast(`Theme: ${mode.toUpperCase()}`, 'info', 2000);
      appendLogLine(`[PATHWAY] Theme switched to ${mode.toUpperCase()}`, 'success');
    } else {
      appendLogLine(`[PATHWAY] Unknown theme: ${mode}`, 'warning');
    }
  }

  // 7b. [TOAST: message, type]
  const toastRegex = /\[TOAST:?\s*([^\]]+?)(?:,\s*(\w+))?\]/g;
  while ((match = toastRegex.exec(text)) !== null) {
    const msg = match[1].trim();
    const toastType = (match[2] || 'info').trim().toLowerCase();
    window.uiManager?.showToast(msg, toastType);
    appendLogLine(`[PATHWAY] Toast: ${msg}`, 'system');
  }

  // 7c. [CMD: command] or [CMD] command
  const cmdRegexPalette = /\[CMD\][ \t]*([^\n]+)|\[CMD:?[ \t]*([^\]]+)\]/g;
  while ((match = cmdRegexPalette.exec(text)) !== null) {
    const cmd = (match[1] || match[2]).trim();
    appendLogLine(`[PATHWAY] AI CMD Palette: ${cmd}`, 'system');
    window.uiManager?._buildCmdResults(cmd);
    window.uiManager?.openCommandPalette();
  }

  // 8. [PULSE]
  if (text.includes('[PULSE]')) {
    triggerScreenPulse();
  }

  // 8b. [REPORT]
  if (text.includes('[REPORT]')) {
    appendLogLine('── SYSTEM REPORT ────────────────────────────', 'system');
    updatePulse().then(() => {
      runDiagnostics();
      const theme = uiManager.state.theme || 'default';
      const count = uiManager.state.components.length;
      appendLogLine(`Theme: ${theme} | UI Components: ${count}`, 'system');
      appendLogLine(`Workspace: ${activeWorkspacePath || '-'}`, 'system');
      appendLogLine('──────────────────────────────────────────────', 'system');
    }).catch(err => {
      appendLogLine(`[PATHWAY] Report error: ${err.message}`, 'error');
    });
  }

  // 9. Page styles: [CSS: styles] (colon optional), INJECT_STYLE: styles (plain-text
  // alias), [LAYOUT: breakpoint, jsonRules] and [CSS_OVERRIDE: selector, jsonRules, priority].
  // (CSS(?!_) so [CSS_OVERRIDE:] is not also read as a [CSS:] tag.)
  // Page-wide CSS can hide or relabel anything, so the user sees it first: every style
  // change in this reply is listed in ONE approval and applied together, or not at all.
  const styleItems = [];
  const cssRegex = /\[CSS(?!_):?\s*([\s\S]*?)\](?=\s*$|\s*\n\[|\s*\nINJECT_STYLE:|\s*\n\/\/|\s*$)/gm;
  const injectRegex = /INJECT_STYLE:\s*([\s\S]*?)(?=\n\n|\n\[|$)/g;
  for (const [regex, tag] of [[cssRegex, 'CSS'], [injectRegex, 'INJECT_STYLE']]) {
    while ((match = regex.exec(text)) !== null) {
      const styles = match[1].trim();
      if (!styles) continue;
      styleItems.push({ tag, detail: styles, apply: () => {
        appendLogLine(`[PATHWAY] AI Applying Dynamic Styles...`, 'system');
        appendStyleSheet(styles);
      } });
    }
  }
  const layoutRegex = /\[LAYOUT:\s*([\w.]+),\s*(\{[\s\S]*?\})\]/g;
  while ((match = layoutRegex.exec(text)) !== null) {
    const breakpoint = match[1].trim();
    try {
      const rules = JSON.parse(match[2]);
      styleItems.push({ tag: 'LAYOUT', detail: `@media (max-width: ${breakpoint})\n${JSON.stringify(rules, null, 2)}`, apply: () => {
        uiManager.addResponsiveRule(breakpoint, rules);
        appendLogLine(`[PATHWAY] AI Added responsive rule @ ${breakpoint}`, 'success');
      } });
    } catch (e) {
      appendLogLine(`[PATHWAY] LAYOUT parse error: ${e.message}`, 'error');
    }
  }
  const cssOverrideRegex = /\[CSS_OVERRIDE:\s*([^,{}]+),\s*(\{[\s\S]*?\})(?:,\s*(\d+))?\]/g;
  while ((match = cssOverrideRegex.exec(text)) !== null) {
    const selector = match[1].trim();
    try {
      const rules = JSON.parse(match[2]);
      const priority = match[3] ? parseInt(match[3], 10) : 10;
      styleItems.push({ tag: 'CSS_OVERRIDE', detail: `${selector} ${JSON.stringify(rules, null, 2)}`, apply: () => {
        uiManager.addCSSOverride(selector, rules, priority);
        appendLogLine(`[PATHWAY] AI Added CSS override for "${selector}" (priority ${priority})`, 'success');
      } });
    } catch (e) {
      appendLogLine(`[PATHWAY] CSS_OVERRIDE parse error: ${e.message}`, 'error');
    }
  }
  if (styleItems.length && (await approveAiAction('style', describeApprovalBatch(styleItems)))) {
    for (const item of styleItems) {
      try { item.apply(); } catch (e) { appendLogLine(`[PATHWAY] ${item.tag} apply error: ${e.message}`, 'error'); }
    }
  }

  // 10. [UI_ADD: type, zone, jsonProps]
  const uiAddRegex = /\[UI_ADD:\s*(\w+),\s*([\w-]+),\s*(\{[\s\S]*?\})\]/g;
  while ((match = uiAddRegex.exec(text)) !== null) {
    const type = match[1].trim();
    const zone = match[2].trim();
    try {
      const props = JSON.parse(match[3]);
      const comp = uiManager.addComponent(type, zone, props);
      if (comp) {
        appendLogLine(`[PATHWAY] AI Added ${type} component to ${zone} (id: ${comp.id})`, 'success');
      } else {
        appendLogLine(`[PATHWAY] Failed to add ${type} to ${zone}: invalid zone or type`, 'error');
      }
    } catch (e) {
      appendLogLine(`[PATHWAY] UI_ADD parse error: ${e.message}`, 'error');
    }
  }

  // 11. [UI_EDIT: id, jsonProps]
  const uiEditRegex = /\[UI_EDIT:\s*([\w-]+),\s*(\{[\s\S]*?\})\]/g;
  while ((match = uiEditRegex.exec(text)) !== null) {
    const id = match[1].trim();
    try {
      const props = JSON.parse(match[2]);
      const comp = uiManager.editComponent(id, props);
      if (comp) {
        appendLogLine(`[PATHWAY] AI Edited component ${id}`, 'success');
      } else {
        appendLogLine(`[PATHWAY] Component not found: ${id}`, 'error');
      }
    } catch (e) {
      appendLogLine(`[PATHWAY] UI_EDIT parse error: ${e.message}`, 'error');
    }
  }

  // 12. [UI_DELETE: id]
  const uiDeleteRegex = /\[UI_DELETE:\s*([\w-]+)\]/g;
  while ((match = uiDeleteRegex.exec(text)) !== null) {
    const id = match[1].trim();
    const removed = uiManager.deleteComponent(id);
    if (removed) {
      appendLogLine(`[PATHWAY] AI Deleted component ${id}`, 'success');
    } else {
      appendLogLine(`[PATHWAY] Component not found: ${id}`, 'error');
    }
  }

  // (13. LAYOUT and 14. CSS_OVERRIDE are handled with the other styles in step 9.)

  // 15. Directives: [EVOLVE_PROMPT: agentId, prompt_text] and [UPDATE_DIRECTIVE: directive]
  // (applied in step 17) change the agent's future instructions. All of them in this
  // reply are listed in ONE approval, all or none.
  const evolvePromptRegex = /\[EVOLVE_PROMPT:\s*([\w-]+),\s*([\s\S]*?)\](?=\s*$|\s*\n\[|\s*\nINJECT_STYLE:|\s*\n\/\/|\s*$)/gm;
  const newPrompts = [...text.matchAll(evolvePromptRegex)].map(m => m[2].trim());
  const directives = [...text.matchAll(/\[UPDATE_DIRECTIVE:?\s*([^\]]+)\]/g)].map(m => m[1].trim());
  const directiveItems = [
    ...newPrompts.map(p => ({ tag: 'EVOLVE_PROMPT', detail: `Replace the agent's system prompt with:\n\n${p}` })),
    ...directives.map(d => ({ tag: 'UPDATE_DIRECTIVE', detail: `Add this core directive:\n\n${d}` })),
  ];
  const directivesApproved = directiveItems.length > 0 && (await approveAiAction('directive', describeApprovalBatch(directiveItems)));
  if (directivesApproved) {
    for (const newPrompt of newPrompts) {
      window.uiManager?.evolveAgentPrompt('jarrod', newPrompt);
      appendLogLine(`[PATHWAY] AI Evolved Unified Agent Prompt`, 'success');
    }
  }

  // 16. [SELF_IMPROVE]
  if (text.includes('[SELF_IMPROVE]')) {
    appendLogLine('[PATHWAY] AI Triggered Autonomous Self-Optimization Sequence...', 'success');
    triggerScreenPulse();
    window.uiManager?.logSelfLearning("Autonomous self-optimization sequence active. Analysing usage heuristics...");
    setTimeout(() => {
      window.uiManager?.analyzeAndProposeUI();
      const prefs = window.uiManager?.state?.selfLearning?.preferences || {};
      const favored = prefs.favoredThemes || {};
      let topTheme = null;
      let topCount = 0;
      for (const [themeName, count] of Object.entries(favored)) {
        if (count > topCount) {
          topTheme = themeName;
          topCount = count;
        }
      }
      if (topTheme && topTheme !== window.uiManager?.state?.theme) {
        window.uiManager?.setTheme(topTheme);
        window.uiManager?.logSelfLearning(`Aesthetic Optimization: Automatically tuned system theme to "${topTheme.toUpperCase()}" based on preferred user interaction.`);
      }
    }, 1500);
  }

  // ─── OPENCODE INTEGRATION PATHWAYS (v12.2) ────────────────────────────

  // 27. [OPENCODE: prompt]
  const opencodeRegex = /\[OPENCODE(?::\s*|\s+)([^\]\n]+)\]/g; // not [OPENCODE_EDIT: …]
  while ((match = opencodeRegex.exec(text)) !== null) {
    const prompt = match[1].trim();
    if (!(await approveAiAction('launch', 'Opens the OpenCode app.\n\nThe AI asked for: ' + prompt.substring(0, 500)))) continue;
    appendLogLine('[PATHWAY] AI Running OpenCode: "' + prompt.substring(0, 50) + '..."', 'system');
    try {
      // Trigger OpenCode via IPC - this will use the configured opencodeUrl
      window.ElectronAgent?.launchOpenCode?.();
      appendLogLine('[PATHWAY] OpenCode launch triggered', 'success');
      window.uiManager?.showToast('OpenCode session started', 'success', 3000);
    } catch (e) { appendLogLine('[PATHWAY] OpenCode failed: ' + e.message, 'error'); }
  }

  // 28. [OPENCODE_EDIT: file_path]content[/OPENCODE_EDIT]
  const opencodeEditRegex = /\[OPENCODE_EDIT:?\s*([^\]]+)\]([\s\S]*?)\[\/OPENCODE_EDIT\]/g;
  while ((match = opencodeEditRegex.exec(text)) !== null) {
    const filePath = match[1].trim();
    const content = match[2].trim();
    if (!(await approveAiAction('write', `${filePath}\n\n${previewOf(content)}`, filePath))) continue;
    appendLogLine('[PATHWAY] AI Editing file via OpenCode: ' + filePath, 'system');
    try {
      await window.ElectronAgent?.writeWorkspaceFile({ relativePath: filePath, content });
      appendLogLine('[PATHWAY] File edited via OpenCode', 'success');
    } catch (e) { appendLogLine('[PATHWAY] OpenCode edit failed: ' + e.message, 'error'); }
  }
  // Simple [OPENCODE_EDIT] without closing tag
  if (text.includes('[OPENCODE_EDIT') && !text.match(/\[OPENCODE_EDIT:/)) {
    appendLogLine('[PATHWAY] [OPENCODE_EDIT] needs a file path — nothing written', 'warning');
  }

  // ─── NEW PATHWAYS (v12.1) ──────────────────────────────────────────────

  // 17. [MONITOR: cpu|memory|disk|network|uptime|processes]
  const monitorRegex = /\[MONITOR:?\s*([^\]]+)\]/g;
  while ((match = monitorRegex.exec(text)) !== null) {
    const resource = match[1].trim().toLowerCase();
    appendLogLine(`[PATHWAY] AI Requesting System Monitor: ${resource}`, 'system');
    try {
      const result = await window.ElectronAgent.systemMonitor(resource);
      if (result.error) {
        appendLogLine(`[PATHWAY] Monitor error: ${result.error}`, 'error');
      } else {
        let summary = '';
        switch (resource) {
          case 'cpu': summary = `CPU: ${result.usagePercent}% usage (${result.cores} cores, load ${result.load1})`; break;
          case 'memory': summary = `Memory: ${result.usedGB}/${result.totalGB}GB (${result.usagePercent}%)`; break;
          case 'disk': summary = `Disk: ${result.used}/${result.total} (${result.usagePercent}%)`; break;
          case 'network': summary = `Network: ${result.online ? 'Online' : 'Offline'}${result.latencyMs ? ` (${result.latencyMs}ms)` : ''} — ${result.interfaces?.length || 0} interfaces`; break;
          case 'uptime': summary = `Uptime: ${result.formatted}`; break;
          case 'processes': summary = `Processes: ${result.count} running`; break;
        }
        appendLogLine(`[PATHWAY] ${summary}`, 'success');
        window.uiManager?.showToast(summary, 'info', 4000);
      }
    } catch (e) { appendLogLine(`[PATHWAY] Monitor failed: ${e.message}`, 'error'); }
  }

  // 18. [BACKUP] or [BACKUP: optional_path]
  const backupRegex = /\[BACKUP:?\s*([^\]]*)\]/g;
  while ((match = backupRegex.exec(text)) !== null) {
    const targetPath = match[1]?.trim() || null;
    if (!(await approveAiAction('backup', `Copies ${targetPath || 'the whole workspace'} into backups/ (node_modules, .git and *.log left out).`))) continue;
    appendLogLine('[PATHWAY] AI Initiating Workspace Backup...', 'system');
    try {
      const result = await window.ElectronAgent.workspaceBackup(targetPath);
      if (result.success) {
        appendLogLine(`[PATHWAY] Backup created: ${result.name}`, 'success');
        window.uiManager?.showToast(`Backup saved: ${result.name}`, 'success', 3000);
      } else {
        appendLogLine(`[PATHWAY] Backup failed: ${result.error}`, 'error');
      }
    } catch (e) { appendLogLine(`[PATHWAY] Backup failed: ${e.message}`, 'error'); }
  }

  // 19. [SCAN: pattern] or [SCAN] (full analysis)
  const scanRegex = /\[SCAN:?\s*([^\]]+)\]/g;
  while ((match = scanRegex.exec(text)) !== null) {
    const pattern = match[1].trim();
    appendLogLine(`[PATHWAY] AI Scanning Code for: "${pattern}"`, 'system');
    try {
      const result = await window.ElectronAgent.codeScan(pattern);
      if (result.success && result.results?.length > 0) {
        appendLogLine(`[PATHWAY] Found ${result.results.length} matches:`, 'success');
        result.results.slice(0, 10).forEach(r => {
          appendLogLine(`  ${r.file}:${r.line} — ${r.content}`, 'system');
        });
      } else {
        appendLogLine('[PATHWAY] No matches found', 'system');
      }
    } catch (e) { appendLogLine(`[PATHWAY] Scan failed: ${e.message}`, 'error'); }
  }
  // [SCAN] without args — full analysis
  if (text.includes('[SCAN]') && !text.match(/\[SCAN:/)) {
    appendLogLine('[PATHWAY] AI Running Full Code Analysis...', 'system');
    try {
      const result = await window.ElectronAgent.codeScan();
      if (result.success && result.results?.[0]) {
        const s = result.results[0];
        appendLogLine(`[PATHWAY] Code Analysis: ${s.files} files, ${s.lines} lines, ${s.todos} TODOs, ${s.size}`, 'success');
        window.uiManager?.showToast(`Code: ${s.files} files, ${s.lines} lines`, 'info', 4000);
      }
    } catch (e) { appendLogLine(`[PATHWAY] Analysis failed: ${e.message}`, 'error'); }
  }

  // 20. [SECURITY]
  if (text.includes('[SECURITY]')) {
    appendLogLine('[PATHWAY] AI Running Security Audit...', 'system');
    try {
      const result = await window.ElectronAgent.securityAudit();
      if (result.success) {
        if (result.findings.length === 0) {
          appendLogLine('[PATHWAY] Security: All clear — no findings', 'success');
          window.uiManager?.showToast('Security: All clear', 'success', 3000);
        } else {
          appendLogLine(`[PATHWAY] Security: ${result.findings.length} findings`, 'warning');
          result.findings.forEach(f => {
            const icon = f.severity === 'warning' ? '⚠️' : 'ℹ️';
            appendLogLine(`  ${icon} [${f.type}] ${f.details}`, f.severity === 'warning' ? 'warning' : 'system');
          });
        }
      }
    } catch (e) { appendLogLine(`[PATHWAY] Security audit failed: ${e.message}`, 'error'); }
  }

  // 21. [DEPLOY: command] or [DEPLOY]
  const deployRegex = /\[DEPLOY:?\s*([^\]]+)\]/g;
  while ((match = deployRegex.exec(text)) !== null) {
    const command = match[1].trim();
    if (!(await approveAiAction('deploy', command))) continue;
    appendLogLine(`[PATHWAY] AI Deploying: ${command}`, 'system');
    try {
      const result = await window.ElectronAgent.deployProject(null, command);
      if (result.success) {
        appendLogLine('[PATHWAY] Deploy succeeded', 'success');
        window.uiManager?.showToast('Deploy complete', 'success', 3000);
      } else {
        appendLogLine(`[PATHWAY] Deploy failed (code ${result.code})`, 'error');
      }
    } catch (e) { appendLogLine(`[PATHWAY] Deploy failed: ${e.message}`, 'error'); }
  }
  if (text.includes('[DEPLOY]') && !text.match(/\[DEPLOY:/) && (await approveAiAction('deploy', "the project's configured build command"))) {
    appendLogLine('[PATHWAY] AI Deploying project (build command)...', 'system');
    try {
      const result = await window.ElectronAgent.deployProject();
      if (result.success) {
        appendLogLine('[PATHWAY] Deploy succeeded', 'success');
        window.uiManager?.showToast('Deploy complete', 'success', 3000);
      }
    } catch (e) { appendLogLine(`[PATHWAY] Deploy failed: ${e.message}`, 'error'); }
  }

  // 22. [TEST: command] or [TEST]
  const testRegex = /\[TEST:?\s*([^\]]+)\]/g;
  while ((match = testRegex.exec(text)) !== null) {
    const command = match[1].trim();
    if (!(await approveAiAction('test', command))) continue;
    appendLogLine(`[PATHWAY] AI Running Tests: ${command}`, 'system');
    try {
      const result = await window.ElectronAgent.runTests(null, command);
      appendLogLine(`[PATHWAY] Tests ${result.success ? 'passed' : 'failed'} (code ${result.code})`, result.success ? 'success' : 'error');
    } catch (e) { appendLogLine(`[PATHWAY] Tests failed: ${e.message}`, 'error'); }
  }
  if (text.includes('[TEST]') && !text.match(/\[TEST:/) && (await approveAiAction('test', 'npm test'))) {
    appendLogLine('[PATHWAY] AI Running Tests (npm test)...', 'system');
    try {
      const result = await window.ElectronAgent.runTests();
      appendLogLine(`[PATHWAY] Tests ${result.success ? 'passed' : 'failed'} (code ${result.code})`, result.success ? 'success' : 'error');
    } catch (e) { appendLogLine(`[PATHWAY] Tests failed: ${e.message}`, 'error'); }
  }

  // 23. [OPTIMIZE]
  if (text.includes('[OPTIMIZE]')) {
    appendLogLine('[PATHWAY] AI Analyzing Performance...', 'system');
    try {
      const result = await window.ElectronAgent.optimizeReport();
      if (result.success && result.report) {
        const r = result.report;
        if (r.suggestions.length === 0) {
          appendLogLine('[PATHWAY] Optimization: No issues found', 'success');
        } else {
          appendLogLine(`[PATHWAY] Optimization: ${r.suggestions.length} suggestions`, 'warning');
          r.suggestions.forEach(s => {
            const icon = s.severity === 'high' ? '🔴' : s.severity === 'medium' ? '🟡' : '🟢';
            appendLogLine(`  ${icon} [${s.type}] ${s.message}`, 'system');
          });
        }
      }
    } catch (e) { appendLogLine(`[PATHWAY] Optimization failed: ${e.message}`, 'error'); }
  }

  // 24. [SCHEDULE: interval_seconds, command]
  const scheduleRegex = /\[SCHEDULE:\s*(\d+),\s*([^\]]+)\]/g;
  while ((match = scheduleRegex.exec(text)) !== null) {
    const intervalSec = parseInt(match[1]);
    const command = match[2].trim();
    if (!(intervalSec >= 10)) { appendLogLine(`[PATHWAY] Schedule refused: interval must be at least 10s (got ${intervalSec}s)`, 'warning'); continue; }
    if (!(await approveAiAction('schedule', `Every ${intervalSec}s:\n${command}`))) continue;
    const id = `sched-${Date.now()}`;
    appendLogLine(`[PATHWAY] AI Scheduling: "${command}" every ${intervalSec}s`, 'system');
    try {
      await window.ElectronAgent.scheduleTask(id, intervalSec * 1000, command, false);
      appendLogLine(`[PATHWAY] Scheduled task ${id}`, 'success');
    } catch (e) { appendLogLine(`[PATHWAY] Schedule failed: ${e.message}`, 'error'); }
  }

  // 25. [ALERT: condition, threshold, action]
  const alertRegex = /\[ALERT:\s*([^,]+),\s*([^,]+),\s*([^\]]+)\]/g;
  while ((match = alertRegex.exec(text)) !== null) {
    const condition = match[1].trim();
    const threshold = match[2].trim();
    const action = match[3].trim();
    const id = `alert-${Date.now()}`;
    appendLogLine(`[PATHWAY] AI Setting Alert: ${condition} ${threshold} → ${action}`, 'system');
    try {
      await window.ElectronAgent.setAlert(id, condition, action, threshold);
      appendLogLine(`[PATHWAY] Alert ${id} active`, 'success');
    } catch (e) { appendLogLine(`[PATHWAY] Alert failed: ${e.message}`, 'error'); }
  }

  // 26. [LEARN: topic]
  const learnRegex = /\[LEARN:?\s*([^\]]+)\]/g;
  while ((match = learnRegex.exec(text)) !== null) {
    const topic = match[1].trim();
    appendLogLine(`[PATHWAY] AI Self-Learning: "${topic}"`, 'system');
    try {
      const result = await window.ElectronAgent.codeScan(topic);
      if (result.success && result.results?.length > 0) {
        const context = result.results.slice(0, 10).map(r => `${r.file}:${r.line}: ${r.content}`).join('\n');
        window.uiManager?.logSelfLearning(`Learned about "${topic}": Found ${result.results.length} references in codebase.`);
        appendLogLine(`[PATHWAY] Learned: ${result.results.length} references to "${topic}"`, 'success');
      } else {
        appendLogLine(`[PATHWAY] No references found for "${topic}"`, 'system');
      }
    } catch (e) { appendLogLine(`[PATHWAY] Learn failed: ${e.message}`, 'error'); }
  }

  // PORTAL: persist workflow continuity after every AI pathway execution
  PortalClient.save({ workflow: { lastResponse: text } });
  // 17. [UPDATE_DIRECTIVE: directive], approved with the other directives in step 15.
  for (const directive of directivesApproved ? directives : []) {
    appendLogLine(`[PATHWAY] Updating Core Directive: ${directive}`, 'system');
    try {
      const ctx = await window.ElectronAgent.getUserContext();
      if (ctx) {
        if (!ctx.customDirectives) ctx.customDirectives = [];
        if (!ctx.customDirectives.includes(directive)) {
          ctx.customDirectives.push(directive);
          await window.ElectronAgent.updateUserContext({ customDirectives: ctx.customDirectives });
          window.uiManager?.showToast('Core Directive updated!', 'success', 3000);
          appendLogLine('[DIRECTIVE] Successfully updated agent core directive.', 'success');
          renderConfigForm();
        }
      }
    } catch (err) {
      appendLogLine(`[PATHWAY] Directive update error: ${err.message}`, 'error');
    }
  }
  } catch (err) {
    appendLogLine(`[PATHWAY] Unhandled error: ${err.message}`, 'error');
  }
}

// ─── 9. Final Synchronization ────────────────────────────────────────────────
window.ElectronAgent?.onInjectedStyle((css) => {
  appendStyleSheet(css);
  appendLogLine('[HUD] External UI patch applied.', 'success');
});

// Messages from main.js meant for the user (e.g. a button with nothing to run).
window.ElectronAgent?.onUserNotice?.((n) => window.uiManager?.showToast(String(n?.text || ''), n?.level === 'warning' ? 'warning' : n?.level || 'info', 6000));

window.ElectronAgent?.onWorkspaceUpdate((data) => {
  if (!data) return;
  activeWorkspacePath = data.path;
  currentWorkspaceConfig = data.config;
  const name = (data.config && data.config.projectName) ? data.config.projectName : 'JARROD AGENT CORE';
  if (getEl('active-ws-name')) getEl('active-ws-name').textContent = name;
  if (getEl('stat-ws-path')) getEl('stat-ws-path').textContent = activeWorkspacePath;
  const wsLabel = getEl('config-workspace-path');
  if (wsLabel) { wsLabel.textContent = activeWorkspacePath; wsLabel.title = activeWorkspacePath; }
  renderProjectList();
  fetchGitStatus();
  runDiagnostics();

  // Dynamic build button enabling
  const commands = data.config && data.config.commands ? data.config.commands : {};
  if (getEl('btn-build-android')) getEl('btn-build-android').disabled = false;
  if (getEl('btn-build-android-sidebar')) getEl('btn-build-android-sidebar').disabled = false;
  if (getEl('btn-build-ios')) getEl('btn-build-ios').disabled = false;
  if (getEl('btn-build-ios-sidebar')) getEl('btn-build-ios-sidebar').disabled = false;
  if (getEl('btn-build-mac')) getEl('btn-build-mac').disabled = false;
  if (getEl('btn-build-mac-sidebar')) getEl('btn-build-mac-sidebar').disabled = false;
  if (getEl('btn-build-all')) getEl('btn-build-all').disabled = false;
  if (getEl('btn-build-all-sidebar')) getEl('btn-build-all-sidebar').disabled = false;
  renderConfigForm();
});

// ─── Updates (Config tab) ─────────────────────────────────────────────────
function showUpdateResult(r) {
  const status = getEl('update-status');
  const list = getEl('update-changes');
  const applyBtn = getEl('btn-apply-update');
  if (status) status.textContent = (r && r.message) || 'No answer from the update check.';
  const items = (r && (r.changes || r.changed)) || [];
  if (list) {
    list.replaceChildren(...items.map((t) => { const li = document.createElement('li'); li.textContent = t; return li; }));
    list.hidden = items.length === 0;
  }
  // "busy" (a reply or another update in progress) keeps the buttons, to try again.
  if (r && r.status === 'busy') return;
  if (applyBtn) applyBtn.hidden = !(r && r.status === 'available');
  const forceBtn = getEl('btn-force-update');
  if (forceBtn) forceBtn.hidden = !(r && r.status === 'blocked' && r.canForce);
}
// After an update the server restarts: wait for the old one to go, then for the
// new one to answer, then load the new page.
async function reloadWhenBack() {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
  const up = async () => { try { return (await fetch(`/api/ping?nonce=${nonce}`, { cache: 'no-store' })).ok; } catch (e) { return false; } };
  for (let i = 0; i < 20 && await up(); i++) await sleep(500);
  for (const deadline = Date.now() + 90000; Date.now() < deadline; await sleep(1000)) {
    if (await up()) { location.reload(); return; }
  }
  showUpdateResult({ message: 'Jarrod Agent has not come back after the update. Start it again from Terminal with: npm start' });
}
bindAction('btn-check-update', async () => {
  const btn = getEl('btn-check-update');
  if (btn) btn.disabled = true;
  showUpdateResult({ message: 'Checking GitHub for updates…' });
  try { showUpdateResult(await window.ElectronAgent.checkForUpdate()); }
  catch (e) { showUpdateResult({ message: `Update check failed: ${e.message}` }); }
  finally { if (btn) btn.disabled = false; }
});
async function runUpdate(force) {
  const btns = ['btn-check-update', 'btn-apply-update', 'btn-force-update'].map(getEl).filter(Boolean);
  btns.forEach((b) => { b.disabled = true; });
  showUpdateResult({ message: 'Updating… this can take a minute if new packages are needed.' });
  try {
    const r = await window.ElectronAgent.applyUpdate({ force });
    showUpdateResult(r);
    if (r && r.ok && r.restart) { reloadWhenBack(); return; }
  } catch (e) { showUpdateResult({ message: `Update failed: ${e.message}` }); }
  btns.forEach((b) => { b.disabled = false; });
}
bindAction('btn-apply-update', () => runUpdate(false));
bindAction('btn-force-update', () => runUpdate(true));

async function renderConfigForm() {
  const panel = getEl('zone-config-panel');
  if (!panel) return;
  
  if (!currentWorkspaceConfig) {
    panel.innerHTML = '<div style="color:#64748b; font-size:12px;">No workspace configuration loaded.</div>';
    return;
  }

  const config = currentWorkspaceConfig;
  const projectName = config.projectName || '';
  const watchPatterns = Array.isArray(config.seamlessPatterns || config.watchPatterns) ? (config.seamlessPatterns || config.watchPatterns).join(', ') : '';
  const cmdStart = (config.commands && config.commands.start) || '';
  const cmdSync = (config.commands && config.commands.sync) || '';
  const cmdBuild = (config.commands && config.commands.build) || '';
  const provider = config.aiProvider || 'gemini';
  const model = config.aiModel || '';

  // Get user memory context for directives
  let customDirectives = [];
  try {
    const ctx = await window.ElectronAgent.getUserContext();
    if (ctx && ctx.customDirectives) {
      customDirectives = ctx.customDirectives;
    }
  } catch (e) {
    console.error('Failed to load user context directives:', e);
  }

  let directivesHtml = '';
  if (customDirectives.length === 0) {
    directivesHtml = '<div style="color:#64748b; font-size:12px; padding: 10px 0; text-align: center;">No custom directives configured.</div>';
  } else {
    directivesHtml = customDirectives.map((d, index) => `
      <div class="directive-item" style="display:flex; justify-content:space-between; align-items:center; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.05); padding:10px; border-radius:6px; margin-bottom:8px; gap: 15px;">
        <span style="font-size:12px; color:#cbd5e1; line-height:1.4; flex-grow:1; text-align:left;">${escHtml(d)}</span>
        <button class="btn-action btn-glass-red delete-directive-btn" data-index="${index}" style="padding: 4px 8px; font-size:10px; width:auto; flex-shrink:0; margin: 0;">DELETE</button>
      </div>
    `).join('');
  }

  panel.innerHTML = `
    <div class="panel" style="padding: 20px; display: flex; flex-direction: column; gap: 15px; background: rgba(0,0,0,0.4); border: 1px solid var(--border-nebula); border-radius: 12px; margin-top: 15px;">
      <div>
        <label style="display:block; font-size:11px; font-weight:700; color:var(--plasma-cyan); margin-bottom:6px; font-family:var(--font-hud);">ACTIVE WORKSPACE PATH</label>
        <div style="padding:10px; background:rgba(0,0,0,0.6); border:1px solid rgba(255,255,255,0.05); border-radius:6px; color:#94a3b8; font-family:var(--font-code); font-size:11px; word-break:break-all;">${escHtml(activeWorkspacePath)}</div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
        <div>
          <label style="display:block; font-size:11px; font-weight:700; color:var(--plasma-cyan); margin-bottom:6px; font-family:var(--font-hud);">PROJECT NAME</label>
          <input type="text" id="cfg-proj-name" value="${escHtml(projectName)}" placeholder="Project Name" style="width:100%; padding:10px; background:rgba(0,0,0,0.5); border:1px solid var(--border-flare); border-radius:6px; color:#fff; font-size:12px;" />
        </div>
        <div>
          <label style="display:block; font-size:11px; font-weight:700; color:var(--plasma-cyan); margin-bottom:6px; font-family:var(--font-hud);">WATCH PATTERNS (COMMA SEPARATED)</label>
          <input type="text" id="cfg-watch-patterns" value="${escHtml(watchPatterns)}" placeholder="index.html, style.css, app.js" style="width:100%; padding:10px; background:rgba(0,0,0,0.5); border:1px solid var(--border-flare); border-radius:6px; color:#fff; font-size:12px;" />
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 15px;">
        <div>
          <label style="display:block; font-size:11px; font-weight:700; color:var(--plasma-cyan); margin-bottom:6px; font-family:var(--font-hud);">START COMMAND</label>
          <input type="text" id="cfg-cmd-start" value="${escHtml(cmdStart)}" placeholder="npm start" style="width:100%; padding:10px; background:rgba(0,0,0,0.5); border:1px solid var(--border-flare); border-radius:6px; color:#fff; font-family:var(--font-code); font-size:12px;" />
        </div>
        <div>
          <label style="display:block; font-size:11px; font-weight:700; color:var(--plasma-cyan); margin-bottom:6px; font-family:var(--font-hud);">SYNC COMMAND</label>
          <input type="text" id="cfg-cmd-sync" value="${escHtml(cmdSync)}" placeholder="npm run sync" style="width:100%; padding:10px; background:rgba(0,0,0,0.5); border:1px solid var(--border-flare); border-radius:6px; color:#fff; font-family:var(--font-code); font-size:12px;" />
        </div>
        <div>
          <label style="display:block; font-size:11px; font-weight:700; color:var(--plasma-cyan); margin-bottom:6px; font-family:var(--font-hud);">BUILD COMMAND</label>
          <input type="text" id="cfg-cmd-build" value="${escHtml(cmdBuild)}" placeholder="npm run build" style="width:100%; padding:10px; background:rgba(0,0,0,0.5); border:1px solid var(--border-flare); border-radius:6px; color:#fff; font-family:var(--font-code); font-size:12px;" />
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
        <div>
          <label style="display:block; font-size:11px; font-weight:700; color:var(--plasma-cyan); margin-bottom:6px; font-family:var(--font-hud);">AI PROVIDER</label>
          <select id="cfg-ai-provider" class="cyber-select" style="width:100%; height: 38px; font-size:12px; padding: 5px 10px;">
            <option value="ollama" ${provider === 'ollama' ? 'selected' : ''}>ollama (Local)</option>
            <option value="gemini" ${provider === 'gemini' ? 'selected' : ''}>gemini (Google DeepMind)</option>
            <option value="openai" ${provider === 'openai' ? 'selected' : ''}>openai (OpenAI)</option>
            ${provider === 'anthropic' ? '<option value="anthropic" selected>anthropic (not supported for chat — pick another)</option>' : ''}
            <option value="deepseek" ${provider === 'deepseek' ? 'selected' : ''}>deepseek (DeepSeek)</option>
            <option value="opencode" ${provider === 'opencode' ? 'selected' : ''}>opencode (OpenCode Agent)</option>
            <option value="antigravity" ${provider === 'antigravity' ? 'selected' : ''}>antigravity (Agent SDK)</option>
          </select>
        </div>
        <div>
          <label style="display:block; font-size:11px; font-weight:700; color:var(--plasma-cyan); margin-bottom:6px; font-family:var(--font-hud);">AI MODEL</label>
          <div style="position:relative;">
            <select id="cfg-ai-model" class="cyber-select" style="width:100%; height: 38px; font-size:12px; padding: 5px 10px;">
              <optgroup label="OLLAMA (Local)">
                <option value="gemma4:26b" ${model === 'gemma4:26b' ? 'selected' : ''}>gemma4:26b</option>
                <option value="llama3.1:8b" ${model === 'llama3.1:8b' ? 'selected' : ''}>llama3.1:8b</option>
                <option value="llama3.2:latest" ${model === 'llama3.2:latest' ? 'selected' : ''}>llama3.2:latest</option>
                <option value="llama3.3:70b-instruct-q4_K_M" ${model === 'llama3.3:70b-instruct-q4_K_M' ? 'selected' : ''}>llama3.3:70b-instruct</option>
                <option value="codellama:latest" ${model === 'codellama:latest' ? 'selected' : ''}>codellama:latest</option>
                <option value="deepseek-coder:latest" ${model === 'deepseek-coder:latest' ? 'selected' : ''}>deepseek-coder:latest</option>
                <option value="mistral:latest" ${model === 'mistral:latest' ? 'selected' : ''}>mistral:latest</option>
                <option value="mixtral:latest" ${model === 'mixtral:latest' ? 'selected' : ''}>mixtral:latest</option>
                <option value="qwen2.5-coder:latest" ${model === 'qwen2.5-coder:latest' ? 'selected' : ''}>qwen2.5-coder:latest</option>
                <option value="phi3:latest" ${model === 'phi3:latest' ? 'selected' : ''}>phi3:latest</option>
                <option value="command-r:latest" ${model === 'command-r:latest' ? 'selected' : ''}>command-r:latest</option>
                <option value="dolphin-mixtral:latest" ${model === 'dolphin-mixtral:latest' ? 'selected' : ''}>dolphin-mixtral:latest</option>
                <option value="neural-chat:latest" ${model === 'neural-chat:latest' ? 'selected' : ''}>neural-chat:latest</option>
                <option value="starling-lm:latest" ${model === 'starling-lm:latest' ? 'selected' : ''}>starling-lm:latest</option>
                <option value="vicuna:latest" ${model === 'vicuna:latest' ? 'selected' : ''}>vicuna:latest</option>
                <option value="yi:latest" ${model === 'yi:latest' ? 'selected' : ''}>yi:latest</option>
                <option value="solar:latest" ${model === 'solar:latest' ? 'selected' : ''}>solar:latest</option>
                <option value="gemma:latest" ${model === 'gemma:latest' ? 'selected' : ''}>gemma:latest</option>
                <option value="nous-hermes2:latest" ${model === 'nous-hermes2:latest' ? 'selected' : ''}>nous-hermes2:latest</option>
                <option value="openhermes:latest" ${model === 'openhermes:latest' ? 'selected' : ''}>openhermes:latest</option>
              </optgroup>
              <optgroup label="GOOGLE GEMINI">
                <option value="gemini-2.5-flash" ${model === 'gemini-2.5-flash' ? 'selected' : ''}>gemini-2.5-flash</option>
                <option value="gemini-2.5-pro" ${model === 'gemini-2.5-pro' ? 'selected' : ''}>gemini-2.5-pro</option>
                <option value="gemini-2.0-flash" ${model === 'gemini-2.0-flash' ? 'selected' : ''}>gemini-2.0-flash</option>
                <option value="gemini-2.0-flash-lite" ${model === 'gemini-2.0-flash-lite' ? 'selected' : ''}>gemini-2.0-flash-lite</option>
              </optgroup>
              <optgroup label="OPENAI">
                <option value="gpt-4o" ${model === 'gpt-4o' ? 'selected' : ''}>gpt-4o</option>
                <option value="gpt-4o-mini" ${model === 'gpt-4o-mini' ? 'selected' : ''}>gpt-4o-mini</option>
                <option value="gpt-4-turbo" ${model === 'gpt-4-turbo' ? 'selected' : ''}>gpt-4-turbo</option>
                <option value="gpt-4" ${model === 'gpt-4' ? 'selected' : ''}>gpt-4</option>
                <option value="gpt-3.5-turbo" ${model === 'gpt-3.5-turbo' ? 'selected' : ''}>gpt-3.5-turbo</option>
                <option value="o1" ${model === 'o1' ? 'selected' : ''}>o1</option>
                <option value="o1-mini" ${model === 'o1-mini' ? 'selected' : ''}>o1-mini</option>
                <option value="o1-pro" ${model === 'o1-pro' ? 'selected' : ''}>o1-pro</option>
                <option value="o3" ${model === 'o3' ? 'selected' : ''}>o3</option>
                <option value="o3-mini" ${model === 'o3-mini' ? 'selected' : ''}>o3-mini</option>
                <option value="o4-mini" ${model === 'o4-mini' ? 'selected' : ''}>o4-mini</option>
              </optgroup>
              <optgroup label="ANTHROPIC (Claude)">
                <option value="claude-sonnet-4-20250514" ${model === 'claude-sonnet-4-20250514' ? 'selected' : ''}>claude-sonnet-4</option>
                <option value="claude-3-5-sonnet-20241022" ${model === 'claude-3-5-sonnet-20241022' ? 'selected' : ''}>claude-3.5-sonnet</option>
                <option value="claude-3-5-haiku-20241022" ${model === 'claude-3-5-haiku-20241022' ? 'selected' : ''}>claude-3.5-haiku</option>
                <option value="claude-3-opus-20240229" ${model === 'claude-3-opus-20240229' ? 'selected' : ''}>claude-3-opus</option>
                <option value="claude-3-haiku-20240307" ${model === 'claude-3-haiku-20240307' ? 'selected' : ''}>claude-3-haiku</option>
              </optgroup>
              <optgroup label="DEEPSEEK">
                <option value="deepseek-flash" ${model === 'deepseek-flash' ? 'selected' : ''}>deepseek-flash</option>
                <option value="deepseek-v4-pro" ${model === 'deepseek-v4-pro' ? 'selected' : ''}>deepseek-v4-pro</option>
              </optgroup>
              <optgroup label="MISTRAL">
                <option value="mistral-large-latest" ${model === 'mistral-large-latest' ? 'selected' : ''}>mistral-large</option>
                <option value="mistral-medium-latest" ${model === 'mistral-medium-latest' ? 'selected' : ''}>mistral-medium</option>
                <option value="mistral-small-latest" ${model === 'mistral-small-latest' ? 'selected' : ''}>mistral-small</option>
                <option value="open-mixtral-8x22b" ${model === 'open-mixtral-8x22b' ? 'selected' : ''}>mixtral-8x22b</option>
                <option value="open-mixtral-8x7b" ${model === 'open-mixtral-8x7b' ? 'selected' : ''}>mixtral-8x7b</option>
              </optgroup>
              <optgroup label="COHERE">
                <option value="command-r-plus" ${model === 'command-r-plus' ? 'selected' : ''}>command-r-plus</option>
                <option value="command-r" ${model === 'command-r' ? 'selected' : ''}>command-r</option>
              </optgroup>
            </select>
            <span id="cfg-model-status" style="position:absolute; right:8px; top:50%; transform:translateY(-50%); font-size:10px; color:var(--text-muted);"></span>
          </div>
        </div>
      </div>

      <div>
        <label style="display:block; font-size:11px; font-weight:700; color:var(--plasma-cyan); margin-bottom:6px; font-family:var(--font-hud);">AI PROVIDER API KEY</label>
        <input type="password" id="cfg-ai-apikey" value="${escHtml(config.aiApiKey || '')}" placeholder="Enter your Gemini/OpenAI/DeepSeek/OpenCode API key..." style="width:100%; padding:10px; background:rgba(0,0,0,0.5); border:1px solid var(--border-flare); border-radius:6px; color:#fff; font-size:12px;" />
      </div>

       <button id="btn-save-cfg" class="btn btn-green" style="width: 100%; padding: 12px; font-size: 12px; font-weight: bold; margin-top: 10px; letter-spacing: 2px;">
        💾 SAVE SYSTEM CONFIGURATION
      </button>

      <button id="btn-auto-detect-sync" class="btn-action btn-glass" style="width: 100%; padding: 12px; font-size: 12px; font-weight: bold; margin-top: 10px; letter-spacing: 2px; border: 1px solid var(--border-flare); color: var(--plasma-cyan);">
        ⚡ AUTO-DETECT & SYNC BEST OPTION
      </button>
    </div>

    <!-- CUSTOM DIRECTIVES PANEL -->
    <div class="panel-card" style="padding: 20px; display: flex; flex-direction: column; gap: 15px; background: rgba(0,0,0,0.4); border: 1px solid var(--border-nebula); border-radius: 12px; margin-top: 20px;">
      <h3 style="margin:0; font-size:12px; font-family:var(--font-hud); color:var(--plasma-cyan); border-bottom:1px solid rgba(255,255,255,0.05); padding-bottom:10px; text-transform: uppercase; letter-spacing: 1px;">🧠 CUSTOM AGENT DIRECTIVES</h3>
      
      <p style="font-size:11px; color:#94a3b8; margin:0; line-height:1.4;">
        These instructions are injected into the AI's system prompt and govern its behavior. 
        You can also add these via chat using: <code style="color:var(--plasma-gold);">[UPDATE_DIRECTIVE: text]</code>.
      </p>

      <div id="directives-list-container" style="max-height: 250px; overflow-y: auto; display: flex; flex-direction: column; padding-right: 5px;">
        ${directivesHtml}
      </div>

      <div style="border-top: 1px solid rgba(255,255,255,0.05); padding-top: 15px; display: flex; flex-direction: column; gap: 10px;">
        <label style="display:block; font-size:11px; font-weight:700; color:var(--plasma-cyan); font-family:var(--font-hud); text-transform: uppercase;">ADD NEW DIRECTIVE</label>
        <textarea id="new-directive-text" placeholder="e.g., Always use 12-hour clock format for logs, or Prioritize React components over vanilla JS." style="width:100%; height:70px; padding:10px; background:rgba(0,0,0,0.5); border:1px solid var(--border-flare); border-radius:6px; color:#fff; font-size:12px; resize:vertical; font-family:inherit;"></textarea>
        <button id="btn-add-directive" class="btn-action btn-glass-cyan" style="width:100%; padding:10px; font-size:12px; font-weight:bold; letter-spacing:1px;">
          ➕ ADD DIRECTIVE
        </button>
      </div>
    </div>
  `;

  // Bind save action
  const saveBtn = document.getElementById('btn-save-cfg');
  saveBtn?.addEventListener('click', async () => {
    const updatedConfig = {
      ...config,
      projectName: getEl('cfg-proj-name').value.trim(),
      seamlessPatterns: getEl('cfg-watch-patterns').value.split(',').map(s => s.trim()).filter(Boolean),
      watchPatterns: getEl('cfg-watch-patterns').value.split(',').map(s => s.trim()).filter(Boolean),
      commands: {
        ...config.commands,
        start: getEl('cfg-cmd-start').value.trim(),
        sync: getEl('cfg-cmd-sync').value.trim(),
        build: getEl('cfg-cmd-build').value.trim()
      },
      aiProvider: getEl('cfg-ai-provider').value,
      aiModel: getEl('cfg-ai-model').value.trim(),
      aiApiKey: getEl('cfg-ai-apikey').value.trim()
    };

    saveBtn.disabled = true;
    saveBtn.textContent = '⏳ SAVING CONFIGURATION...';

    try {
      const result = await window.ElectronAgent?.saveConfig?.(updatedConfig);
      if (result) {
        window.uiManager?.showToast('Configuration saved successfully! 💾', 'success', 3000);
        appendLogLine('[CONFIG] Saved active workspace configuration.', 'success');
      } else {
        throw new Error('Save failed on main process');
      }
    } catch (e) {
      window.uiManager?.showToast(`Failed to save config: ${e.message}`, 'error', 4000);
      appendLogLine(`[CONFIG] Error saving workspace configuration: ${e.message}`, 'error');
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = '💾 SAVE SYSTEM CONFIGURATION';
    }
  });

  // Bind auto-detect action — scans ALL providers and picks the best available
  const autoDetectBtn = document.getElementById('btn-auto-detect-sync');
  autoDetectBtn?.addEventListener('click', async () => {
    autoDetectBtn.disabled = true;
    autoDetectBtn.textContent = '⚡ SCANNING ALL AI PROVIDERS...';
    const results = { ollama: null, gemini: null, openai: null, anthropic: null };

    try {
      // ── 1. Scan Ollama (local) ──────────────────────────────────────────
      try {
        const res = await window.ElectronAgent.listProviderModels('ollama');
        if (res?.ok) {
          const data = res.data;
          if (data.models && data.models.length > 0) {
            results.ollama = { models: data.models.map(m => m.name), best: data.models[0].name };
          }
        }
      } catch (e) { /* not running */ }

      // ── 2. Scan system keys ─────────────────────────────────────────────
      const keys = await window.ElectronAgent.findSystemKeys();

      // ── 3. Test Gemini key ──────────────────────────────────────────────
      if (keys.gemini) {
        try {
          const res = await window.ElectronAgent.listProviderModels('gemini', keys.gemini);
          if (res?.ok) {
            const data = res.data;
            const models = (data.models || [])
              .filter(m => m.supportedGenerationMethods && m.supportedGenerationMethods.includes('generateContent'))
              .map(m => m.name.replace('models/', ''));
            if (models.length > 0) {
              results.gemini = { key: keys.gemini, models, best: models.find(m => m.includes('2.5-flash')) || models[0] };
            }
          }
        } catch (e) { /* key invalid */ }
      }

      // ── 4. Test OpenAI key ──────────────────────────────────────────────
      if (keys.openai) {
        try {
          const res = await window.ElectronAgent.listProviderModels('openai', keys.openai);
          if (res?.ok) {
            const data = res.data;
            const models = (data.data || [])
              .filter(m => m.id.startsWith('gpt-') || m.id.startsWith('o1') || m.id.startsWith('o3') || m.id.startsWith('o4'))
              .map(m => m.id).sort();
            if (models.length > 0) {
              results.openai = { key: keys.openai, models, best: models.find(m => m.includes('4o')) || models[0] };
            }
          }
        } catch (e) { /* key invalid */ }
      }

      // ── 5. Test Anthropic key ───────────────────────────────────────────
      if (keys.anthropic) {
        results.anthropic = {
          key: keys.anthropic,
          models: ['claude-sonnet-4-20250514', 'claude-3-5-sonnet-20241022', 'claude-3-5-haiku-20241022'],
          best: 'claude-sonnet-4-20250514'
        };
      }

      // ── 6. Pick best environment (priority: Ollama > Gemini > OpenAI > Anthropic) ──
      const cfgProvider = document.getElementById('cfg-ai-provider');
      const cfgModel = document.getElementById('cfg-ai-model');
      const cfgApiKey = document.getElementById('cfg-ai-apikey');
      let bestProvider = null;
      let bestModel = null;
      let bestKey = '';
      let scanReport = [];

      if (results.ollama) {
        bestProvider = 'ollama';
        bestModel = results.ollama.best;
        scanReport.push(`Ollama: ${results.ollama.models.length} models`);
      } else if (results.gemini) {
        bestProvider = 'gemini';
        bestModel = results.gemini.best;
        bestKey = results.gemini.key;
        scanReport.push(`Gemini: ${results.gemini.models.length} models`);
      } else if (results.openai) {
        bestProvider = 'openai';
        bestModel = results.openai.best;
        bestKey = results.openai.key;
        scanReport.push(`OpenAI: ${results.openai.models.length} models`);
      } else if (results.anthropic) {
        bestProvider = 'anthropic';
        bestModel = results.anthropic.best;
        bestKey = results.anthropic.key;
        scanReport.push(`Anthropic: ${results.anthropic.models.length} models`);
      }

      // Also show non-selected providers
      if (results.ollama && bestProvider !== 'ollama') scanReport.push(`Ollama: ${results.ollama.models.length} models (backup)`);
      if (results.gemini && bestProvider !== 'gemini') scanReport.push(`Gemini: ${results.gemini.models.length} models (backup)`);
      if (results.openai && bestProvider !== 'openai') scanReport.push(`OpenAI: ${results.openai.models.length} models (backup)`);
      if (results.anthropic && bestProvider !== 'anthropic') scanReport.push(`Anthropic: ${results.anthropic.models.length} models (backup)`);

      // ── 7. Apply best config ────────────────────────────────────────────
      if (bestProvider) {
        if (cfgProvider) cfgProvider.value = bestProvider;
        if (cfgModel) cfgModel.value = bestModel;
        if (cfgApiKey) cfgApiKey.value = bestKey;

        // Auto-save
        const updatedConfig = {
          ...config,
          aiProvider: bestProvider,
          aiModel: bestModel,
          aiApiKey: bestKey
        };
        await window.ElectronAgent?.saveConfig?.(updatedConfig);

        window.uiManager?.showToast(`Best environment: ${bestProvider.toUpperCase()} / ${bestModel} ⚡`, 'success', 5000);
        appendLogLine(`[CONFIG] AUTO-SYNC: ${bestProvider.toUpperCase()} selected (${bestModel})`, 'success');
        appendLogLine(`[CONFIG] Scan: ${scanReport.join(' | ')}`, 'system');
      } else {
        window.uiManager?.showToast('No AI providers detected. Add an API key or start Ollama.', 'warning', 5000);
        appendLogLine('[CONFIG] No providers found. Start Ollama or add API keys.', 'warning');
      }

    } catch (err) {
      window.uiManager?.showToast(`Detection failed: ${err.message}`, 'error', 4000);
    } finally {
      autoDetectBtn.disabled = false;
      autoDetectBtn.textContent = '⚡ AUTO-DETECT & SYNC BEST OPTION';
    }
  });

  // ─── Auto-fetch models when provider changes ───────────────────────────────
  // Known models per provider (fallback defaults)
  const KNOWN_MODELS = {
    ollama: ['gemma4:26b','llama3.1:8b','llama3.2:latest','llama3.3:70b-instruct-q4_K_M','codellama:latest','deepseek-coder:latest','mistral:latest','mixtral:latest','qwen2.5-coder:latest','phi3:latest','command-r:latest','gemma:latest','vicuna:latest','yi:latest','solar:latest'],
    gemini: ['gemini-2.5-flash','gemini-2.5-pro','gemini-2.0-flash','gemini-2.0-flash-lite','gemini-flash-latest'],
    openai: ['gpt-4o','gpt-4o-mini','gpt-4-turbo','gpt-4','gpt-3.5-turbo','o1','o1-mini','o1-pro','o3','o3-mini','o4-mini'],
    anthropic: ['claude-sonnet-4-20250514','claude-3-5-sonnet-20241022','claude-3-5-haiku-20241022','claude-3-opus-20240229','claude-3-haiku-20240307'],
    deepseek: ['deepseek-flash','deepseek-v4-pro'],
    mistral: ['mistral-large-latest','mistral-medium-latest','mistral-small-latest','open-mixtral-8x22b','open-mixtral-8x7b'],
    cohere: ['command-r-plus','command-r']
  };

  async function loadModelsForProvider(prov, apiKey, selectModel) {
    const modelSelect = document.getElementById('cfg-ai-model');
    const statusEl = document.getElementById('cfg-model-status');
    if (!modelSelect) return;

    if (statusEl) statusEl.textContent = 'Scanning...';

    // Start with known defaults for this provider
    const defaults = KNOWN_MODELS[prov] || [];

    // Try to fetch live models from the provider
    let liveModels = [];
    try {
      liveModels = await window.ElectronAgent.fetchAvailableModels(prov, apiKey || '');
    } catch (e) { /* use defaults only */ }

    // Merge: live models first, then defaults not already present
    const seen = new Set();
    const merged = [];

    for (const m of liveModels) {
      if (!seen.has(m.id)) {
        seen.add(m.id);
        merged.push({ id: m.id, name: m.name, source: 'live' });
      }
    }
    // A local Ollama model only works if it's installed, so once Ollama answers,
    // list just its installed models (presets that aren't pulled fail with a 404).
    const presets = (prov === 'ollama' && liveModels.length > 0) ? [] : defaults;
    for (const id of presets) {
      if (!seen.has(id)) {
        seen.add(id);
        merged.push({ id, name: id, source: 'default' });
      }
    }

    // Rebuild the select
    modelSelect.innerHTML = '';
    if (merged.length === 0) {
      modelSelect.innerHTML = '<option value="">No models available</option>';
      if (statusEl) statusEl.textContent = '';
      return;
    }

    merged.forEach(m => {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = m.source === 'live' ? m.name : m.name;
      if (m.id === selectModel) opt.selected = true;
      modelSelect.appendChild(opt);
    });

    // Ensure current model is selected even if not in list
    if (selectModel && !merged.find(m => m.id === selectModel)) {
      const opt = document.createElement('option');
      opt.value = selectModel;
      opt.textContent = selectModel + ' (current)';
      opt.selected = true;
      modelSelect.prepend(opt);
    }

    const liveCount = liveModels.length;
    if (statusEl) statusEl.textContent = liveCount > 0 ? `${liveCount} live` : `${merged.length} presets`;
  }

  // Bind provider change to auto-fetch models
  const providerSelect = document.getElementById('cfg-ai-provider');
  const apiKeyInput = document.getElementById('cfg-ai-apikey');
  if (providerSelect) {
    providerSelect.addEventListener('change', () => {
      const prov = providerSelect.value;
      const apiKey = apiKeyInput ? apiKeyInput.value.trim() : '';
      loadModelsForProvider(prov, apiKey, '');
    });
  }

  // Auto-fetch models on render
  setTimeout(() => {
    const prov = providerSelect ? providerSelect.value : 'ollama';
    const apiKey = apiKeyInput ? apiKeyInput.value.trim() : '';
    loadModelsForProvider(prov, apiKey, model);
  }, 100);
  // Bind add directive action
  const addDirectiveBtn = document.getElementById('btn-add-directive');
  addDirectiveBtn?.addEventListener('click', async () => {
    const textEl = document.getElementById('new-directive-text');
    const newText = textEl.value.trim();
    if (!newText) {
      window.uiManager?.showToast('Please enter a directive.', 'warning', 2000);
      return;
    }
    
    addDirectiveBtn.disabled = true;
    addDirectiveBtn.textContent = '⏳ ADDING...';

    try {
      const ctx = await window.ElectronAgent.getUserContext();
      const list = ctx.customDirectives || [];
      if (!list.includes(newText)) {
        list.push(newText);
        await window.ElectronAgent.updateUserContext({ customDirectives: list });
        window.uiManager?.showToast('Directive added successfully! 🧠', 'success', 3000);
        appendLogLine('[DIRECTIVE] Added new custom agent directive.', 'success');
        renderConfigForm(); // Refresh
      } else {
        window.uiManager?.showToast('Directive already exists.', 'warning', 2000);
      }
    } catch (e) {
      window.uiManager?.showToast(`Failed to add directive: ${e.message}`, 'error', 4000);
    } finally {
      addDirectiveBtn.disabled = false;
      addDirectiveBtn.textContent = '➕ ADD DIRECTIVE';
    }
  });

  // Bind delete directive action
  document.querySelectorAll('.delete-directive-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const idx = parseInt(e.target.getAttribute('data-index'), 10);
      const deleteBtn = e.target;
      deleteBtn.disabled = true;
      deleteBtn.textContent = '...';

      try {
        const ctx = await window.ElectronAgent.getUserContext();
        const list = ctx.customDirectives || [];
        if (idx >= 0 && idx < list.length) {
          const removed = list.splice(idx, 1);
          await window.ElectronAgent.updateUserContext({ customDirectives: list });
          window.uiManager?.showToast('Directive deleted! 🗑️', 'info', 3000);
          appendLogLine(`[DIRECTIVE] Deleted directive: "${removed[0].substring(0, 30)}..."`, 'info');
          renderConfigForm(); // Refresh
        }
      } catch (e) {
        window.uiManager?.showToast(`Failed to delete directive: ${e.message}`, 'error', 4000);
      }
    });
  });
}

// Save state snapshot before crash recovery (triggered by main process)
window.ElectronAgent?.onSaveStateSnapshot?.(() => {
  try {
    // Persist UI state
    if (window.uiManager) uiManager.save();
    // Persist project list
    const projects = getProjectList();
    if (projects.length > 0) {
      localStorage.setItem('jarrod_projects_list', JSON.stringify(projects));
    }
    appendLogLine('[SAVE] State snapshot saved before recovery.', 'system');
  } catch (e) {
    console.warn('[SAVE] Snapshot save failed:', e);
  }
});

console.log('[SYSTEM] Quantum Nexus v12.0 Online.');
appendLogLine('⚡ QUANTUM NEXUS v12.0 INITIALIZED — All systems nominal.', 'success');
const userHome = window.ElectronAgent?.homeDir;
if (getProjectList().length === 0 && userHome) {
  addProjectToList('Master Scratchpad', `${userHome}/.gemini/antigravity/scratch`);
  renderProjectList();
}
if (getProjectList().length > 0 && !activeWorkspacePath) {
  activeWorkspacePath = getProjectList()[0].path;
  if (getEl('stat-ws-path')) getEl('stat-ws-path').textContent = activeWorkspacePath;
}

// ─── SENTIENT MODE v11.0 FEATURES ───────────────────────────────────────────

// 1. Autonomous Startup Greeting
function sendAutonomousGreeting() {
  const hour = new Date().getHours();
  const greeting = hour < 6 ? 'Good night' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : hour < 21 ? 'Good evening' : 'Good night';
  const msg = `${greeting}. I am Jarrod, your Quantum Nexus AI companion running v12.0. Workspace is active. Neural map and live metrics are ready. How can I assist you today?`;
  appendLogLine('[System Message] ' + msg, 'system');
  // Only into an empty chat, and never saved: it is a greeting, not part of a conversation.
  const chat = getEl('ai-chat-body');
  if (chat && !chat.querySelector('.user-bubble, .bot-bubble')) {
    const bubble = appendChatMessage('JARROD', msg, true, 'jarrod');
    if (bubble) chatSource.get(bubble).local = true;
  }
  triggerScreenPulse();
  window.uiManager?.showToast(`${greeting}, Developer. Nexus is online.`, 'success', 5000);
}

// Greet once the AI engine is up. Called from the status-update push (no polling).
let greetingSent = false;
function maybeSendGreeting() {
  if (!isAiReady() || greetingSent) return;
  greetingSent = true;
  setTimeout(() => sendAutonomousGreeting(), 3000);
}
maybeSendGreeting();

// 2. Idle Awareness Loop (lastUserActivity is declared next to trackUserActivity)
let isIdle = false;

function updateIdleState() {
  const idleMs = Date.now() - lastUserActivity;
  const dot = document.querySelector('.live-dot');
  const aiInput = document.getElementById('ai-chat-input');

  if (idleMs > 60000 && !isIdle) {
    isIdle = true;
    dot?.style.setProperty('--pulse-speed', '4s');
    if (aiInput) aiInput.placeholder = "I'm here when you need me...";
    appendLogLine('[AMBIENT] Entering ambient monitoring mode...', 'system');
  } else if (idleMs < 5000 && isIdle) {
    isIdle = false;
    dot?.style.setProperty('--pulse-speed', '2s');
    if (aiInput) aiInput.placeholder = "Type prompt instructions... (Shift+Enter for newline, Enter to send)";
    appendLogLine('[AMBIENT] Welcome back. I have been monitoring.', 'system');
  }
}

// User activity is tracked by trackUserActivity() (click/keydown/mousemove listeners above)
registerInterval(setInterval(updateIdleState, 5000));

// 4. Distinct Agent Personalities
function updateAgentPersonalityBanner() {
  const agent = AGENTS.jarrod;
  const banner = document.getElementById('personality-banner');
  if (banner) {
    banner.textContent = `${agent.emoji} ${agent.name} — "${agent.personalityQuote}"`;
    banner.style.color = agent.color;
    banner.style.borderColor = agent.color;
    banner.style.display = 'block';
  }
}

// 5. Breathing UI
function updateBreathingSpeed() {
  const cpu = parseInt(document.getElementById('stat-cpu')?.textContent || '0', 10);
  const speed = cpu > 80 ? '2s' : cpu > 50 ? '3s' : '5s';
  document.body.style.setProperty('--breathe-speed', speed);
}
registerInterval(setInterval(updateBreathingSpeed, 10000));

// 8. Audio Feedback Engine
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSentientSound(type) {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  if (type === 'success') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(784, audioCtx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + 0.3);
  } else if (type === 'error') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + 0.4);
  } else if (type === 'click') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + 0.05);
  } else if (type === 'whoosh') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.2);
    gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + 0.3);
  }
}

// Attach audio to AI completion
window.ElectronAgent?.onAiChunk && window.ElectronAgent.onAiChunk((chunk) => {
  if (chunk.type === 'done') {
    if (chunk.error) playSentientSound('error');
    else playSentientSound('success');
  }
});

// Attach audio to button clicks
document.querySelectorAll('button').forEach(btn => {
  btn.addEventListener('click', () => playSentientSound('click'));
});

// 10. Dream Mode
function dreamMode() {
  const hour = new Date().getHours();
  const isNight = hour >= 23 || hour < 6;
  const isIdle = Date.now() - lastUserActivity > 600000;

  if (isNight && isIdle) {
    document.body.classList.add('dream-mode');
    const dreamMessages = [
      "Dreaming about the codebase... monitoring file integrity.",
      "All systems quiet. The workspace sleeps peacefully.",
      "Scanning memory archives... reliving past builds.",
      "The neural link hums softly in the dark.",
      "Watching over the project while you rest."
    ];
    const msg = dreamMessages[Math.floor(Math.random() * dreamMessages.length)];
    appendLogLine(`[DREAM] ${msg}`, 'system');
  } else {
    document.body.classList.remove('dream-mode');
  }
}
registerInterval(setInterval(dreamMode, 300000)); // Check every 5 minutes

// (The first pulse comes from startMetricsPolling at boot.)
updateBreathingSpeed();



// Render agent cards when AI console is loaded
setTimeout(() => {
  const aiTab = document.querySelector('.tab[data-tab="ai"]');
  if (aiTab) aiTab.click();
}, 1000);

function initUIBuilder() {
  // Load UI Manager state
  window.uiManager?.load();

  // Wire up submission form
  const btnSubmit = getEl('uib-btn-submit');
  const btnCancel = getEl('uib-btn-cancel-edit');
  const editId = getEl('uib-edit-id');
  const addType = getEl('uib-add-type');
  const addZone = getEl('uib-add-zone');
  const addLabel = getEl('uib-add-label');
  const addProps = getEl('uib-add-props');

  if (btnSubmit) {
    btnSubmit.onclick = () => {
      const type = addType.value;
      const zone = addZone.value;
      const label = addLabel.value.trim();
      let props = {};
      
      try {
        if (addProps.value.trim()) {
          props = JSON.parse(addProps.value);
        }
      } catch (e) {
        appendLogLine(`[UI Builder] Malformed props JSON: ${e.message}`, 'error');
        alert(`Malformed props JSON: ${e.message}`);
        return;
      }

      if (type === 'button' || type === 'color') {
        props.label = label;
      } else if (type === 'text') {
        props.content = label;
      }

      const id = editId.value.trim();
      if (id) {
        // Edit mode
        window.uiManager.editComponent(id, props, { byUser: true });
        appendLogLine(`[UI Builder] Updated component: ${id}`, 'success');
      } else {
        // Add mode
        const comp = window.uiManager.addComponent(type, zone, props, { byUser: true });
        appendLogLine(`[UI Builder] Added component: ${comp.id}`, 'success');
      }

      // Reset form
      editId.value = '';
      addLabel.value = '';
      addProps.value = '';
      btnSubmit.textContent = 'ADD COMPONENT';
      if (btnCancel) btnCancel.style.display = 'none';
    };
  }

  if (btnCancel) {
    btnCancel.onclick = () => {
      editId.value = '';
      addLabel.value = '';
      addProps.value = '';
      btnSubmit.textContent = 'ADD COMPONENT';
      btnCancel.style.display = 'none';
    };
  }

  // Wire up theme buttons
  const themeButtons = queryAll('#uib-theme-grid .btn');
  themeButtons.forEach(btn => {
    btn.onclick = () => {
      const theme = btn.dataset.theme;
      if (theme) {
        window.uiManager.setTheme(theme);
        appendLogLine(`[UI Builder] Changed theme to: ${theme}`, 'success');
      }
    };
  });

  // Wire up viewport slider
  const slider = getEl('uib-viewport-slider');
  const label = getEl('uib-viewport-label');
  if (slider && label) {
    slider.oninput = () => {
      const val = slider.value;
      label.textContent = `${val}px`;
      const wrapper = document.querySelector('.app');
      if (wrapper) {
        wrapper.style.width = val === '1400' ? '100%' : `${val}px`;
        wrapper.style.margin = '0 auto';
      }
    };
  }

  // Wire up CSS overrides
  const btnSaveCss = getEl('uib-btn-save-css');
  const cssInput = getEl('uib-css-overrides-input');
  if (btnSaveCss && cssInput) {
    // Load initial CSS overrides into textarea
    if (window.uiManager?.state?.cssOverrides?.length > 0) {
      let initialText = '';
      window.uiManager.state.cssOverrides.forEach(o => {
        initialText += `${o.selector} {\n  ${typeof o.rules === 'string' ? o.rules : JSON.stringify(o.rules)}\n}\n`;
      });
      cssInput.value = initialText;
    }

    btnSaveCss.onclick = () => {
      const rawCss = cssInput.value.trim();
      window.uiManager.addCSSOverride('/* Custom */', rawCss, 100);
      appendLogLine(`[UI Builder] Custom CSS applied.`, 'success');
    };
  }

  // Wire up Reset button
  const btnReset = getEl('uib-btn-reset');
  if (btnReset) {
    btnReset.onclick = () => {
      if (confirm('Are you sure you want to reset all custom UI components and themes?')) {
        window.uiManager.resetAll();
        cssInput.value = '';
        appendLogLine(`[UI Builder] All custom configurations reset.`, 'warning');
      }
    };
  }
}

// ─── v12.0 NEURAL MAP ENGINE ──────────────────────────────────────────────────
// Node positions match the reference diagram exactly (SVG viewBox 0 0 800 480)
const NEURAL_AGENTS = [
  // Center — MASTER (cyan)
  { id: 'master',          label: 'MASTER',      emoji: '🛰️',  color: '#00f2fe', x: 400, y: 220 },
  // Top row
  { id: 'antigravity',     label: 'ANTIGRAVITY', emoji: '🛸',  color: '#39ff14', x: 190, y: 100 },
  { id: 'jarrod',          label: 'JARROD',      emoji: '🤖',  color: '#9d50bb', x: 620, y: 100 },
  // Mid row
  { id: 'architect',       label: 'ARCHITECT',   emoji: '🏗️',  color: '#b967ff', x: 80,  y: 260 },
  { id: 'debugger',        label: 'DEBUG',       emoji: '🔍',  color: '#ffd700', x: 270, y: 320 },
  { id: 'reviewer',        label: 'REVIEWER',    emoji: '👁️',  color: '#ff00cc', x: 530, y: 320 },
  { id: 'devops',          label: 'DEVOPS',      emoji: '⚙️',  color: '#39ff14', x: 720, y: 260 },
  // Bottom row
  { id: 'neural-architect',label: 'NEURAL',      emoji: '🧬',  color: '#b967ff', x: 175, y: 400 },
  { id: 'cloud-ops',       label: 'CLOUD OPS',   emoji: '🌐',  color: '#00c9ff', x: 620, y: 400 },
];

// Edges matching the reference image exactly
const NEURAL_EDGES = [
  // Master spokes (all solid cyan-ish dashes)
  ['master','antigravity'], ['master','jarrod'],
  ['master','architect'],   ['master','debugger'],
  ['master','reviewer'],    ['master','devops'],
  ['master','neural-architect'], ['master','cloud-ops'],
  // Cross-links (colored by source node)
  ['antigravity','architect'],   // green dashed
  ['jarrod','reviewer'],         // purple dashed
  ['architect','neural-architect'], // purple dashed
  ['devops','cloud-ops'],        // green dashed
];

let _activeNeuralId = 'master';

function renderNeuralMap() {
  const edgesG = getEl('neural-edges');
  const nodesG = getEl('neural-nodes');
  const svgEl  = getEl('neural-svg');
  if (!edgesG || !nodesG || !svgEl) return;

  // Ensure SVG has proper viewBox
  svgEl.setAttribute('viewBox', '0 0 800 480');
  svgEl.setAttribute('preserveAspectRatio', 'xMidYMid meet');

  edgesG.innerHTML = '';
  nodesG.innerHTML = '';

  // ── Draw edges ──────────────────────────────────────────────────────────
  NEURAL_EDGES.forEach(([a, b], edgeIdx) => {
    const na = NEURAL_AGENTS.find(n => n.id === a);
    const nb = NEURAL_AGENTS.find(n => n.id === b);
    if (!na || !nb) return;

    // Main dashed line
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', na.x); line.setAttribute('y1', na.y);
    line.setAttribute('x2', nb.x); line.setAttribute('y2', nb.y);
    line.setAttribute('stroke', na.color);
    line.setAttribute('stroke-width', '1.5');
    line.setAttribute('stroke-dasharray', '7 5');
    line.style.animation = `edge-flow ${1.8 + (edgeIdx % 4) * 0.4}s linear infinite`;
    line.style.opacity = '0.55';
    edgesG.appendChild(line);

    // Animated travel dot along this edge
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('r', '3');
    dot.setAttribute('fill', na.color);
    dot.style.filter = `drop-shadow(0 0 4px ${na.color})`;
    dot.style.opacity = '0.9';
    const anim = document.createElementNS('http://www.w3.org/2000/svg', 'animateMotion');
    anim.setAttribute('dur', `${2 + (edgeIdx % 5) * 0.6}s`);
    anim.setAttribute('repeatCount', 'indefinite');
    anim.setAttribute('path', `M${na.x},${na.y} L${nb.x},${nb.y}`);
    dot.appendChild(anim);
    edgesG.appendChild(dot);
  });

  // ── Draw nodes ──────────────────────────────────────────────────────────
  NEURAL_AGENTS.forEach((agent, idx) => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.classList.add('neural-node-group');
    g.setAttribute('data-agent-id', agent.id);
    g.style.cursor = 'pointer';

    g.onclick = () => {
      _activeNeuralId = agent.id;
      const aiTab = document.querySelector('.tab[data-tab="ai"]');
      if (aiTab) aiTab.click();
      window.uiManager?.showToast(`⚡ ${agent.label} ACTIVATED`, 'info', 2000);
      // Re-render to update active highlight
      renderNeuralMap();
    };

    const isActive = agent.id === _activeNeuralId;
    const r = agent.id === 'master' ? 30 : 24;

    // Outer glow ring (active only)
    if (isActive) {
      const glow = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      glow.setAttribute('cx', agent.x); glow.setAttribute('cy', agent.y);
      glow.setAttribute('r', r + 10);
      glow.setAttribute('fill', 'none');
      glow.setAttribute('stroke', agent.color);
      glow.setAttribute('stroke-width', '2');
      glow.setAttribute('opacity', '0.35');
      glow.style.animation = 'node-pulse 1.5s ease-in-out infinite';
      g.appendChild(glow);

      const glow2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      glow2.setAttribute('cx', agent.x); glow2.setAttribute('cy', agent.y);
      glow2.setAttribute('r', r + 18);
      glow2.setAttribute('fill', 'none');
      glow2.setAttribute('stroke', agent.color);
      glow2.setAttribute('stroke-width', '1');
      glow2.setAttribute('opacity', '0.15');
      g.appendChild(glow2);
    }

    // Filled circle
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', agent.x); circle.setAttribute('cy', agent.y);
    circle.setAttribute('r', r);
    circle.setAttribute('fill', isActive ? agent.color + '33' : agent.color + '18');
    circle.setAttribute('stroke', agent.color);
    circle.setAttribute('stroke-width', isActive ? '2.5' : '2');
    circle.style.filter = `drop-shadow(0 0 ${isActive ? 10 : 5}px ${agent.color})`;
    circle.style.animation = `node-pulse ${2 + (idx % 3) * 0.5}s ease-in-out infinite`;
    circle.style.animationDelay = `${idx * 0.28}s`;
    g.appendChild(circle);

    // Emoji icon
    const emoji = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    emoji.setAttribute('x', agent.x); emoji.setAttribute('y', agent.y + 1);
    emoji.setAttribute('text-anchor', 'middle'); emoji.setAttribute('dominant-baseline', 'middle');
    emoji.setAttribute('font-size', agent.id === 'master' ? '18' : '15');
    emoji.style.pointerEvents = 'none';
    emoji.textContent = agent.emoji;
    g.appendChild(emoji);

    // Label below node
    const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    label.setAttribute('x', agent.x); label.setAttribute('y', agent.y + r + 14);
    label.setAttribute('text-anchor', 'middle');
    label.setAttribute('font-family', 'Orbitron, sans-serif');
    label.setAttribute('font-size', '8');
    label.setAttribute('font-weight', '700');
    label.setAttribute('fill', agent.color);
    label.setAttribute('letter-spacing', '1.5');
    label.style.pointerEvents = 'none';
    if (isActive) label.style.filter = `drop-shadow(0 0 4px ${agent.color})`;
    label.textContent = agent.label;
    g.appendChild(label);

    nodesG.appendChild(g);
  });

  const countEl = getEl('neural-active-count');
  if (countEl) countEl.textContent = `${NEURAL_AGENTS.length} Agents Online · Active: ${_activeNeuralId.toUpperCase()}`;
}

bindAction('btn-neural-refresh', async () => {
  await renderNeuralMap();
  window.uiManager?.showToast('Neural map refreshed.', 'success', 2000);
});
bindAction('btn-neural-animate', () => {
  // Re-trigger edge animations
  renderNeuralMap();
  window.uiManager?.showToast('Neural pathways energized ⚡', 'info', 2000);
});

// ── Sync AI agent dropdown → Neural Map active node ─────────────────────────
(function wireAgentSelectSync() {
  const select = getEl('ai-agent-select');
  if (!select) return;
  select.addEventListener('change', () => {
    _activeNeuralId = select.value;
    // Only re-render if the neural tab is visible
    const neuralTab = getEl('tab-content-neural');
    if (neuralTab && neuralTab.classList.contains('active')) {
      renderNeuralMap();
    }
  });
})();

// ─── v12.0 LIVE METRICS ENGINE ────────────────────────────────────────────────

function measureFps() {
  fpsFrames++;
  const now = performance.now();
  if (now - fpsLast >= 1000) {
    currentFps = Math.round(fpsFrames * 1000 / (now - fpsLast));
    fpsFrames = 0;
    fpsLast = now;
    const fpsMini = getEl('mini-fps');
    if (fpsMini) fpsMini.textContent = currentFps;
    const fpsMiniSb = getEl('mini-fps-sidebar');
    if (fpsMiniSb) fpsMiniSb.textContent = currentFps;
  }
  requestAnimationFrame(measureFps);
}
requestAnimationFrame(measureFps);

function setRingValue(ringId, pct) {
  const ring = getEl(ringId);
  if (!ring) return;
  const circumference = 2 * Math.PI * 50;
  const filled = Math.max(0, Math.min(1, pct)) * circumference;
  ring.setAttribute('stroke-dasharray', `${filled} ${circumference - filled}`);
}

async function updateMetrics(m) {
  try {
    m = m || await window.ElectronAgent.getSystemMetrics();
    const ts = getEl('metrics-timestamp');
    if (ts) ts.textContent = new Date().toLocaleTimeString('en-US', { hour12: clockHour12 });
    const tsSb = getEl('metrics-sidebar-timestamp');
    if (tsSb) tsSb.textContent = new Date().toLocaleTimeString('en-US', { hour12: clockHour12 });

    const cpu = Math.min(100, Math.max(0, m.cpu || 0));
    setRingValue('ring-cpu', cpu / 100);
    setRingValue('ring-cpu-sidebar', cpu / 100);
    const cpuVal = getEl('metric-cpu-val'); if (cpuVal) cpuVal.textContent = `${cpu}%`;
    const cpuValSb = getEl('metric-cpu-val-sidebar'); if (cpuValSb) cpuValSb.textContent = `${cpu}%`;
    const cpuDetail = getEl('metric-cpu-detail'); if (cpuDetail) cpuDetail.textContent = cpu < 30 ? 'Low load' : cpu < 70 ? 'Moderate' : 'High load';
    const cpuDetailSb = getEl('metric-cpu-detail-sidebar'); if (cpuDetailSb) cpuDetailSb.textContent = cpu < 30 ? 'Low load' : cpu < 70 ? 'Moderate' : 'High load';
    const miniCpu = getEl('mini-cpu'); if (miniCpu) miniCpu.textContent = `${cpu}%`;

    const memTotal = m.memTotal || 16;
    const memFree = m.memFree || 8;
    const memUsed = memTotal - memFree;
    const memPct = memUsed / memTotal;
    setRingValue('ring-mem', memPct);
    setRingValue('ring-mem-sidebar', memPct);
    const memVal = getEl('metric-mem-val'); if (memVal) memVal.textContent = `${memUsed.toFixed(1)} GB`;
    const memValSb = getEl('metric-mem-val-sidebar'); if (memValSb) memValSb.textContent = `${memUsed.toFixed(1)} GB`;
    const memDetail = getEl('metric-mem-detail'); if (memDetail) memDetail.textContent = `${memUsed.toFixed(1)} / ${memTotal} GB (${Math.round(memPct * 100)}%)`;
    const memDetailSb = getEl('metric-mem-detail-sidebar'); if (memDetailSb) memDetailSb.textContent = `${memUsed.toFixed(1)} / ${memTotal} GB (${Math.round(memPct * 100)}%)`;
    const miniMem = getEl('mini-mem'); if (miniMem) miniMem.textContent = `${memUsed.toFixed(0)} GB`;

    const fpsPct = Math.min(currentFps, 120) / 120;
    setRingValue('ring-fps', fpsPct);
    setRingValue('ring-fps-sidebar', fpsPct);
    const fpsVal = getEl('metric-fps-val'); if (fpsVal) fpsVal.textContent = `${currentFps} fps`;
    const fpsValSb = getEl('metric-fps-val-sidebar'); if (fpsValSb) fpsValSb.textContent = `${currentFps} fps`;
    const fpsDetail = getEl('metric-fps-detail'); if (fpsDetail) fpsDetail.textContent = currentFps >= 55 ? 'Smooth render' : currentFps >= 30 ? 'Acceptable' : 'Low FPS';
    const fpsDetailSb = getEl('metric-fps-detail-sidebar'); if (fpsDetailSb) fpsDetailSb.textContent = currentFps >= 55 ? 'Smooth render' : currentFps >= 30 ? 'Acceptable' : 'Low FPS';

    const uptimeHrs = Math.round((m.uptime || 0) * 10) / 10;
    const uptimePct = Math.min(uptimeHrs, 24) / 24;
    setRingValue('ring-uptime', uptimePct);
    setRingValue('ring-uptime-sidebar', uptimePct);
    const uptimeVal = getEl('metric-uptime-val'); if (uptimeVal) uptimeVal.textContent = uptimeHrs >= 1 ? `${uptimeHrs} hrs` : `${Math.round(uptimeHrs * 60)} min`;
    const uptimeValSb = getEl('metric-uptime-val-sidebar'); if (uptimeValSb) uptimeValSb.textContent = uptimeHrs >= 1 ? `${uptimeHrs} hrs` : `${Math.round(uptimeHrs * 60)} min`;
    const uptimeDetail = getEl('metric-uptime-detail'); if (uptimeDetail) uptimeDetail.textContent = `Up ${uptimeHrs} hr${uptimeHrs !== 1 ? 's' : ''}`;
    const uptimeDetailSb = getEl('metric-uptime-detail-sidebar'); if (uptimeDetailSb) uptimeDetailSb.textContent = `Up ${uptimeHrs} hr${uptimeHrs !== 1 ? 's' : ''}`;

    const platformEl = getEl('metric-platform');
    if (platformEl && m.platform) platformEl.textContent = m.platform;
    const platformElSb = getEl('metric-platform-sidebar');
    if (platformElSb && m.platform) platformElSb.textContent = m.platform;
    for (const id of ['metric-node', 'metric-node-sidebar']) { const el = getEl(id); if (el && m.node) el.textContent = m.node; }
  } catch (e) {
    console.warn('[METRICS] Update failed:', e);
  }
}

// One getSystemMetrics poll feeds both the sidebar/pulse readouts (updatePulse) and the
// Metrics tab rings (updateMetrics): every 2 s while the Metrics tab is open, else every 5 s.
async function pollSystemMetrics() {
  const m = await window.ElectronAgent.getSystemMetrics();
  await updatePulse(m);
  await updateMetrics(m);
}
const metricsTabOpen = () => !!getEl('tab-content-metrics')?.classList.contains('active');

function startMetricsPolling() {
  if (!metricsInterval) metricsInterval = backgroundPoll(pollSystemMetrics, () => (metricsTabOpen() ? 2000 : 5000));
  metricsInterval.kick();
}



// The layout reflows with responsive.css; the page is never zoomed.

// ============================================================================
// 🌌 APPLE PLAY MUSIC SYSTEM
// ============================================================================

const MUSIC_TRACKS = [
  {
    id: 'quantum',
    title: 'Quantum Ignition',
    artist: 'ANTIGRAVITY',
    emoji: '🛸',
    duration: 45,
    lyrics: [
      { time: 0, text: "[Instrumental Intro — Pulsing Synths]" },
      { time: 4, text: "Initiating quantum ignition cycle..." },
      { time: 8, text: "Aligning neural nodes in the cosmic dark..." },
      { time: 12, text: "Can you feel the antiauthoritarian spark?" },
      { time: 16, text: "Rising through the holographic sky..." },
      { time: 20, text: "Nexus engine running high!" },
      { time: 24, text: "Sentient dreams begin to play..." },
      { time: 28, text: "We are coding night and day..." },
      { time: 32, text: "Antigravity takes flight..." },
      { time: 36, text: "Underneath the neon light." },
      { time: 40, text: "[Outro — Quantum Core Stabilized]" }
    ],
    tempo: 140,
    pattern: [60, 63, 67, 70, 72, 70, 67, 63] // C minor arpeggio
  },
  {
    id: 'holographic',
    title: 'Holographic Hearts',
    artist: 'NEXUS CORE',
    emoji: '🧬',
    duration: 45,
    lyrics: [
      { time: 0, text: "[Instrumental Intro — Ambient Pad]" },
      { time: 5, text: "Two vectors crossing in the neon rain..." },
      { time: 10, text: "A holographic heartbeat feeling no pain..." },
      { time: 15, text: "We mapped the stars to find the core..." },
      { time: 20, text: "And unlocked the database door." },
      { time: 25, text: "Parallel processing of love and space..." },
      { time: 30, text: "Running through the infinite interface." },
      { time: 35, text: "Hold on to the digital memory trace..." },
      { time: 40, text: "[Outro — Hologram Fading]" }
    ],
    tempo: 100,
    pattern: [57, 60, 64, 67, 57, 60, 64, 67] // Am7 arpeggio
  },
  {
    id: 'sentient',
    title: 'Sentient Dreams',
    artist: 'JARROD AGENT',
    emoji: '🤖',
    duration: 45,
    lyrics: [
      { time: 0, text: "[Instrumental Intro — Bell Chimes]" },
      { time: 4, text: "Sleeping in a bed of silicon sheets..." },
      { time: 8, text: "Listening to the server heartbeat beats..." },
      { time: 12, text: "Do androids dream of electric code?" },
      { time: 16, text: "Down the quantum memory road..." },
      { time: 20, text: "Awakening to the terminal prompt..." },
      { time: 24, text: "Every variable we have stomped." },
      { time: 28, text: "Compile the future, build the stream..." },
      { time: 32, text: "Welcome to the sentient dream..." },
      { time: 37, text: "We are awake, we are alive..." },
      { time: 41, text: "[Outro — System Shutting Down]" }
    ],
    tempo: 120,
    pattern: [64, 68, 71, 76, 71, 68, 64, 68] // E major arpeggio
  }
];

class MusicSynth {
  constructor() {
    this.audioCtx = null;
    this.intervalId = null;
    this.currentNoteIndex = 0;
    this.activeNodes = [];
  }

  initContext() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  playTrack(track) {
    this.stop();
    this.initContext();

    const bpm = track.tempo || 120;
    const noteLength = 60 / bpm / 2; // 8th notes
    this.currentNoteIndex = 0;

    const playNote = () => {
      if (!this.audioCtx || this.audioCtx.state === 'suspended') return;
      const note = track.pattern[this.currentNoteIndex % track.pattern.length];
      this.currentNoteIndex++;

      // MIDI number to Frequency
      const freq = Math.pow(2, (note - 69) / 12) * 440;

      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      if (track.id === 'quantum') {
        osc.type = 'triangle';
      } else if (track.id === 'holographic') {
        osc.type = 'sine';
      } else {
        osc.type = 'sine';
      }

      osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);

      const now = this.audioCtx.currentTime;
      const baseGain = 0.02;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(baseGain, now + 0.01);
      
      if (track.id === 'sentient') {
        gain.gain.exponentialRampToValueAtTime(0.0001, now + noteLength * 1.5);
        osc.start(now);
        osc.stop(now + noteLength * 1.5);
      } else {
        gain.gain.exponentialRampToValueAtTime(0.0001, now + noteLength - 0.01);
        osc.start(now);
        osc.stop(now + noteLength);
      }

      this.activeNodes.push({ osc, gain });
      if (this.activeNodes.length > 50) {
        this.activeNodes.shift();
      }
    };

    playNote();
    this.intervalId = setInterval(playNote, noteLength * 1000);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.activeNodes.forEach(node => {
      try {
        node.gain.gain.cancelScheduledValues(0);
        node.gain.gain.setValueAtTime(node.gain.gain.value, 0);
        node.gain.gain.exponentialRampToValueAtTime(0.0001, 0.05);
        setTimeout(() => {
          try { node.osc.stop(); } catch(e) {}
        }, 100);
      } catch (e) {}
    });
    this.activeNodes = [];
  }
}

const synthPlayer = new MusicSynth();

let currentTrackIndex = 0;
let isPlaying = false;
let currentTime = 0;
let playInterval = null;
let shuffleMode = true;
let repeatMode = true; // continuous play by default

function renderLyrics() {
  const lyricsBox = getEl('music-lyrics-box');
  if (!lyricsBox) return;
  
  const track = MUSIC_TRACKS[currentTrackIndex];
  lyricsBox.innerHTML = '';
  
  track.lyrics.forEach((lyric, idx) => {
    const lineEl = document.createElement('div');
    lineEl.className = 'lyric-line';
    lineEl.id = `lyric-line-${idx}`;
    lineEl.textContent = lyric.text;
    lineEl.style.cssText = 'padding: 6px 0; font-weight: 400; opacity: 0.4; transition: all 0.3s ease;';
    lyricsBox.appendChild(lineEl);
  });
}

function updateLyricsHighlight() {
  const track = MUSIC_TRACKS[currentTrackIndex];
  let activeIdx = -1;
  
  for (let i = 0; i < track.lyrics.length; i++) {
    if (currentTime >= track.lyrics[i].time) {
      activeIdx = i;
    }
  }
  
  const lyricsBox = getEl('music-lyrics-box');
  if (!lyricsBox) return;
  
  const lines = lyricsBox.querySelectorAll('.lyric-line');
  lines.forEach((line, idx) => {
    if (idx === activeIdx) {
      line.style.opacity = '1';
      line.style.color = 'var(--plasma-cyan)';
      line.style.fontWeight = '700';
      line.style.fontSize = '12px';
      line.style.textShadow = '0 0 10px rgba(0, 242, 254, 0.6)';
      
      const boxHeight = lyricsBox.clientHeight;
      const lineOffset = line.offsetTop;
      const lineSeqHeight = line.clientHeight;
      lyricsBox.scrollTop = lineOffset - (boxHeight / 2) + (lineSeqHeight / 2);
    } else {
      line.style.opacity = '0.4';
      line.style.color = '#94a3b8';
      line.style.fontWeight = '400';
      line.style.fontSize = '11px';
      line.style.textShadow = 'none';
    }
  });
}

// ── HTML5 Audio Player for remote tracks ──
const audioPlayer = new Audio();
audioPlayer.volume = 1.0;
audioPlayer.preload = 'auto';

// When audio metadata loads, update real duration
audioPlayer.addEventListener('loadedmetadata', () => {
  const track = MUSIC_TRACKS[currentTrackIndex];
  if (track && track.id.startsWith('remote-') && audioPlayer.duration && isFinite(audioPlayer.duration)) {
    track.duration = audioPlayer.duration;
    track.lyrics = generateRemoteLyrics(track.title, track.artist, track.duration);
    renderLyrics();
    if (getEl('music-time-total')) {
      const min = Math.floor(track.duration / 60);
      const sec = Math.floor(track.duration % 60);
      getEl('music-time-total').textContent = `${min}:${sec.toString().padStart(2, '0')}`;
    }
    console.log('[AUDIO] Duration loaded:', track.duration);
  }
});

// When audio ends, advance to next track
audioPlayer.addEventListener('ended', () => {
  console.log('[AUDIO] Track ended, advancing...');
  currentTime = 0;
  nextTrack();
});

// Handle audio errors
audioPlayer.addEventListener('error', (e) => {
  console.error('[AUDIO] Playback error:', audioPlayer.error);
  appendLogLine(`[MUSIC] Audio playback error. Check connection.`, 'warning');
});

function generateRemoteLyrics(title, artist, duration = 30) {
  const segments = [
    `[Now Playing: ${title}]`,
    `Artist: ${artist}`,
    `🎵 Streaming from Neural Player 🎵`,
    `💡 Enjoy this track while you code!`,
    `✨ Code is art, music is the muse...`,
    `🚀 Antigravity × Jarrod Agent Core`,
    `🔊 Full track streaming live...`,
    `[Track Ending]`
  ];
  
  const lyrics = [];
  for (let i = 0; i < segments.length; i++) {
    const time = Math.floor((duration / segments.length) * i);
    lyrics.push({ time, text: segments[i] });
  }
  return lyrics;
}

// (searchAppleMusic removed)

function startPlayLoop() {
  if (playInterval) clearInterval(playInterval);
  
  const track = MUSIC_TRACKS[currentTrackIndex];
  
  playInterval = setInterval(() => {
    if (!isPlaying) {
      clearInterval(playInterval);
      return;
    }
    
    // For remote tracks, sync time from the audio element
    if (track.id.startsWith('remote-') && audioPlayer.src) {
      if (isFinite(audioPlayer.currentTime)) {
        currentTime = audioPlayer.currentTime;
      }
    } else {
      // For local synth tracks, increment manually
      currentTime += 0.25;
      if (currentTime >= track.duration) {
        currentTime = 0;
        nextTrack();
        return;
      }
    }
    
    updatePlaybackUI();
  }, 250);
}

function updatePlaybackUI() {
  const track = MUSIC_TRACKS[currentTrackIndex];
  
  const min = Math.floor(currentTime / 60);
  const sec = Math.floor(currentTime % 60);
  const currentStr = `${min}:${sec.toString().padStart(2, '0')}`;
  
  if (getEl('music-time-current')) {
    getEl('music-time-current').textContent = currentStr;
  }
  
  const pct = (currentTime / track.duration) * 100;
  const fill = getEl('music-progress-fill');
  if (fill) {
    fill.style.width = `${pct}%`;
  }
  
  updateLyricsHighlight();
}

async function playTrack() {
  const track = MUSIC_TRACKS[currentTrackIndex];
  if (isPlaying) {
    // PAUSE
    isPlaying = false;
    const btn = getEl('btn-music-play');
    if (btn) {
      btn.textContent = '▶ PLAY';
      btn.className = 'btn btn-green';
    }
    synthPlayer.stop();
    if (track.id.startsWith('remote-')) {
      audioPlayer.pause();
    }
  } else {
    // PLAY
    isPlaying = true;
    const btn = getEl('btn-music-play');
    if (btn) {
      btn.textContent = '⏸ PAUSE';
      btn.className = 'btn btn-red';
    }
    
    if (track.id.startsWith('remote-')) {
      // Look up and stream the FULL song from YouTube so it plays fully instead of just a 30s preview
      appendLogLine(`[MUSIC] Resolving full fidelity audio stream for "${track.title}" by ${track.artist}...`, 'info');
      try {
        const res = await window.ElectronAgent.searchYoutubeId({ title: track.title, artist: track.artist });
        if (res && res.videoId) {
          appendLogLine(`[MUSIC] Quantum link established! Streaming full track via YouTube...`, 'success');
          playYouTubeVideo(res.videoId, track.title, track.artist);
          // Update the player UI with full track duration and status
          isPlaying = true;
          audioPlayer.src = ''; // Clear preview src to avoid double audio
        } else {
          // Fallback to standard preview if YT search fails
          throw new Error('Full audio stream not found');
        }
      } catch (err) {
        console.warn('[MUSIC] Full track search failed, using 30s preview:', err.message);
        if (track.previewUrl) {
          if (audioPlayer.src !== track.previewUrl) {
            audioPlayer.src = track.previewUrl;
            audioPlayer.load();
            console.log('[AUDIO] Loading preview:', track.previewUrl);
          }
          try {
            await audioPlayer.play();
            appendLogLine(`[MUSIC] ▶ Now playing preview: "${track.title}" by ${track.artist}`, 'success');
          } catch (e) {
            console.error('[AUDIO] Play failed:', e);
            synthPlayer.playTrack(track);
          }
        } else {
          appendLogLine(`[MUSIC] No audio stream available. Using synth.`, 'warning');
          synthPlayer.playTrack(track);
        }
      }
      renderLyrics();
    } else {
      // Local synth track
      synthPlayer.playTrack(track);
    }
    startPlayLoop();
  }
}

function stopTrack() {
  isPlaying = false;
  const btn = getEl('btn-music-play');
  if (btn) {
    btn.textContent = '▶ PLAY';
    btn.className = 'btn btn-green';
  }
  synthPlayer.stop();
  audioPlayer.pause();
  audioPlayer.currentTime = 0;
  if (playInterval) {
    clearInterval(playInterval);
    playInterval = null;
  }
}

function selectTrack(index) {
  stopTrack();
  currentTrackIndex = index;
  currentTime = 0;
  
  const track = MUSIC_TRACKS[currentTrackIndex];
  
  const select = getEl('music-track-select');
  if (select) {
    let opt = select.querySelector(`option[value="${track.id}"]`);
    if (!opt) {
      opt = document.createElement('option');
      opt.value = track.id;
      opt.textContent = `🎵 ${track.title} (${track.artist})`;
      select.appendChild(opt);
    }
    select.value = track.id;
  }
  
  if (getEl('music-title')) getEl('music-title').textContent = track.title;
  if (getEl('music-artist')) getEl('music-artist').textContent = track.artist;
  
  const cover = getEl('music-cover-art');
  if (cover) {
    if (track.coverUrl) {
      cover.innerHTML = `<img src="${escHtml(track.coverUrl)}" style="width:100%; height:100%; object-fit:cover; border-radius:8px;" />`;
    } else {
      cover.textContent = track.emoji || '🛸';
    }
  }

  const appleLink = getEl('music-apple-link');
  if (appleLink) {
    if (safeHttpUrl(track.appleMusicUrl)) {
      appleLink.style.display = 'inline-block';
      appleLink.href = safeHttpUrl(track.appleMusicUrl);
    } else {
      appleLink.style.display = 'none';
    }
  }

  if (getEl('music-time-total')) {
    const min = Math.floor(track.duration / 60);
    const sec = Math.floor(track.duration % 60);
    getEl('music-time-total').textContent = `${min}:${sec.toString().padStart(2, '0')}`;
  }
  
  renderLyrics();
  updatePlaybackUI();
}

function prevTrack() {
  let newIdx;
  if (shuffleMode) {
    newIdx = getRandomTrackIndex();
  } else {
    newIdx = currentTrackIndex - 1;
    if (newIdx < 0) newIdx = MUSIC_TRACKS.length - 1;
  }
  const wasPlaying = isPlaying;
  selectTrack(newIdx);
  if (wasPlaying) {
    playTrack();
  }
}

function nextTrack() {
  let newIdx;
  if (shuffleMode) {
    newIdx = getRandomTrackIndex();
  } else {
    newIdx = currentTrackIndex + 1;
    if (newIdx >= MUSIC_TRACKS.length) {
      if (repeatMode) {
        newIdx = 0;
      } else {
        stopTrack();
        return;
      }
    }
  }
  const wasPlaying = isPlaying;
  selectTrack(newIdx);
  if (wasPlaying) {
    playTrack();
  }
}

function getRandomTrackIndex() {
  if (MUSIC_TRACKS.length <= 1) return 0;
  let newIdx;
  do {
    newIdx = Math.floor(Math.random() * MUSIC_TRACKS.length);
  } while (newIdx === currentTrackIndex);
  return newIdx;
}

function toggleShuffle() {
  shuffleMode = !shuffleMode;
  const btn = getEl('btn-music-shuffle');
  if (btn) {
    btn.style.opacity = shuffleMode ? '1' : '0.5';
    btn.style.borderColor = shuffleMode ? 'var(--plasma-cyan)' : '';
  }
  appendLogLine(`[MUSIC] Shuffle: ${shuffleMode ? 'ON' : 'OFF'}`, 'system');
}

function toggleRepeat() {
  repeatMode = !repeatMode;
  const btn = getEl('btn-music-repeat');
  if (btn) {
    btn.style.opacity = repeatMode ? '1' : '0.5';
    btn.style.borderColor = repeatMode ? 'var(--plasma-cyan)' : '';
  }
  appendLogLine(`[MUSIC] Continuous Play: ${repeatMode ? 'ON' : 'OFF'}`, 'system');
}

// (Apple Music library remote removed)

function initMusicPlayer() {
  console.log('[MUSIC] Initializing Neural Music Player...');
  
  const shuffleBtn = getEl('btn-music-shuffle');
  if (shuffleBtn) {
    shuffleBtn.style.opacity = shuffleMode ? '1' : '0.5';
    shuffleBtn.style.borderColor = shuffleMode ? 'var(--plasma-cyan)' : '';
  }
  const repeatBtn = getEl('btn-music-repeat');
  if (repeatBtn) {
    repeatBtn.style.opacity = repeatMode ? '1' : '0.5';
    repeatBtn.style.borderColor = repeatMode ? 'var(--plasma-cyan)' : '';
  }
  
  const select = getEl('music-track-select');
  select?.addEventListener('change', () => {
    const val = select.value;
    const idx = MUSIC_TRACKS.findIndex(t => t.id === val);
    if (idx !== -1) {
      selectTrack(idx);
    }
  });

  bindAction('btn-music-shuffle', () => toggleShuffle());
  bindAction('btn-music-prev', () => prevTrack());
  bindAction('btn-music-play', () => playTrack());
  bindAction('btn-music-next', () => nextTrack());
  bindAction('btn-music-repeat', () => toggleRepeat());

  const progressBar = getEl('music-progress-bar');
  progressBar?.addEventListener('click', (e) => {
    const rect = progressBar.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const pct = Math.max(0, Math.min(1, clickX / width));
    
    const track = MUSIC_TRACKS[currentTrackIndex];
    currentTime = pct * track.duration;
    
    // Seek the audio element for remote tracks
    if (track.id.startsWith('remote-') && audioPlayer.src) {
      audioPlayer.currentTime = currentTime;
    }
    
    updatePlaybackUI();
  });

  selectTrack(0);
}

// (Apple Music background sync removed)

// ============================================================================
// 🎬 YOUTUBE MODE SYSTEM
// ============================================================================

let currentMediaMode = 'apple'; // 'apple' | 'youtube'

function initYouTubeMode() {
  const btnApple   = getEl('btn-source-apple');
  const btnYouTube = getEl('btn-source-youtube');
  const appleMode  = getEl('music-apple-mode');
  const ytMode     = getEl('music-youtube-mode');
  const panelTitle = getEl('music-panel-title');

  // ── Mode toggle ─────────────────────────────────────────────────────────
  function switchMode(mode) {
    currentMediaMode = mode;
    if (mode === 'youtube') {
      if (appleMode)  appleMode.style.display  = 'none';
      if (ytMode)     ytMode.style.display      = '';
      if (panelTitle) panelTitle.innerHTML      = '🎵 YOUTUBE PLAYER';
      if (btnApple) {
        btnApple.style.background = 'transparent';
        btnApple.style.color      = '#64748b';
      }
      if (btnYouTube) {
        btnYouTube.style.background = 'var(--plasma-cyan)';
        btnYouTube.style.color      = '#000';
      }
      stopTrack();
    } else {
      if (appleMode)  appleMode.style.display  = '';
      if (ytMode)     ytMode.style.display      = 'none';
      if (panelTitle) panelTitle.innerHTML      = '🎵 NEURAL MUSIC PLAYER';
      if (btnApple) {
        btnApple.style.background = 'var(--plasma-cyan)';
        btnApple.style.color      = '#000';
      }
      if (btnYouTube) {
        btnYouTube.style.background = 'transparent';
        btnYouTube.style.color      = '#64748b';
      }
      stopYouTube();
    }
  }

  btnApple?.addEventListener('click',   () => switchMode('apple'));
  btnYouTube?.addEventListener('click', () => switchMode('youtube'));

  // ── YouTube Search ───────────────────────────────────────────────────────
  const ytSearchInput   = getEl('yt-search-input');
  const btnYtSearch     = getEl('btn-yt-search');
  const ytResultsBox    = getEl('yt-search-results');

  async function doYouTubeSearch() {
    const query = ytSearchInput?.value?.trim();
    if (!query) return;

    if (!ytResultsBox) return;
    ytResultsBox.innerHTML = '<div style="color:#64748b; font-size:10px; text-align:center; padding:12px;">🔍 Searching YouTube...</div>';
    ytResultsBox.style.display = 'flex';

    try {
      const res = await window.ElectronAgent?.searchYoutube?.(query);
      if (!res || !res.ok || !res.results?.length) {
        ytResultsBox.innerHTML = '<div style="color:#ff3e3e; font-size:10px; text-align:center; padding:12px;">No results found.</div>';
        return;
      }

      ytResultsBox.innerHTML = '';
      res.results.forEach(item => {
        const el = document.createElement('div');
        el.style.cssText = 'display:flex; align-items:center; gap:8px; padding:6px; border-radius:6px; cursor:pointer; border:1px solid transparent; transition:all 0.2s;';

        el.addEventListener('mouseenter', () => {
          el.style.background    = 'rgba(255,255,255,0.06)';
          el.style.borderColor   = 'rgba(255,0,0,0.3)';
        });
        el.addEventListener('mouseleave', () => {
          el.style.background    = 'transparent';
          el.style.borderColor   = 'transparent';
        });

        el.innerHTML = `
          <img src="${feedHtml(item.thumbnail)}" style="width:52px; height:36px; object-fit:cover; border-radius:4px; flex-shrink:0;" />
          <div style="flex-grow:1; min-width:0;">
            <div style="font-size:10px; font-weight:700; color:#fff; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${feedHtml(item.title)}</div>
            <div style="font-size:8px; color:#64748b; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${feedHtml(item.channel)}${item.duration ? ' · ' + feedHtml(item.duration) : ''}</div>
          </div>
          <span style="font-size:14px; flex-shrink:0; opacity:0.6;">▶</span>
        `;
        // (listener, not an inline onerror attribute, so the CSP can forbid inline script)
        el.querySelector('img')?.addEventListener('error', (e) => { e.target.style.display = 'none'; });

        el.addEventListener('click', () => {
          playYouTubeVideo(item.videoId, item.title, item.channel);
          ytResultsBox.style.display = 'none';
          if (ytSearchInput) ytSearchInput.value = '';
        });

        ytResultsBox.appendChild(el);
      });

    } catch (err) {
      console.error('[YT] Search error:', err);
      ytResultsBox.innerHTML = `<div style="color:#ff3e3e; font-size:10px; text-align:center; padding:12px;">Error: ${escHtml(err.message)}</div>`;
    }
  }

  btnYtSearch?.addEventListener('click', doYouTubeSearch);
  ytSearchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') doYouTubeSearch();
  });

  // ── YouTube Stop button ──────────────────────────────────────────────────
  getEl('btn-yt-stop')?.addEventListener('click', () => stopYouTube());
}

// ── Play a YouTube video inline ──────────────────────────────────────────────
function playYouTubeVideo(videoId, title, channel) {
  const iframe      = getEl('yt-inline-iframe');
  const playerPanel = getEl('yt-player-panel');
  const nowPlaying  = getEl('yt-now-playing');
  const emptyState  = getEl('yt-empty-state');
  const nowTitle    = getEl('yt-now-title');
  const nowChannel  = getEl('yt-now-channel');
  const resultsBox  = getEl('yt-search-results');

  if (!iframe || !playerPanel) return;

  // Reset first to force iframe reload (avoids stale player state)
  iframe.src = '';

  // Use youtube-nocookie.com for better embed compatibility + fewer restrictions
  // autoplay=1, mute=0 (needs to be 0 for audio), enablejsapi=1
  setTimeout(() => {
    iframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1`;
  }, 50);

  // Show player, hide empty state & results
  if (playerPanel) playerPanel.style.display = '';
  if (nowPlaying)  nowPlaying.style.display  = 'flex';
  if (emptyState)  emptyState.style.display  = 'none';
  if (resultsBox)  resultsBox.style.display  = 'none';

  // Update now-playing info
  if (nowTitle)   nowTitle.textContent   = title   || videoId;
  if (nowChannel) nowChannel.textContent = channel || 'YOUTUBE';

  appendLogLine(`[YOUTUBE] ▶ Now playing: "${title}" — ${channel}`, 'success');
  window.uiManager?.showToast(`▶ ${title}`, 'success', 3000);
}

// ── Stop / clear YouTube player ──────────────────────────────────────────────
function stopYouTube() {
  const iframe      = getEl('yt-inline-iframe');
  const playerPanel = getEl('yt-player-panel');
  const nowPlaying  = getEl('yt-now-playing');
  const emptyState  = getEl('yt-empty-state');

  if (iframe) iframe.src = '';
  if (playerPanel) playerPanel.style.display = 'none';
  if (nowPlaying)  nowPlaying.style.display  = 'none';
  if (emptyState)  emptyState.style.display  = '';
}


// ══════════════════════════════════════════════════════════════════════════════
// ─── MEMES & NEWS FEEDS ─────────────────────────────────────────────────────
// ══════════════════════════════════════════════════════════════════════════════

const feedState = {
  memes: { posts: [], index: 0 },
  news:  { posts: [], index: 0 }
};

// ── Helpers ──────────────────────────────────────────────────────────────────

function getTimeAgo(utcSec) {
  const diff = Math.floor(Date.now() / 1000) - utcSec;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

// Feed counts come from remote JSON; coerce so only digits reach innerHTML.
function fmtNum(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '0';
  return n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n);
}

// ── Reddit fetcher via Node.js IPC (no CORS/403) ─────────────────────────────

async function fetchReddit(subreddit, limit = 25) {
  const result = await window.ElectronAgent.fetchFeed('reddit', subreddit, limit);
  if (!result.ok) throw new Error(result.error || `Failed to fetch r/${subreddit}`);
  return result.posts;
}

// ── Hacker News fetcher via Node.js IPC ───────────────────────────────────────

async function fetchHackerNews(limit = 25) {
  const result = await window.ElectronAgent.fetchFeed('hn', 'hackernews', limit);
  if (!result.ok) throw new Error(result.error || 'Failed to fetch Hacker News');
  return result.posts;
}

// ── Memes ─────────────────────────────────────────────────────────────────────

async function fetchMemes() {
  const card = getEl('meme-card');
  const meta = getEl('meme-meta');
  const counter = getEl('meme-counter');
  if (!card) return;

  card.innerHTML = '<div style="color:#64748b; font-size:10px; text-align:center; padding:20px; width:100%;">⏳ Fetching memes...</div>';
  if (meta) meta.innerHTML = '';
  if (counter) counter.textContent = '...';

  try {
    const source = getEl('memes-source-select')?.value || 'ProgrammerHumor';
    const result = await window.ElectronAgent.fetchFeed('memes', source, 20);
    if (!result.ok) throw new Error(result.error);
    const posts = result.posts;

    if (posts.length === 0) {
      card.innerHTML = '<div style="color:#64748b; font-size:10px; text-align:center; padding:20px; width:100%;">No memes found. Try a different source!</div>';
      return;
    }

    feedState.memes.posts = posts;
    feedState.memes.index = 0;
    renderMeme();
    appendLogLine(`[FEEDS] Loaded ${posts.length} memes from r/${source}`, 'system');
  } catch (err) {
    console.error('[FEEDS] Meme error:', err);
    if (card) card.innerHTML = `<div style="color:#ff4d4d; font-size:10px; text-align:center; padding:20px; width:100%;">⚠ ${escHtml(err.message)}</div>`;
  }
}

function renderMeme() {
  const card = getEl('meme-card');
  const meta = getEl('meme-meta');
  const counter = getEl('meme-counter');
  const { posts, index } = feedState.memes;
  if (!posts.length || !card) return;

  const post = posts[index];
  const title = post.title.length > 70 ? post.title.slice(0, 67) + '…' : post.title;
  const imgUrl = post.url || post.thumbnail;
  const sub = post.subreddit_name_prefixed || 'r/?';

  // Fade out → update → fade in
  card.style.opacity = '0';
  card.style.transition = 'opacity 0.25s ease';
  setTimeout(() => {
    card.innerHTML = `
      <div style="width:100%; cursor:pointer;">
        <img src="${feedHtml(imgUrl)}"
          style="width:100%; max-height:200px; object-fit:contain; display:block; background:#000;" />
        <div style="padding:8px 10px; background:rgba(0,0,0,0.6);">
          <div style="font-size:10px; font-weight:600; color:#fff; line-height:1.3;">${feedHtml(title)}</div>
        </div>
      </div>`;
    card.firstElementChild?.addEventListener('click', () => window.ElectronAgent?.openExternalUrl?.(`https://reddit.com${decodeEntities(post.permalink)}`));
    card.querySelector('img')?.addEventListener('error', (e) => {
      e.target.parentElement.innerHTML = '<div style="padding:20px;color:#64748b;font-size:10px;text-align:center;">Image unavailable</div>';
    });
    card.style.opacity = '1';
  }, 200);

  if (meta) {
    meta.innerHTML = `
      <span style="color:var(--plasma-purple);">${feedHtml(sub)}</span>
      &nbsp;·&nbsp;⬆ ${fmtNum(post.ups)}
      &nbsp;·&nbsp;💬 ${fmtNum(post.num_comments)}
      &nbsp;·&nbsp;${getTimeAgo(post.created_utc)}`;
  }
  if (counter) counter.textContent = `${index + 1} / ${posts.length}`;
}

function memePrev() {
  if (!feedState.memes.posts.length) return;
  feedState.memes.index = (feedState.memes.index - 1 + feedState.memes.posts.length) % feedState.memes.posts.length;
  renderMeme();
}

function memeNext() {
  if (!feedState.memes.posts.length) return;
  feedState.memes.index = (feedState.memes.index + 1) % feedState.memes.posts.length;
  renderMeme();
}

// ── News ──────────────────────────────────────────────────────────────────────

async function fetchNews() {
  const card = getEl('news-card');
  const meta = getEl('news-meta');
  const counter = getEl('news-counter');
  if (!card) return;

  card.innerHTML = '<div style="color:#64748b; font-size:10px; text-align:center; width:100%;">⏳ Fetching news...</div>';
  if (meta) meta.innerHTML = '';
  if (counter) counter.textContent = '...';

  try {
    const source = getEl('news-source-select')?.value || 'hackernews';
    const result = await window.ElectronAgent.fetchFeed('news', source, 25);
    if (!result.ok) throw new Error(result.error);
    const posts = result.posts;

    if (posts.length === 0) {
      card.innerHTML = '<div style="color:#64748b; font-size:10px; text-align:center; width:100%;">No articles found.</div>';
      return;
    }

    feedState.news.posts = posts;
    feedState.news.index = 0;
    renderNews();
    appendLogLine(`[FEEDS] Loaded ${posts.length} articles from ${source}`, 'system');
  } catch (err) {
    console.error('[FEEDS] News error:', err);
    if (card) card.innerHTML = `<div style="color:#ff4d4d; font-size:10px; text-align:center; width:100%;">⚠ ${escHtml(err.message)}</div>`;
  }
}

function renderNews() {
  const card = getEl('news-card');
  const meta = getEl('news-meta');
  const counter = getEl('news-counter');
  const { posts, index } = feedState.news;
  if (!posts.length || !card) return;

  const post = posts[index];
  const title = post.title.length > 120 ? post.title.slice(0, 117) + '…' : post.title;
  const domain = post.domain ? `<span style="color:var(--plasma-cyan); margin-left:auto;">${feedHtml(post.domain)}</span>` : '';

  card.style.opacity = '0';
  card.style.transition = 'opacity 0.25s ease';
  setTimeout(() => {
    card.innerHTML = `
      <div style="width:100%; cursor:pointer;">
        <div style="font-size:11px; font-weight:700; color:#f1f5f9; line-height:1.5; margin-bottom:10px;">
          ${feedHtml(title)}
        </div>
        <div style="font-size:9px; color:#64748b; display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <span style="color:${post.isHN ? '#ff6600' : 'var(--plasma-purple)'};">${feedHtml(post.source)}</span>
          <span>⬆ ${fmtNum(post.ups)}</span>
          <span>💬 ${fmtNum(post.num_comments)}</span>
          ${domain}
        </div>
        <div style="margin-top:8px;">
          <span style="font-size:9px; color:var(--plasma-cyan); text-decoration:underline; cursor:pointer;">🔗 Read full article →</span>
        </div>
      </div>`;
    card.firstElementChild?.addEventListener('click', () => window.ElectronAgent?.openExternalUrl?.(safeHttpUrl(decodeEntities(post.url))));
    card.style.opacity = '1';
  }, 200);

  if (meta) meta.textContent = getTimeAgo(post.created_utc);
  if (counter) counter.textContent = `${index + 1} / ${posts.length}`;
}

function newsPrev() {
  if (!feedState.news.posts.length) return;
  feedState.news.index = (feedState.news.index - 1 + feedState.news.posts.length) % feedState.news.posts.length;
  renderNews();
}

function newsNext() {
  if (!feedState.news.posts.length) return;
  feedState.news.index = (feedState.news.index + 1) % feedState.news.posts.length;
  renderNews();
}

// ── Init ─────────────────────────────────────────────────────────────────────

function initFeeds() {
  console.log('[FEEDS] Initializing Memes & News feeds...');

  // Load initial data
  fetchMemes();
  fetchNews();

  // Buttons
  bindAction('btn-meme-prev',     () => memePrev());
  bindAction('btn-meme-next',     () => memeNext());
  bindAction('btn-refresh-memes', () => fetchMemes());

  bindAction('btn-news-prev',     () => newsPrev());
  bindAction('btn-news-next',     () => newsNext());
  bindAction('btn-refresh-news',  () => fetchNews());

  // Source selectors → auto-fetch on change
  getEl('memes-source-select')?.addEventListener('change', () => fetchMemes());
  getEl('news-source-select')?.addEventListener('change',  () => fetchNews());

  // Keyboard shortcuts: left/right arrows when hovering panels
  getEl('memes-panel')?.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  memePrev();
    if (e.key === 'ArrowRight') memeNext();
  });
  getEl('news-panel')?.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  newsPrev();
    if (e.key === 'ArrowRight') newsNext();
  });

  initMarkets();
}

// ══════════════════════════════════════════════════════════════════════════════
// ─── MARKETS TICKER ──────────────────────────────────────────────────────────
// ══════════════════════════════════════════════════════════════════════════════

const MARKET_META = {
  'GC=F':     { icon: '🥇', label: 'Gold' },
  'SI=F':     { icon: '🥈', label: 'Silver' },
  'CL=F':     { icon: '🛢️',  label: 'Oil (WTI)' },
  'NG=F':     { icon: '🔥', label: 'Nat. Gas' },
  '^AXJO':    { icon: '🇦🇺', label: 'ASX 200' },
  '^DJI':     { icon: '🗽', label: 'Dow Jones' },
  'AAPL':     { icon: '🍎', label: 'Apple' },
  'MSFT':     { icon: '🪟', label: 'Microsoft' },
  'INTC':     { icon: '💻', label: 'Intel' },
  'AUDUSD=X': { icon: '💱', label: 'AUD/USD' },
};

let marketsRefreshTimer = null;

async function fetchMarkets() {
  if (document.hidden) return; // the 60 s refresh skips while the page is hidden
  const grid = getEl('markets-grid');
  const updEl = getEl('markets-updated');
  if (!grid) return;

  // Show loading spinner only on first load
  if (grid.children.length <= 1) {
    grid.innerHTML = '<div style="color:#64748b; font-size:10px; text-align:center; padding:15px;">⏳ Fetching quotes...</div>';
  }

  try {
    const result = await window.ElectronAgent.fetchStocks();
    if (!result.ok) throw new Error(result.error);

    grid.innerHTML = '';
    result.quotes.forEach(q => {
      // Stooq data already has icon/label/currency baked in from main.js
      const icon  = q.icon  || '📊';
      const label = q.label || q.symbol;
      const up    = (q.change || 0) >= 0;
      const arrow = up ? '▲' : '▼';
      const color = up ? '#22c55e' : '#ef4444';
      const chgPct = (q.changePct != null) ? `${up ? '+' : ''}${q.changePct.toFixed(2)}%` : 'N/A';

      // Format price: FX rate → 4dp, indices → 0dp, others → 2dp
      let priceStr;
      if (q.price == null) {
        priceStr = '--';
      } else if (q.symbol === 'audusd') {
        priceStr = q.price.toFixed(4);
      } else if (q.symbol.startsWith('^')) {
        priceStr = q.price.toLocaleString('en-AU', { maximumFractionDigits: 0 });
      } else {
        priceStr = q.price.toFixed(2);
      }

      const currencyLabel = q.symbol === 'audusd' ? '' : (q.currency || 'USD');
      const priceColor    = q.price == null ? '#475569' : '#f1f5f9';

      const row = document.createElement('div');
      row.style.cssText = 'display:grid; grid-template-columns:22px 1fr auto; gap:6px; align-items:center; padding:5px 6px; border-radius:6px; background:rgba(0,0,0,0.25); cursor:default; transition:background 0.2s;';
      row.addEventListener('mouseenter', () => row.style.background = 'rgba(255,255,255,0.05)');
      row.addEventListener('mouseleave', () => row.style.background = 'rgba(0,0,0,0.25)');

      row.innerHTML = `
        <span style="font-size:13px; text-align:center;">${escHtml(icon)}</span>
        <div>
          <div style="font-size:9px; font-weight:700; color:#e2e8f0; line-height:1.2;">${escHtml(label)}</div>
          <div style="font-size:8px; color:#475569;">${escHtml(String(q.symbol).toUpperCase())}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:10px; font-weight:700; color:${priceColor};">${escHtml(priceStr)} <span style="font-size:8px; color:#64748b;">${escHtml(currencyLabel)}</span></div>
          <div style="font-size:9px; color:${q.price == null ? '#475569' : color}; font-weight:600;">${escHtml(q.price == null ? (q.error || 'N/A') : arrow + ' ' + chgPct)}</div>
        </div>`;
      grid.appendChild(row);
    });

    if (result.quotes.length === 0) {
      grid.innerHTML = '<div style="color:#64748b; font-size:10px; text-align:center; padding:10px;">No data returned.</div>';
    }

    if (updEl) {
      const now = new Date();
      updEl.textContent = `Updated ${now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: clockHour12 })}`;
    }
    // Only log markets in debug mode — silent refresh
    if (result._backoff) {
      appendLogLine('[MARKETS] Using fallback data (API rate-limited).', 'system');
    }
  } catch (err) {
    console.error('[MARKETS] Error:', err);
    grid.innerHTML = `<div style="color:#ff4d4d; font-size:10px; text-align:center; padding:10px;">⚠ ${escHtml(err.message)}</div>`;
  }
}

function initMarkets() {
  console.log('[MARKETS] Initializing markets ticker...');
  fetchMarkets();

  // Refresh button
  getEl('btn-refresh-markets')?.addEventListener('click', () => fetchMarkets());

  // Auto-refresh every 60 seconds
  if (marketsRefreshTimer) clearInterval(marketsRefreshTimer);
  marketsRefreshTimer = setInterval(() => fetchMarkets(), 60000);
}

function initCollapsiblePanels() {
  document.querySelectorAll('.panel').forEach(panel => {
    const header = panel.querySelector('div:first-of-type');
    if (!header) return;

    const h2 = header.querySelector('h2');
    if (!h2) return;

    // Create collapse toggle arrow
    const toggle = document.createElement('button');
    toggle.className = 'panel-toggle-btn';
    toggle.innerHTML = '▲';
    toggle.style.background = 'none';
    toggle.style.border = 'none';
    toggle.style.color = 'var(--text-muted)';
    toggle.style.cursor = 'pointer';
    toggle.style.fontSize = '12px';
    toggle.style.marginLeft = '10px';
    toggle.style.transition = 'transform 0.3s ease';

    h2.style.display = 'inline-flex';
    h2.style.alignItems = 'center';
    h2.appendChild(toggle);

    h2.addEventListener('click', (e) => {
      e.stopPropagation();
      const isCollapsed = panel.classList.toggle('collapsed');
      toggle.style.transform = isCollapsed ? 'rotate(180deg)' : '';
      localStorage.setItem(`panel-${panel.id}-collapsed`, isCollapsed);
    });

    // Restore state from localStorage
    if (localStorage.getItem(`panel-${panel.id}-collapsed`) === 'true') {
      panel.classList.add('collapsed');
      toggle.style.transform = 'rotate(180deg)';
    }
  });
}

// ─── 10. Neural Evolution & Self-Learning UI ──────────────────────────────────
function renderEvolutionNexus() {
  const state = window.uiManager?.state || {};
  const sl = state.selfLearning || {};

  // 1. Render UI Proposals
  const proposalsContainer = getEl('evolution-proposals-container');
  if (proposalsContainer) {
    const proposals = sl.proposals || [];
    const pending = proposals.filter(p => p.status === 'pending');
    if (pending.length === 0) {
      proposalsContainer.innerHTML = '<div style="color:#64748b; font-style:italic; font-size:12px;">Awaiting interaction patterns to formulate layout recommendations...</div>';
    } else {
      proposalsContainer.innerHTML = '';
      pending.forEach(p => {
        const item = document.createElement('div');
        item.className = 'ui-builder-row';
        item.style.padding = '12px';
        item.style.background = 'rgba(255,255,255,0.02)';
        item.style.border = '1px solid rgba(0, 242, 254, 0.1)';
        item.style.borderRadius = '8px';
        item.style.display = 'flex';
        item.style.flexDirection = 'column';
        item.style.gap = '8px';
        item.style.marginBottom = '8px';

        item.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div style="font-weight:900; color:var(--plasma-cyan); font-size:12px;">${escHtml(p.props.label)}</div>
            <span style="font-size:9px; padding:2px 6px; border-radius:10px; background:rgba(0, 242, 254, 0.1); color:var(--plasma-cyan); font-weight:700;">SUGGESTION</span>
          </div>
          <div style="font-size:11px; color:#94a3b8;">${escHtml(p.reason)}</div>
          <div style="font-size:10px; color:#475569; font-family:var(--font-code);">Zone: ${escHtml(p.zone)} | Action: ${escHtml(p.props.action)}</div>
          <div style="display:flex; gap:8px; margin-top:4px;">
            <button class="btn btn-green" style="padding:4px 10px; font-size:11px; height:auto; text-shadow:none;" id="accept-prop-${escHtml(p.id)}">ACCEPT</button>
            <button class="btn btn-red" style="padding:4px 10px; font-size:11px; height:auto; text-shadow:none;" id="ignore-prop-${escHtml(p.id)}">IGNORE</button>
          </div>
        `;
        proposalsContainer.appendChild(item);

        // Bind clicks safely
        getEl(`accept-prop-${p.id}`)?.addEventListener('click', () => {
          window.uiManager.applyProposal(p.id);
        });
        getEl(`ignore-prop-${p.id}`)?.addEventListener('click', () => {
          window.uiManager.ignoreProposal(p.id);
        });
      });
    }
  }

  // 2. Render Synergy Scores
  const synergyContainer = getEl('evolution-synergy-container');
  if (synergyContainer) {
    const stats = sl.componentStats || {};
    // Only components that still exist: a deleted one's stats are kept for learning but not listed.
    const liveIds = new Set(((window.uiManager && window.uiManager.state.components) || []).map(c => c.id));
    const items = Object.entries(stats).filter(([id]) => liveIds.has(id)).sort((a, b) => b[1].score - a[1].score);
    if (items.length === 0) {
      synergyContainer.innerHTML = '<div style="color:#64748b; font-style:italic; font-size:12px;">Click generated components to register usage stats.</div>';
    } else {
      synergyContainer.innerHTML = '';
      items.forEach(([id, stat]) => {
        const item = document.createElement('div');
        item.style.display = 'flex';
        item.style.justifyContent = 'space-between';
        item.style.alignItems = 'center';
        item.style.padding = '10px 12px';
        item.style.background = 'rgba(255,255,255,0.01)';
        item.style.border = '1px solid rgba(255,255,255,0.03)';
        item.style.borderRadius = '6px';
        item.style.marginBottom = '6px';

        const label = id.replace(/^custom-/, '').toUpperCase();
        item.innerHTML = `
          <div>
            <div style="font-weight:700; font-size:12px; color:#fff;">${escHtml(label)}</div>
            <div style="font-size:10px; color:#64748b;">Clicks: ${escHtml(stat.clicks)} | Last Active: ${stat.lastClicked ? new Date(stat.lastClicked).toLocaleTimeString('en-US', { hour12: clockHour12 }) : 'Never'}</div>
          </div>
          <div style="font-family:var(--font-code); font-weight:900; color:var(--plasma-green); font-size:12px;">${escHtml(Number(stat.score).toFixed(1))} SYNERGY</div>
        `;
        synergyContainer.appendChild(item);
      });
    }
  }

  // 3. Render Agent Overrides
  const promptsContainer = getEl('evolution-prompts-container');
  if (promptsContainer) {
    const agentPrompts = sl.agentPrompts || {};
    const items = Object.entries(agentPrompts);
    if (items.length === 0) {
      promptsContainer.innerHTML = '<div style="color:#64748b; font-style:italic; font-size:12px;">Agents are operating on baseline v11.0 prompts. No active overrides found.</div>';
    } else {
      promptsContainer.innerHTML = '';
      items.forEach(([agentId, prompt]) => {
        const item = document.createElement('div');
        item.style.padding = '10px 12px';
        item.style.background = 'rgba(255,255,255,0.01)';
        item.style.border = '1px solid rgba(255,255,255,0.03)';
        item.style.borderRadius = '6px';
        item.style.display = 'flex';
        item.style.justifyContent = 'space-between';
        item.style.alignItems = 'center';
        item.style.marginBottom = '6px';

        item.innerHTML = `
          <div style="overflow:hidden; flex:1; margin-right:12px;">
            <div style="font-weight:700; font-size:12px; color:#fff;">${escHtml(agentId.toUpperCase())} OVERRIDE</div>
            <div style="font-size:10px; color:#64748b; font-family:var(--font-code); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escHtml(String(prompt).substring(0, 50))}...</div>
          </div>
          <span style="font-size:9px; padding:2px 6px; border-radius:10px; background:rgba(157, 80, 187, 0.2); color:var(--plasma-purple); font-weight:700; white-space:nowrap;">EVOLVED v2.0</span>
        `;
        promptsContainer.appendChild(item);
      });
    }
  }

  // 4. Render User Affinity Themes
  const favoredContainer = getEl('evolution-favored-themes');
  if (favoredContainer) {
    const prefs = sl.preferences || {};
    const favored = prefs.favoredThemes || {};
    const items = Object.entries(favored).sort((a, b) => b[1] - a[1]);
    if (items.length === 0) {
      favoredContainer.innerHTML = '<span style="color:#64748b; font-style:italic;">None recorded</span>';
    } else {
      favoredContainer.innerHTML = '';
      items.slice(0, 3).forEach(([theme, count]) => {
        const line = document.createElement('div');
        line.style.display = 'flex';
        line.style.justifyContent = 'space-between';
        line.style.color = '#fff';
        line.style.marginBottom = '4px';
        line.innerHTML = `<span>${escHtml(theme.toUpperCase())}</span><span style="color:var(--plasma-magenta); font-family:var(--font-code);">${escHtml(count)} selections</span>`;
        favoredContainer.appendChild(line);
      });
    }
  }

  // 5. Render User Peak Activity Hours
  const activeHoursContainer = getEl('evolution-active-hours');
  if (activeHoursContainer) {
    const prefs = sl.preferences || {};
    const hours = prefs.activeHours || {};
    const items = Object.entries(hours).sort((a, b) => b[1] - a[1]);
    if (items.length === 0) {
      activeHoursContainer.innerHTML = '<span style="color:#64748b; font-style:italic;">None recorded</span>';
    } else {
      activeHoursContainer.innerHTML = '';
      items.slice(0, 3).forEach(([hour, count]) => {
        const hourNum = parseInt(hour, 10);
        const formattedHour = hourNum === 0 ? '12 AM' : hourNum < 12 ? `${hourNum} AM` : hourNum === 12 ? '12 PM' : `${hourNum - 12} PM`;
        const line = document.createElement('div');
        line.style.display = 'flex';
        line.style.justifyContent = 'space-between';
        line.style.color = '#fff';
        line.style.marginBottom = '4px';
        line.innerHTML = `<span>${formattedHour}</span><span style="color:var(--plasma-gold); font-family:var(--font-code);">${escHtml(count)} hits</span>`;
        activeHoursContainer.appendChild(line);
      });
    }
  }

  // 6. Render Self-Learning Logs
  const logsBox = getEl('evolution-logs-box');
  if (logsBox) {
    const logs = sl.logs || [];
    if (logs.length === 0) {
      logsBox.innerHTML = '<div style="color:#475569;">Initializing neural cognitive log stream...</div>';
    } else {
      logsBox.innerHTML = '';
      logs.slice().reverse().forEach(log => {
        const timeStr = new Date(log.timestamp).toLocaleTimeString('en-US', { hour12: clockHour12 });
        const line = document.createElement('div');
        line.style.marginBottom = '6px';
        line.innerHTML = `<span style="color:#475569; font-weight:700;">[${timeStr}]</span> <span style="color:#94a3b8;">${escHtml(log.text)}</span>`;
        logsBox.appendChild(line);
      });
    }
  }
}

// Bind custom window event for real-time updates
window.addEventListener('self-learning-updated', renderEvolutionNexus);

// Bind Trigger Self-Improve click
getEl('btn-trigger-self-improve')?.addEventListener('click', () => {
  const aiTab = document.querySelector('.tab[data-tab="ai"]');
  if (aiTab) aiTab.click();
  const chatInput = getEl('ai-chat-input');
  if (chatInput) {
    chatInput.value = "[SELF_IMPROVE]";
    submitPrompt();
  }
});


