/**
 * 🌌 JARROD AGENT CORE — UI SELF-MODIFICATION MANAGER v12.0
 * Dynamic UI hydration, component registry, theme/CSS injection, toast system, and command palette.
 */

// Escape untrusted text (AI output, command labels, error text) before it goes into innerHTML.
function uiEsc(text) {
  return String(text ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

class UIManager {
  constructor(appRoot = '') {
    this.appRoot = appRoot;
    this.state = this.getInitialState();
    this.themes = {
      neon: {
        '--bg-primary': '#0c0d16',
        '--bg-secondary': '#10121e',
        '--bg-tertiary': '#171928',
        '--bg-elevated': '#1d2033',
        '--bg-hover': 'rgba(0, 242, 254, 0.08)',
        '--text-primary': '#f1f5f9',
        '--text-secondary': '#94a3b8',
        '--text-muted': '#64748b',
        '--border': 'rgba(0, 242, 254, 0.14)',
        '--accent': '#6366f1',
        '--accent-hover': '#818cf8',
        '--cyan': '#00f2fe',
        '--purple': '#9d50bb',
        '--magenta': '#ff00cc',
        '--green': '#39ff14',
        '--gold': '#ffd700',
        '--red': '#ff3e3e',
        '--plasma-cyan': '#00f2fe',
        '--plasma-purple': '#9d50bb',
        '--plasma-magenta': '#ff00cc',
        '--plasma-green': '#39ff14',
        '--plasma-gold': '#ffd700',
        '--plasma-red': '#ff3e3e',
        '--bg-void': '#000103',
        '--bg-glass': 'rgba(8, 12, 24, 0.55)',
        '--bg-glass-heavy': 'rgba(12, 18, 32, 0.85)',
        '--border-nebula': 'rgba(255, 255, 255, 0.04)',
        '--border-flare': 'rgba(0, 242, 254, 0.22)'
      },
      aurora: {
        '--bg-primary': '#071418',
        '--bg-secondary': '#0a1c20',
        '--bg-tertiary': '#10282c',
        '--bg-elevated': '#143338',
        '--bg-hover': 'rgba(0, 255, 135, 0.09)',
        '--text-primary': '#ecfdf5',
        '--text-secondary': '#86efac',
        '--text-muted': '#4d8b7b',
        '--border': 'rgba(0, 255, 135, 0.16)',
        '--accent': '#00c896',
        '--accent-hover': '#00ff87',
        '--cyan': '#00ff87',
        '--purple': '#60efff',
        '--magenta': '#a8ff78',
        '--green': '#78ffd6',
        '--gold': '#ffd700',
        '--red': '#ff5c5c',
        '--plasma-cyan': '#00ff87',
        '--plasma-purple': '#60efff',
        '--plasma-magenta': '#a8ff78',
        '--plasma-green': '#78ffd6',
        '--plasma-gold': '#ffd700',
        '--plasma-red': '#ff3e3e',
        '--bg-void': '#0a0f1a',
        '--bg-glass': 'rgba(10, 26, 20, 0.55)',
        '--bg-glass-heavy': 'rgba(15, 38, 30, 0.85)',
        '--border-nebula': 'rgba(0, 255, 135, 0.08)',
        '--border-flare': 'rgba(0, 255, 135, 0.22)'
      },
      magma: {
        '--bg-primary': '#190807',
        '--bg-secondary': '#220b09',
        '--bg-tertiary': '#2e100d',
        '--bg-elevated': '#3a1612',
        '--bg-hover': 'rgba(255, 78, 0, 0.10)',
        '--text-primary': '#fff7ed',
        '--text-secondary': '#fdba74',
        '--text-muted': '#9a5b4a',
        '--border': 'rgba(255, 106, 0, 0.20)',
        '--accent': '#ff4e00',
        '--accent-hover': '#ff7a29',
        '--cyan': '#ff6a00',
        '--purple': '#ec9f05',
        '--magenta': '#ff4e00',
        '--green': '#ff9f00',
        '--gold': '#ffd700',
        '--red': '#ff3e3e',
        '--plasma-cyan': '#ff4e00',
        '--plasma-purple': '#ec9f05',
        '--plasma-magenta': '#ff6a00',
        '--plasma-green': '#ff9f00',
        '--plasma-gold': '#ffd700',
        '--plasma-red': '#ff3e3e',
        '--bg-void': '#1a0505',
        '--bg-glass': 'rgba(32, 8, 8, 0.6)',
        '--bg-glass-heavy': 'rgba(48, 12, 12, 0.9)',
        '--border-nebula': 'rgba(255, 78, 0, 0.08)',
        '--border-flare': 'rgba(255, 78, 0, 0.22)'
      },
      deepsea: {
        '--bg-primary': '#021220',
        '--bg-secondary': '#051a2e',
        '--bg-tertiary': '#082540',
        '--bg-elevated': '#0c3052',
        '--bg-hover': 'rgba(0, 180, 255, 0.10)',
        '--text-primary': '#e0f2fe',
        '--text-secondary': '#7dd3fc',
        '--text-muted': '#4f7fa3',
        '--border': 'rgba(0, 180, 255, 0.18)',
        '--accent': '#0284c7',
        '--accent-hover': '#38bdf8',
        '--cyan': '#00e5ff',
        '--purple': '#38bdf8',
        '--magenta': '#00c9ff',
        '--green': '#00ffd0',
        '--gold': '#ffd700',
        '--red': '#ff5c5c',
        '--plasma-cyan': '#0077ff',
        '--plasma-purple': '#00e5ff',
        '--plasma-magenta': '#00c9ff',
        '--plasma-green': '#00ffd0',
        '--plasma-gold': '#ffd700',
        '--plasma-red': '#ff3e3e',
        '--bg-void': '#00101a',
        '--bg-glass': 'rgba(0, 24, 48, 0.6)',
        '--bg-glass-heavy': 'rgba(0, 36, 72, 0.9)',
        '--border-nebula': 'rgba(0, 119, 255, 0.08)',
        '--border-flare': 'rgba(0, 180, 255, 0.22)'
      },
      mono: {
        '--bg-primary': '#0c0c0c',
        '--bg-secondary': '#141414',
        '--bg-tertiary': '#1c1c1c',
        '--bg-elevated': '#242424',
        '--bg-hover': 'rgba(255, 255, 255, 0.08)',
        '--text-primary': '#f5f5f5',
        '--text-secondary': '#a3a3a3',
        '--text-muted': '#737373',
        '--border': 'rgba(255, 255, 255, 0.12)',
        '--accent': '#d4d4d4',
        '--accent-hover': '#ffffff',
        '--cyan': '#e5e5e5',
        '--purple': '#a3a3a3',
        '--magenta': '#737373',
        '--green': '#d4d4d4',
        '--gold': '#a3a3a3',
        '--red': '#ef4444',
        '--plasma-cyan': '#ffffff',
        '--plasma-purple': '#888888',
        '--plasma-magenta': '#444444',
        '--plasma-green': '#cccccc',
        '--plasma-gold': '#aaaaaa',
        '--plasma-red': '#ff3333',
        '--bg-void': '#0a0a0a',
        '--bg-glass': 'rgba(20, 20, 20, 0.7)',
        '--bg-glass-heavy': 'rgba(30, 30, 30, 0.9)',
        '--border-nebula': 'rgba(255, 255, 255, 0.08)',
        '--border-flare': 'rgba(255, 255, 255, 0.20)'
      },
      cosmos: {
        '--bg-primary': '#090318',
        '--bg-secondary': '#100626',
        '--bg-tertiary': '#190b38',
        '--bg-elevated': '#23114a',
        '--bg-hover': 'rgba(185, 103, 255, 0.10)',
        '--text-primary': '#f5f3ff',
        '--text-secondary': '#c4b5fd',
        '--text-muted': '#7c6ba3',
        '--border': 'rgba(185, 103, 255, 0.20)',
        '--accent': '#9333ea',
        '--accent-hover': '#b967ff',
        '--cyan': '#b967ff',
        '--purple': '#c084fc',
        '--magenta': '#e040fb',
        '--green': '#d4af37',
        '--gold': '#ffd700',
        '--red': '#f87171',
        '--plasma-cyan': '#b967ff',
        '--plasma-purple': '#ffd700',
        '--plasma-magenta': '#e040fb',
        '--plasma-green': '#d4af37',
        '--plasma-gold': '#ffd700',
        '--plasma-red': '#ff3e3e',
        '--bg-void': '#05010f',
        '--bg-glass': 'rgba(18, 6, 42, 0.65)',
        '--bg-glass-heavy': 'rgba(22, 8, 52, 0.90)',
        '--border-nebula': 'rgba(185, 103, 255, 0.08)',
        '--border-flare': 'rgba(185, 103, 255, 0.24)'
      },
      matrix: {
        '--bg-primary': '#020802',
        '--bg-secondary': '#051105',
        '--bg-tertiary': '#091b09',
        '--bg-elevated': '#0d260d',
        '--bg-hover': 'rgba(0, 255, 65, 0.10)',
        '--text-primary': '#d8ffe0',
        '--text-secondary': '#4ade80',
        '--text-muted': '#22753b',
        '--border': 'rgba(0, 255, 65, 0.22)',
        '--accent': '#00cc33',
        '--accent-hover': '#00ff41',
        '--cyan': '#00ff41',
        '--purple': '#00cc33',
        '--magenta': '#39ff14',
        '--green': '#00ff41',
        '--gold': '#84cc16',
        '--red': '#ff3333',
        '--plasma-cyan': '#00ff41',
        '--plasma-purple': '#00cc33',
        '--plasma-magenta': '#00ff41',
        '--plasma-green': '#00ff41',
        '--plasma-gold': '#00cc33',
        '--plasma-red': '#ff3333',
        '--bg-void': '#000300',
        '--bg-glass': 'rgba(0, 12, 0, 0.75)',
        '--bg-glass-heavy': 'rgba(0, 16, 0, 0.92)',
        '--border-nebula': 'rgba(0, 255, 65, 0.10)',
        '--border-flare': 'rgba(0, 255, 65, 0.28)'
      },
      retro: {
        '--bg-primary': '#060c06',
        '--bg-secondary': '#0b150b',
        '--bg-tertiary': '#102010',
        '--bg-elevated': '#162b16',
        '--bg-hover': 'rgba(51, 255, 102, 0.12)',
        '--text-primary': '#33ff66',
        '--text-secondary': '#22cc55',
        '--text-muted': '#188838',
        '--border': 'rgba(51, 255, 102, 0.30)',
        '--accent': '#22cc55',
        '--accent-hover': '#33ff66',
        '--cyan': '#33ff66',
        '--purple': '#ffb000',
        '--magenta': '#ff9900',
        '--green': '#33ff66',
        '--gold': '#ffb000',
        '--red': '#ff4444',
        '--font-ui': "'JetBrains Mono', 'Courier New', monospace",
        '--plasma-cyan': '#33ff66',
        '--plasma-purple': '#ffb000',
        '--plasma-magenta': '#33ff66',
        '--plasma-green': '#33ff66',
        '--plasma-gold': '#ffb000',
        '--plasma-red': '#ff4444',
        '--bg-void': '#040804',
        '--bg-glass': 'rgba(6, 16, 6, 0.85)',
        '--bg-glass-heavy': 'rgba(10, 24, 10, 0.95)',
        '--border-nebula': 'rgba(51, 255, 102, 0.18)',
        '--border-flare': 'rgba(51, 255, 102, 0.40)'
      },
      light: {
        '--bg-primary': '#f8fafc',
        '--bg-secondary': '#ffffff',
        '--bg-tertiary': '#f1f5f9',
        '--bg-elevated': '#ffffff',
        '--bg-hover': 'rgba(15, 23, 42, 0.05)',
        '--text-primary': '#0f172a',
        '--text-secondary': '#475569',
        '--text-muted': '#64748b',
        '--border': 'rgba(15, 23, 42, 0.12)',
        '--accent': '#4f46e5',
        '--accent-hover': '#6366f1',
        '--cyan': '#0284c7',
        '--purple': '#7c3aed',
        '--magenta': '#db2777',
        '--green': '#16a34a',
        '--gold': '#d97706',
        '--red': '#dc2626',
        '--plasma-cyan': '#0284c7',
        '--plasma-purple': '#7c3aed',
        '--plasma-magenta': '#db2777',
        '--plasma-green': '#16a34a',
        '--plasma-gold': '#d97706',
        '--plasma-red': '#dc2626',
        '--bg-void': '#f8fafc',
        '--bg-glass': 'rgba(255, 255, 255, 0.85)',
        '--bg-glass-heavy': 'rgba(241, 245, 249, 0.95)',
        '--border-nebula': 'rgba(15, 23, 42, 0.08)',
        '--border-flare': 'rgba(15, 23, 42, 0.16)',
        '--text-header': '#0f172a',
        '--bg-terminal': '#0f172a'
      }
    };
  }

  init() {
    this.load();
  }

  getInitialState() {
    return {
      version: 2,
      theme: "neon",
      components: [],
      cssOverrides: [],
      responsiveRules: [],
      selfLearning: {
        componentStats: {}, // componentId -> { clicks: 0, lastClicked: 0, score: 0 }
        deletions: [],      // array of { type, label, action, deletedAt }
        recentCommands: [], // array of commands executed (terminal)
        proposals: [],      // array of { id, type, zone, props, reason, status }
        agentPrompts: {},   // agentId -> evolvedSystemPrompt (string)
        preferences: {      // learned user habits
          favoredThemes: {}, // themeName -> selectCount
          activeHours: {},   // hour -> count
          lastOptimization: 0
        },
        logs: []            // self-learning event history
      }
    };
  }

  async load() {
    try {
      const response = await window.ElectronAgent.loadUiState();
      if (response && response.content) {
        this.state = JSON.parse(response.content);
        // Guarantee backwards compatibility for self-learning fields
        if (!this.state.selfLearning) {
          this.state.selfLearning = this.getInitialState().selfLearning;
        }
        console.log('[UIManager] State loaded:', this.state);
      } else {
        this.state = this.getInitialState();
        console.log('[UIManager] State file empty or not found, using defaults.');
      }
    } catch (e) {
      console.warn('[UIManager] Failed to load ui-state.json:', e);
      this.state = this.getInitialState();
    }

    this.applyTheme(this.state.theme);
    this.applyCSSOverrides();
    this.applyResponsiveRules();
    this.renderAll();
  }

  async save() {
    try {
      const content = JSON.stringify(this.state, null, 2);
      await window.ElectronAgent.saveUiState(content);
      console.log('[UIManager] Saved ui-state.json');
    } catch (e) {
      console.error('[UIManager] Failed to save ui-state.json:', e);
    }
  }

  // byUser: the user built it by hand in the UI builder. Only such buttons run their
  // command without asking; anything the AI or self-learning made asks each time.
  addComponent(type, zone, props = {}, { byUser = false } = {}) {
    const id = props.id || `custom-${type}-${Date.now()}`;
    const component = { id, type, zone, props };
    if (byUser) component.userMade = true;
    
    // Check for duplicates
    const idx = this.state.components.findIndex(c => c.id === id);
    if (idx !== -1) {
      this.state.components[idx] = component;
    } else {
      this.state.components.push(component);
    }

    this.save();
    this.render(zone);
    this.refreshUIBuilder();
    return component;
  }

  // A UI-builder edit (byUser) shows the user every prop, so the result counts as
  // theirs; any other edit (AI, self-learning) drops that trust.
  editComponent(id, props = {}, { byUser = false } = {}) {
    const comp = this.state.components.find(c => c.id === id);
    if (comp) {
      // A UI-builder edit submits the whole props box, so it replaces the props: an
      // action the user deleted (or one an AI slipped in meanwhile) can't survive hidden.
      comp.props = byUser ? { ...props } : { ...comp.props, ...props };
      if (byUser) comp.userMade = true;
      else delete comp.userMade;
      this.save();
      this.render(comp.zone);
      this.refreshUIBuilder();
      return comp;
    }
    console.warn(`[UIManager] Component with ID ${id} not found.`);
    return null;
  }

  deleteComponent(id) {
    const idx = this.state.components.findIndex(c => c.id === id);
    if (idx !== -1) {
      const comp = this.state.components[idx];
      const zone = comp.zone;
      this.state.components.splice(idx, 1);
      this.registerDeletion(comp);
      this.save();
      this.render(zone);
      this.refreshUIBuilder();
      return true;
    }
    return false;
  }

  setTheme(name) {
    if (this.themes[name]) {
      this.state.theme = name;
      this.registerThemeSelection(name);
      this.save();
      this.applyTheme(name);
      this.refreshUIBuilder();
      return true;
    }
    return false;
  }

  // ─── Self-Learning and AI Self-Improvement System ─────────────────────────
  registerClick(componentId) {
    if (!this.state.selfLearning) this.state.selfLearning = this.getInitialState().selfLearning;
    const stats = this.state.selfLearning.componentStats || {};
    if (!stats[componentId]) {
      stats[componentId] = { clicks: 0, lastClicked: 0, score: 0 };
    }
    stats[componentId].clicks++;
    stats[componentId].lastClicked = Date.now();
    stats[componentId].score = 5 + (stats[componentId].clicks * 1.5);
    this.state.selfLearning.componentStats = stats;
    
    this.logSelfLearning(`Synergy increased for "${componentId}" to ${stats[componentId].score.toFixed(1)} based on click interaction.`);
    this.save();
    this.refreshEvolutionTab();
  }

  registerDeletion(comp) {
    if (!this.state.selfLearning) this.state.selfLearning = this.getInitialState().selfLearning;
    const deletions = this.state.selfLearning.deletions || [];
    deletions.push({
      id: comp.id,
      type: comp.type,
      label: comp.props?.label || comp.props?.content || '',
      action: comp.props?.action || '',
      deletedAt: Date.now()
    });
    // Persisted to localStorage on every save(); keep only the newest 50
    // (same cap as logs) so it can't grow without bound.
    if (deletions.length > 50) deletions.splice(0, deletions.length - 50);
    this.state.selfLearning.deletions = deletions;
    
    if (this.state.selfLearning.componentStats && this.state.selfLearning.componentStats[comp.id]) {
      delete this.state.selfLearning.componentStats[comp.id];
    }
    
    this.logSelfLearning(`Component deletion registered for "${comp.id}". AI will optimize future layout selections.`);
    this.save();
    this.refreshEvolutionTab();
  }

  registerCommand(cmd) {
    if (!cmd || typeof cmd !== 'string') return;
    if (!this.state.selfLearning) this.state.selfLearning = this.getInitialState().selfLearning;
    const recent = this.state.selfLearning.recentCommands || [];
    recent.push({ cmd: cmd.trim(), timestamp: Date.now() });
    
    if (recent.length > 30) recent.shift();
    this.state.selfLearning.recentCommands = recent;
    
    this.analyzeAndProposeUI();
    this.save();
    this.refreshEvolutionTab();
  }

  registerThemeSelection(themeName) {
    if (!this.state.selfLearning) this.state.selfLearning = this.getInitialState().selfLearning;
    if (!this.state.selfLearning.preferences) {
      this.state.selfLearning.preferences = { favoredThemes: {}, activeHours: {}, lastOptimization: 0 };
    }
    if (!this.state.selfLearning.preferences.favoredThemes) {
      this.state.selfLearning.preferences.favoredThemes = {};
    }
    
    const count = (this.state.selfLearning.preferences.favoredThemes[themeName] || 0) + 1;
    this.state.selfLearning.preferences.favoredThemes[themeName] = count;
    
    const hour = new Date().getHours();
    if (!this.state.selfLearning.preferences.activeHours) {
      this.state.selfLearning.preferences.activeHours = {};
    }
    this.state.selfLearning.preferences.activeHours[hour] = (this.state.selfLearning.preferences.activeHours[hour] || 0) + 1;
    
    this.save();
    this.refreshEvolutionTab();
  }

  logSelfLearning(text) {
    if (!this.state.selfLearning) this.state.selfLearning = this.getInitialState().selfLearning;
    const logs = this.state.selfLearning.logs || [];
    logs.push({ text, timestamp: Date.now() });
    if (logs.length > 50) logs.shift();
    this.state.selfLearning.logs = logs;
    console.log(`[SELF-LEARNING] ${text}`);
    this.showToast(`🧠 ${text}`, 'info', 2500);
  }

  analyzeAndProposeUI() {
    const recent = this.state.selfLearning.recentCommands || [];
    if (recent.length < 1) return;
    
    const counts = {};
    for (const r of recent) {
      counts[r.cmd] = (counts[r.cmd] || 0) + 1;
    }
    
    for (const [cmd, count] of Object.entries(counts)) {
      if (cmd.length < 3 || cmd.startsWith('/') || cmd === 'clear') continue;
      
      const exists = this.state.components.some(c => c.props?.action === cmd);
      if (exists) continue;
      
      if (!this.state.selfLearning.proposals) this.state.selfLearning.proposals = [];
      const hasProposal = this.state.selfLearning.proposals.some(p => p.props?.action === cmd);
      
      if (hasProposal) {
        if (count >= 3) {
          const proposalIdx = this.state.selfLearning.proposals.findIndex(p => p.props?.action === cmd && p.status === 'pending');
          if (proposalIdx !== -1) {
            const prop = this.state.selfLearning.proposals[proposalIdx];
            prop.status = 'applied';
            this.addComponent(prop.type, prop.zone, { ...prop.props, id: prop.id });
            this.logSelfLearning(`Self-Mod: Auto-injected button shortcut for "${cmd}" (used ${count}x).`);
          }
        }
        continue;
      }
      
      const id = `auto-cmd-${Math.random().toString(36).substr(2, 5)}`;
      let label = cmd;
      if (cmd.startsWith('npm run ')) {
        label = cmd.replace('npm run ', 'NPM: ').toUpperCase();
      } else {
        label = `RUN: ${cmd.split(' ')[0].toUpperCase()}`;
      }
      
      const proposal = {
        id,
        type: 'button',
        zone: 'console-top',
        props: {
          id,
          label,
          action: cmd,
          backgroundColor: 'rgba(0, 242, 254, 0.1)',
          textColor: 'var(--plasma-cyan)',
          borderColor: 'var(--plasma-cyan)',
          icon: 'rocket'
        },
        reason: `Command "${cmd}" run ${count} times. Suggested UI shortcut.`,
        status: 'pending',
        createdAt: Date.now()
      };
      
      this.state.selfLearning.proposals.push(proposal);
      this.logSelfLearning(`Pattern detected: Proposed a custom UI button for "${cmd}".`);
    }
  }

  evolveAgentPrompt(agentId, prompt) {
    if (!this.state.selfLearning) this.state.selfLearning = this.getInitialState().selfLearning;
    if (!this.state.selfLearning.agentPrompts) this.state.selfLearning.agentPrompts = {};
    
    this.state.selfLearning.agentPrompts[agentId] = prompt;
    this.logSelfLearning(`Neural patterns for "${agentId.toUpperCase()}" updated with evolved prompt directions.`);
    this.save();
    this.refreshEvolutionTab();
  }
  
  getEvolvedPrompt(agentId, defaultPrompt) {
    if (this.state?.selfLearning?.agentPrompts && this.state.selfLearning.agentPrompts[agentId]) {
      return this.state.selfLearning.agentPrompts[agentId];
    }
    return defaultPrompt;
  }

  applyProposal(proposalId) {
    if (!this.state.selfLearning?.proposals) return false;
    const prop = this.state.selfLearning.proposals.find(p => p.id === proposalId);
    if (prop && prop.status === 'pending') {
      prop.status = 'applied';
      this.addComponent(prop.type, prop.zone, { ...prop.props, id: prop.id });
      this.logSelfLearning(`Manually accepted UI proposal: "${prop.props.label}".`);
      return true;
    }
    return false;
  }

  ignoreProposal(proposalId) {
    if (!this.state.selfLearning?.proposals) return false;
    const prop = this.state.selfLearning.proposals.find(p => p.id === proposalId);
    if (prop && prop.status === 'pending') {
      prop.status = 'ignored';
      this.logSelfLearning(`Ignored UI proposal: "${prop.props.label}".`);
      this.save();
      this.refreshEvolutionTab();
      return true;
    }
    return false;
  }

  refreshEvolutionTab() {
    window.dispatchEvent(new CustomEvent('self-learning-updated'));
  }

  clearThemeBlockingStyles() {
    // Remove ad-hoc [CSS:] style tags that override background/color across the whole page.
    document.querySelectorAll('style[data-jarrod-css="1"]').forEach((el) => el.remove());
    // Drop persistent cssOverrides targeting root/html/body/* so theme switches always take effect cleanly.
    if (Array.isArray(this.state.cssOverrides) && this.state.cssOverrides.length) {
      const before = this.state.cssOverrides.length;
      this.state.cssOverrides = this.state.cssOverrides.filter((o) => {
        const sel = String(o.selector || '').trim().toLowerCase();
        return !/^(?::root|html|body|\*|html\s*,\s*body|body\s*,\s*html)$/.test(sel);
      });
      if (this.state.cssOverrides.length !== before) {
        this.applyCSSOverrides();
        this.save();
      }
    }
  }

  applyTheme(name) {
    const aliases = { '90s': 'retro', '90s-retro': 'retro', terminal: 'retro', crt: 'retro', dark: 'neon' };
    const resolved = aliases[name] || name;
    const themeVars = this.themes[resolved] || this.themes.neon;
    let styleTag = document.getElementById('theme-vars');
    if (!styleTag) {
      styleTag = document.createElement('style');
      styleTag.id = 'theme-vars';
      document.head.appendChild(styleTag);
    }

    let css = ':root {\n';
    for (const [key, value] of Object.entries(themeVars)) {
      css += `  ${key}: ${value} !important;\n`;
    }
    css += '}';
    styleTag.textContent = css;

    if (document.body) {
      if (resolved === 'light') {
        document.body.classList.add('light-mode');
      } else {
        document.body.classList.remove('light-mode');
      }
      document.body.dataset.theme = resolved;
    }

    // Dispatch theme change event
    window.dispatchEvent(new CustomEvent('ui-theme-changed', { detail: { theme: resolved } }));
    console.log(`[UIManager] Applied theme: ${resolved}`);
  }

  addCSSOverride(selector, rules, priority = 1) {
    const override = { selector, rules, priority };
    const idx = this.state.cssOverrides.findIndex(o => o.selector === selector);
    if (idx !== -1) {
      this.state.cssOverrides[idx] = override;
    } else {
      this.state.cssOverrides.push(override);
    }
    this.save();
    this.applyCSSOverrides();
    this.refreshUIBuilder();
  }

  applyCSSOverrides() {
    let styleTag = document.getElementById('ui-css-overrides');
    if (!styleTag) {
      styleTag = document.createElement('style');
      styleTag.id = 'ui-css-overrides';
      document.head.appendChild(styleTag);
    }

    const sorted = [...this.state.cssOverrides].sort((a, b) => (a.priority || 0) - (b.priority || 0));
    let css = '';
    for (const override of sorted) {
      if (override.selector.startsWith('/*') || !override.selector.trim()) {
        css += `${override.rules}\n`;
      } else {
        css += `${override.selector} {\n`;
        if (typeof override.rules === 'string') {
          css += `  ${override.rules}\n`;
        } else {
          for (const [prop, val] of Object.entries(override.rules)) {
            css += `  ${prop}: ${val} !important;\n`;
          }
        }
        css += '}\n';
      }
    }
    styleTag.textContent = css;
  }

  addResponsiveRule(breakpoint, rules) {
    const rule = { breakpoint, rules };
    const idx = this.state.responsiveRules.findIndex(r => r.breakpoint === breakpoint);
    if (idx !== -1) {
      this.state.responsiveRules[idx] = rule;
    } else {
      this.state.responsiveRules.push(rule);
    }
    this.save();
    this.applyResponsiveRules();
    this.refreshUIBuilder();
  }

  applyResponsiveRules() {
    let styleTag = document.getElementById('ui-responsive-rules');
    if (!styleTag) {
      styleTag = document.createElement('style');
      styleTag.id = 'ui-responsive-rules';
      document.head.appendChild(styleTag);
    }

    let css = '';
    for (const rule of this.state.responsiveRules) {
      css += `@media (max-width: ${rule.breakpoint}) {\n`;
      if (typeof rule.rules === 'string') {
        css += `  ${rule.rules}\n`;
      } else {
        for (const [selector, declarations] of Object.entries(rule.rules)) {
          css += `  ${selector} {\n`;
          if (typeof declarations === 'string') {
            css += `    ${declarations}\n`;
          } else {
            for (const [prop, val] of Object.entries(declarations)) {
              css += `    ${prop}: ${val} !important;\n`;
            }
          }
          css += `  }\n`;
        }
      }
      css += '}\n';
    }
    styleTag.textContent = css;
  }

  // ─── Toast Notification System ──────────────────────────────────────────────
  showToast(message, type = 'info', duration = 4000) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
    const toast = document.createElement('div');
    toast.className = `toast-notification toast-${type}`;
    toast.innerHTML = `<span class="toast-icon">${icons[type] || 'ℹ️'}</span><span>${uiEsc(message)}</span>`;

    toast.onclick = () => this._dismissToast(toast);
    container.appendChild(toast);

    setTimeout(() => this._dismissToast(toast), duration);
    return toast;
  }

  _dismissToast(toast) {
    if (toast && toast.classList) {
      toast.classList.add('toast-hiding');
    }
    setTimeout(() => {
      if (toast && typeof toast.remove === 'function') {
        toast.remove();
      }
    }, 350);
  }

  // ─── Command Palette ─────────────────────────────────────────────────────────
  openCommandPalette() {
    const overlay = document.getElementById('cmd-palette-overlay');
    const input = document.getElementById('cmd-palette-input');
    if (overlay) {
      overlay.classList.remove('hidden');
      if (input) { input.value = ''; input.focus(); }
      this._buildCmdResults('');
    }
  }

  // Arrow keys move the highlighted command; Enter runs it.
  paletteKey(e) {
    const items = [...document.querySelectorAll('#cmd-palette-results .cmd-item')];
    if (!items.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const n = items.length;
      this._cmdSelected = ((this._cmdSelected || 0) + (e.key === 'ArrowDown' ? 1 : n - 1)) % n;
      items.forEach((el, i) => el.classList.toggle('selected', i === this._cmdSelected));
      items[this._cmdSelected].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      items[Math.min(this._cmdSelected || 0, items.length - 1)].click();
    }
  }

  closeCommandPalette() {
    const overlay = document.getElementById('cmd-palette-overlay');
    if (overlay) overlay.classList.add('hidden');
  }

  _buildCmdResults(query) {
    const resultsEl = document.getElementById('cmd-palette-results');
    if (!resultsEl) return;

    const cmds = [
      { icon: '🎨', label: '/theme neon', hint: 'Switch to Neon theme', action: () => this.setTheme('neon') },
      { icon: '🌿', label: '/theme aurora', hint: 'Switch to Aurora theme', action: () => this.setTheme('aurora') },
      { icon: '🔥', label: '/theme magma', hint: 'Switch to Magma theme', action: () => this.setTheme('magma') },
      { icon: '🌊', label: '/theme deepsea', hint: 'Switch to Deepsea theme', action: () => this.setTheme('deepsea') },
      { icon: '◻', label: '/theme mono', hint: 'Switch to Monochrome theme', action: () => this.setTheme('mono') },
      { icon: '🪐', label: '/theme cosmos', hint: 'Switch to Cosmos theme', action: () => this.setTheme('cosmos') },
      { icon: '💚', label: '/theme matrix', hint: 'Switch to Matrix theme', action: () => this.setTheme('matrix') },
      { icon: '💾', label: '/theme retro', hint: 'Switch to Retro 90s terminal theme', action: () => this.setTheme('retro') },
      { icon: '☀️', label: '/theme light', hint: 'Switch to Light theme', action: () => this.setTheme('light') },
      { icon: '💻', label: '/switch console', hint: 'Open Console tab', action: () => window.dispatchEvent(new CustomEvent('cmd-switch-tab', { detail: 'logs' })) },
      { icon: '🧠', label: '/switch neural', hint: 'Open Neural Map tab', action: () => window.dispatchEvent(new CustomEvent('cmd-switch-tab', { detail: 'neural' })) },
      { icon: '📊', label: '/switch metrics', hint: 'Open Metrics tab', action: () => window.dispatchEvent(new CustomEvent('cmd-switch-tab', { detail: 'metrics' })) },
      { icon: '🤖', label: '/switch ai', hint: 'Open AI Neural tab', action: () => window.dispatchEvent(new CustomEvent('cmd-switch-tab', { detail: 'ai' })) },
      { icon: '🎨', label: '/switch builder', hint: 'Open UI Builder tab', action: () => window.dispatchEvent(new CustomEvent('cmd-switch-tab', { detail: 'uibuilder' })) },
      { icon: '🔄', label: '/reload', hint: 'Hot reload the interface', action: () => window.dispatchEvent(new CustomEvent('cmd-reload')) },
      { icon: '🔄', label: '/sync', hint: 'Sync workspace assets', action: () => window.dispatchEvent(new CustomEvent('cmd-sync')) },
      { icon: '⚡', label: '/watch on', hint: 'Enable workspace watcher', action: () => window.ElectronAgent.startWatcher() },
      { icon: '🔍', label: '/google', hint: 'Focus Google Search bar (Ctrl+G)', action: () => {
        const input = document.getElementById("google-search-input");
        if (input) { input.focus(); input.select(); }
      } },
      { icon: '⏸', label: '/watch off', hint: 'Disable workspace watcher', action: () => window.ElectronAgent.stopWatcher() },
    ];

    const q = query.toLowerCase().replace(/^\//,'');
    if (q.startsWith("google ") || q.startsWith("search ")) {
      const searchTerms = query.replace(/^(\/)?(google|search)\s+/i, "");
      if (searchTerms) {
        cmds.unshift({
          icon: "🔍",
          label: `Search Google: "${searchTerms}"`,
          hint: "Press Enter to search Google",
          action: () => {
            const url = `https://www.google.com/search?q=${encodeURIComponent(searchTerms)}`;
            if (window.ElectronAgent?.openExternalUrl) {
              window.ElectronAgent.openExternalUrl(url);
            } else {
              window.open(url, "_blank");
            }
          }
        });
      }
    }
    const filtered = q ? cmds.filter(c => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)) : cmds;

    resultsEl.innerHTML = '';
    filtered.slice(0, 10).forEach((cmd, idx) => {
      const item = document.createElement('div');
      item.className = 'cmd-item' + (idx === 0 ? ' selected' : '');
      item.setAttribute('role', 'option');
      item.innerHTML = `<span class="cmd-item-icon">${uiEsc(cmd.icon)}</span><span class="cmd-item-label">${uiEsc(cmd.label)}</span><span class="cmd-item-hint">${uiEsc(cmd.hint)}</span>`;
      item.onclick = () => { cmd.action(); this.closeCommandPalette(); this.showToast(`Executed: ${cmd.label}`, 'success', 2000); };
      resultsEl.appendChild(item);
    });
    this._cmdSelected = 0;

    if (filtered.length === 0) {
      resultsEl.innerHTML = '<div style="padding:20px; text-align:center; color:#475569; font-size:13px;">No commands found. Try /theme, /switch, /reload</div>';
    }
  }

  // ─── Zone Rendering ───────────────────────────────────────────────────────────
  renderAll() {
    const zones = ['header-left', 'header-right', 'sidebar-top', 'sidebar-bottom', 'config-panel', 'console-top', 'ai-toolbar', 'custom-panel'];
    for (const zone of zones) {
      this.render(zone);
    }
  }

  render(zoneId) {
    const container = document.getElementById(`zone-${zoneId}`);
    if (!container) return;
    // Remove only previously rendered UI Builder components so static forms (e.g. #zone-config-panel,
    // #zone-ai-toolbar) are never wiped out on hydration or reset.
    if (typeof container.querySelectorAll === 'function') {
      container.querySelectorAll('.ui-component').forEach((node) => node.remove());
    } else {
      container.innerHTML = '';
    }

    const components = this.state.components.filter(c => c.zone === zoneId);
    for (const comp of components) {
      const el = this.createComponentElement(comp);
      if (el) {
        container.appendChild(el);
      }
    }
  }

  destroy(zoneId) {
    const container = document.getElementById(`zone-${zoneId}`);
    if (container) {
      container.innerHTML = '';
    }
  }

  createComponentElement(comp) {
    const { id, type, props } = comp;
    let el = null;

    if (type === 'button') {
      el = document.createElement('button');
      el.className = 'ui-component ui-btn btn-action';
      el.id = `ui-${id}`;
      el.textContent = props.label || 'Button';
      if (props.icon) {
        const iconSpan = document.createElement('span');
        iconSpan.textContent = this.getIconChar(props.icon);
        el.prepend(iconSpan);
      }
      this.applyStyles(el, props);

      if (props.action) {
        el.onclick = () => {
          this.registerClick(id);
          this.handleAction(props.action, comp.userMade === true);
        };
      }
    } else if (type === 'text') {
      el = document.createElement('div');
      el.className = 'ui-component ui-text';
      el.id = `ui-${id}`;
      el.textContent = props.content || '';
      this.applyStyles(el, props);
    } else if (type === 'color') {
      el = document.createElement('div');
      el.className = 'ui-component ui-color';
      el.id = `ui-${id}`;
      el.style.display = 'flex';
      el.style.alignItems = 'center';
      el.style.gap = '8px';
      el.style.fontSize = '12px';
      
      const span = document.createElement('span');
      span.textContent = props.label || 'Accent';
      
      const input = document.createElement('input');
      input.type = 'color';
      input.value = props.color || '#00f2fe';
      input.style.border = 'none';
      input.style.background = 'none';
      input.style.cursor = 'pointer';
      
      input.onchange = (e) => {
        const newColor = e.target.value;
        this.editComponent(id, { color: newColor });
        if (props.cssVariable) {
          document.documentElement.style.setProperty(props.cssVariable, newColor, 'important');
        }
      };
      
      el.appendChild(span);
      el.appendChild(input);
      this.applyStyles(el, props);
    } else if (type === 'icon') {
      el = document.createElement('div');
      el.className = 'ui-component ui-icon';
      el.id = `ui-${id}`;
      if (props.tooltip) el.title = props.tooltip;
      
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.style.width = props.size || '20px';
      svg.style.height = props.size || '20px';
      svg.style.fill = props.color || 'currentColor';
      svg.style.transition = 'transform 0.3s';
      if (props.rotation) svg.style.transform = `rotate(${props.rotation})`;
      
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', props.svgPath || 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z');
      
      svg.appendChild(path);
      el.appendChild(svg);
      this.applyStyles(el, props);
    }

    return el;
  }

  applyStyles(el, props) {
    const styleProps = {
      backgroundColor: 'background-color',
      textColor: 'color',
      color: 'color',
      borderColor: 'border-color',
      boxShadow: 'box-shadow',
      fontSize: 'font-size',
      fontWeight: 'font-weight',
      fontFamily: 'font-family',
      letterSpacing: 'letter-spacing',
      width: 'width',
      height: 'height',
      borderRadius: 'border-radius',
      textAlign: 'text-align',
      textShadow: 'text-shadow',
      opacity: 'opacity'
    };

    for (const [propName, cssName] of Object.entries(styleProps)) {
      if (props[propName] !== undefined) {
        el.style.setProperty(cssName, props[propName], 'important');
      }
    }
  }

  getIconChar(iconName) {
    const icons = {
      rocket: '🚀',
      git: '🐙',
      sync: '🔄',
      check: '✅',
      warning: '⚠️',
      play: '▶',
      stop: '■',
      gear: '⚙️',
      brush: '🎨',
      star: '⭐'
    };
    return icons[iconName] || '✨';
  }

  async handleAction(action, userMade = false) {
    action = String(action);
    console.log(`[UIManager] Action triggered: ${action}`);
    if (action === 'hot-reload') {
      window.ElectronAgent.reloadControlCenter();
      return;
    }
    if (!userMade) {
      const command = action === 'run-deploy' ? "the workspace's build command"
        : action.startsWith('npm-run-') ? `npm run ${action.slice('npm-run-'.length)}`
        : action;
      if (!(await approveAiAction('ui-command', command))) return;
    }
    if (action === 'run-deploy') {
      window.ElectronAgent.runWorkspaceCommand('build');
    } else if (action.startsWith('npm-run-')) {
      const script = action.replace('npm-run-', '');
      window.ElectronAgent.runPackageScript(script);
    } else {
      window.ElectronAgent.executeCliCommand(action);
    }
  }

  refreshUIBuilder() {
    const builder = document.getElementById('ui-builder-component-list');
    if (builder) {
      this.renderUIBuilderList();
    }
  }

  renderUIBuilderList() {
    const listContainer = document.getElementById('ui-builder-component-list');
    if (!listContainer) return;
    listContainer.innerHTML = '';

    if (this.state.components.length === 0) {
      listContainer.innerHTML = '<div style="color:#64748b; font-style:italic;">No custom UI components created yet.</div>';
      return;
    }

    for (const comp of this.state.components) {
      const row = document.createElement('div');
      row.className = 'ui-builder-row';
      row.style.display = 'flex';
      row.style.justifyContent = 'space-between';
      row.style.alignItems = 'center';
      row.style.padding = '12px';
      row.style.background = 'rgba(255,255,255,0.02)';
      row.style.border = '1px solid rgba(255,255,255,0.05)';
      row.style.borderRadius = '8px';
      row.style.marginBottom = '8px';

      const info = document.createElement('div');
      info.innerHTML = `
        <div style="font-weight:900; color:var(--plasma-cyan);">${uiEsc(comp.id)}</div>
        <div style="font-size:11px; color:#64748b;">Type: ${uiEsc(comp.type)} | Zone: ${uiEsc(comp.zone)}</div>
      `;

      const actions = document.createElement('div');
      actions.style.display = 'flex';
      actions.style.gap = '8px';

      const btnEdit = document.createElement('button');
      btnEdit.className = 'btn btn-cyan';
      btnEdit.textContent = '✏️';
      btnEdit.onclick = () => this.openEditModal(comp);

      const btnDelete = document.createElement('button');
      btnDelete.className = 'btn btn-red';
      btnDelete.textContent = '🗑️';
      btnDelete.onclick = () => this.deleteComponent(comp.id);

      actions.appendChild(btnEdit);
      actions.appendChild(btnDelete);
      row.appendChild(info);
      row.appendChild(actions);
      listContainer.appendChild(row);
    }
  }

  openEditModal(comp) {
    const labelInput = document.getElementById('uib-add-label');
    const zoneSelect = document.getElementById('uib-add-zone');
    const typeSelect = document.getElementById('uib-add-type');
    const propsInput = document.getElementById('uib-add-props');
    const editIdInput = document.getElementById('uib-edit-id');

    if (labelInput && zoneSelect && typeSelect && propsInput && editIdInput) {
      editIdInput.value = comp.id;
      zoneSelect.value = comp.zone;
      typeSelect.value = comp.type;
      
      const editProps = { ...comp.props };
      delete editProps.id;
      labelInput.value = editProps.label || editProps.content || '';
      propsInput.value = JSON.stringify(editProps, null, 2);
      
      const submitBtn = document.getElementById('uib-btn-submit');
      if (submitBtn) submitBtn.textContent = 'UPDATE COMPONENT';
      const cancelBtn = document.getElementById('uib-btn-cancel-edit');
      if (cancelBtn) { cancelBtn.classList.remove('hidden'); cancelBtn.style.display = 'inline-block'; }
    }
  }

  resetAll() {
    this.state.components = [];
    this.state.cssOverrides = [];
    this.state.responsiveRules = [];
    this.state.theme = "neon";
    this.save();
    this.applyTheme("neon");
    this.applyCSSOverrides();
    this.applyResponsiveRules();
    this.renderAll();
    this.refreshUIBuilder();
  }
}

// Global instance
window.uiManager = new UIManager();
