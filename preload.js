const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('ElectronAgent', {
  homeDir: (typeof process !== 'undefined' && process.env && (process.env.HOME || process.env.USERPROFILE)) || '',
  // ── Watcher controls ──────────────────────────────────────────────────────
  startWatcher: () => ipcRenderer.send('start-watcher'),
  stopWatcher: () => ipcRenderer.send('stop-watcher'),

  // ── Build actions ─────────────────────────────────────────────────────────
  runSync: () => ipcRenderer.send('run-sync'),
  runAndroidBuild: () => ipcRenderer.send('run-android-build'),
  runIosBuild: () => ipcRenderer.send('run-ios-build'),
  runMacBuild: () => ipcRenderer.send('run-mac-build'),
  runAllBuild: () => ipcRenderer.send('run-all-build'),
  stopBuild: () => ipcRenderer.send('stop-build'),
  runWorkspaceCommand: (commandId) => ipcRenderer.send('run-workspace-cmd', commandId),

  // ── App launch ────────────────────────────────────────────────────────────
  startProjectApp: () => ipcRenderer.send('start-project-app'),
  autoStartProjectApp: () => ipcRenderer.send('auto-start-project-app'),
  stopProjectApp: () => ipcRenderer.send('stop-project-app'),
  restartProjectApp: () => ipcRenderer.send('restart-project-app'),

  // ── Filesystem openers ────────────────────────────────────────────────────
  openInstallersDir: () => ipcRenderer.send('open-installers-dir'),
  openWorkspaceDir: () => ipcRenderer.send('open-workspace-dir'),
  openChatLog: () => ipcRenderer.send('open-chat-log'),

  // ── File uploads ──────────────────────────────────────────────────────────
  uploadApk: () => ipcRenderer.invoke('upload-apk'),
  uploadIpa: () => ipcRenderer.invoke('upload-ipa'),
  uploadDmg: () => ipcRenderer.invoke('upload-dmg'),
  uploadWorkspace: () => ipcRenderer.invoke('upload-workspace'),
  shareConfiguredFile: (relativePath, mimeType) => ipcRenderer.invoke('share-configured-file', relativePath, mimeType),
  shareSelectedFile: () => ipcRenderer.invoke('share-selected-file'),

  // ── Workspace management ──────────────────────────────────────────────────
  selectWorkspace: () => ipcRenderer.invoke('select-workspace'),
  createNewProject: () => ipcRenderer.invoke('create-new-project'),
  changeWorkspacePath: (path) => ipcRenderer.invoke('change-workspace-path', path),
  saveConfig: (config) => ipcRenderer.invoke('save-config', config),
  createInternalProjectFolder: (folderName) => ipcRenderer.invoke('create-internal-project-folder', folderName),
  bootstrapProject: (template, targetPath) => ipcRenderer.invoke('bootstrap-project', { template, targetPath }),

  // ── Terminal CLI ──────────────────────────────────────────────────────────
  executeCliCommand: (cmdString) => ipcRenderer.invoke('execute-cli-command', cmdString),
  confirmAiAction: (kind, detail, filePath) => ipcRenderer.invoke('confirm-ai-action', { kind, detail, filePath }),
  stopCliCommand: () => ipcRenderer.send('stop-cli-command'),

  // ── Git ───────────────────────────────────────────────────────────────────
  getGitStatus: () => ipcRenderer.invoke('git-get-status'),
  gitCommit: (message) => ipcRenderer.invoke('git-commit-changes', message),
  gitPush: () => ipcRenderer.invoke('git-push'),
  gitMerge: (branchName) => ipcRenderer.invoke('git-merge', branchName),

  // ── System Diagnostics ────────────────────────────────────────────────────
  checkDiagnostics: () => ipcRenderer.invoke('check-system-diagnostics'),
  getSystemMetrics: () => ipcRenderer.invoke('get-system-metrics'),

  // ── Task Runner ───────────────────────────────────────────────────────────
  getPackageScripts: () => ipcRenderer.invoke('get-package-scripts'),
  runPackageScript: (name) => ipcRenderer.send('run-package-script', name),
  stopPackageScript: (name) => ipcRenderer.send('stop-package-script', name),

  // ── AI Chat ───────────────────────────────────────────────────────────────
  getConnections: () => ipcRenderer.invoke('get-connections'),
  // A real phone notification (Termux, or a linked phone). Resolves true when it was shown.
  notifyDevice: (title, body) => ipcRenderer.invoke('notify-device', title, body),
  webSearch: (query) => ipcRenderer.invoke('web-search', query),
  addReminder: (when, message) => ipcRenderer.invoke('reminder-add', when, message),
  listReminders: () => ipcRenderer.invoke('reminder-list'),
  cancelReminder: (id) => ipcRenderer.invoke('reminder-cancel', id),
  // ── Downloads (downloads.js): folders under the downloads folder, progress events ──
  downloadsInfo: () => ipcRenderer.invoke('downloads-info'),
  listDownloads: () => ipcRenderer.invoke('downloads-list'),
  startDownload: (url, folder, name) => ipcRenderer.invoke('downloads-start', url, folder, name),
  cancelDownload: (id) => ipcRenderer.invoke('downloads-cancel', id),
  clearDownloads: () => ipcRenderer.invoke('downloads-clear'),
  listDownloadFolder: (folder) => ipcRenderer.invoke('downloads-folder-list', folder),
  createDownloadFolder: (folder) => ipcRenderer.invoke('downloads-folder-create', folder),
  revealDownloadFolder: (folder) => ipcRenderer.invoke('downloads-folder-reveal', folder),
  onDownloadUpdate: (callback) => {
    const subscription = (_event, item) => callback(item);
    ipcRenderer.on('download-update', subscription);
    return () => ipcRenderer.removeListener('download-update', subscription);
  },
  readUrl: (url) => ipcRenderer.invoke('read-url', url),
  takeScreenshot: () => ipcRenderer.invoke('take-screenshot'),
  readImageFile: (p) => ipcRenderer.invoke('read-image-file', p),
  listScreenshots: () => ipcRenderer.invoke('list-screenshots'),
  aiReadFile: (p) => ipcRenderer.invoke('ai-read-file', p),
  askAI: (prompt, history, sysPrompt, contextImages, agent) => ipcRenderer.invoke('ai-chat-prompt', { prompt, history, sysPrompt, contextImages, agent }),
  cancelAi: () => ipcRenderer.send('cancel-ai-request'),
  onAiChunk: (callback) => {
    const subscription = (_event, data) => callback(data);
    ipcRenderer.on('ai-chunk', subscription);
    return () => ipcRenderer.removeListener('ai-chunk', subscription);
  },
  saveContextFiles: (paths) => ipcRenderer.invoke('save-context-files', paths),
  readWorkspaceFile: (relativePath) => ipcRenderer.invoke('read-workspace-file', relativePath),
  listWorkspaceFiles: () => ipcRenderer.invoke('list-workspace-files'),
  writeWorkspaceFile: (relativePath, content) => {
    if (typeof relativePath === 'object' && relativePath !== null) {
      return ipcRenderer.invoke('write-workspace-file', relativePath);
    }
    return ipcRenderer.invoke('write-workspace-file', { relativePath, content });
  },
  readFileDialog: () => ipcRenderer.invoke('read-file-dialog'),
  reloadControlCenter: () => ipcRenderer.invoke('reload-control-center'),
  injectStyle: (css) => ipcRenderer.send('inject-style', css),
  onInjectedStyle: (callback) => {
    const subscription = (_event, css) => callback(css);
    ipcRenderer.on('apply-injected-style', subscription);
    return () => ipcRenderer.removeListener('apply-injected-style', subscription);
  },

  // ── AI Engine toggle ────────────────────────────────────────────────────
  startAiEngine: () => ipcRenderer.send('start-ai-engine'),
  stopAiEngine: () => ipcRenderer.send('stop-ai-engine'),

  // ── OpenCode launcher ───────────────────────────────────────────────────
  launchOpenCode: () => ipcRenderer.invoke('launch-opencode'),

  // ── Music / YouTube ────────────────────────────────────────────────────────
  searchYoutubeId: (title, artist) => ipcRenderer.invoke('search-youtube-id', { title, artist }),
  searchYoutube: (query) => ipcRenderer.invoke('search-youtube', { query }),

  // ── Feed fetcher (Reddit + HN via Node — no CORS) ──────────────────────────
  fetchFeed: (type, source, limit) => ipcRenderer.invoke('fetch-feed', { type, source, limit }),

  // ── Market quotes (Yahoo Finance via Node) ──────────────────────────────────
  fetchStocks: () => ipcRenderer.invoke('fetch-stocks'),

  // ── External links ───────────────────────────────────────────────────────
  // Links open in the user's own browser as a new tab (so from any device, not on the
  // server's machine); only if the tab is blocked does the server open them instead.
  openExternalUrl: (url) => {
    if (!/^https?:\/\//i.test(String(url))) return;
    const tab = typeof window !== 'undefined' && window.open ? window.open(String(url), '_blank', 'noopener,noreferrer') : null;
    if (tab) { try { tab.opener = null; } catch (e) { /* cross-origin already */ } return; }
    ipcRenderer.send('open-external-url', url);
  },

  // ── Event listeners ───────────────────────────────────────────────────────
  onLogData: (callback) => {
    const subscription = (event, data) => callback(data);
    ipcRenderer.on('log-data', subscription);
    return () => ipcRenderer.removeListener('log-data', subscription);
  },
  onUserNotice: (callback) => {
    const listener = (event, notice) => callback(notice);
    ipcRenderer.on('user-notice', listener);
    return () => ipcRenderer.removeListener('user-notice', listener);
  },
  onStatusUpdate: (callback) => {
    const subscription = (event, data) => callback(data);
    ipcRenderer.on('status-update', subscription);
    return () => ipcRenderer.removeListener('status-update', subscription);
  },
  onWorkspaceUpdate: (callback) => {
    const subscription = (event, data) => callback(data);
    ipcRenderer.on('workspace-update', subscription);
    return () => ipcRenderer.removeListener('workspace-update', subscription);
  },
  onCliFinished: (callback) => {
    const subscription = () => callback();
    ipcRenderer.on('cli-finished', subscription);
    return () => ipcRenderer.removeListener('cli-finished', subscription);
  },
  onGitRefreshNeeded: (callback) => {
    const subscription = () => callback();
    ipcRenderer.on('git-refresh-needed', subscription);
    return () => ipcRenderer.removeListener('git-refresh-needed', subscription);
  },
  onFileChanged: (callback) => {
    const subscription = (event, data) => callback(data);
    ipcRenderer.on('file-changed', subscription);
    return () => ipcRenderer.removeListener('file-changed', subscription);
  },
  onScriptLog: (callback) => {
    const subscription = (event, data) => callback(data);
    ipcRenderer.on('script-log', subscription);
    return () => ipcRenderer.removeListener('script-log', subscription);
  },
  onScriptStatus: (callback) => {
    const subscription = (event, data) => callback(data);
    ipcRenderer.on('script-status', subscription);
    return () => ipcRenderer.removeListener('script-status', subscription);
  },

  // ── Missing APIs expected by renderer.js ──────────────────────────────────
  findSystemKeys: () => ipcRenderer.invoke('find-system-keys'),
  listProviderModels: (provider, key) => ipcRenderer.invoke('list-provider-models', { provider, key }),
  fetchAvailableModels: (provider, apiKey) => ipcRenderer.invoke('fetch-available-models', { provider, apiKey }),
  aiKeyHint: (provider) => ipcRenderer.invoke('ai-key-hint', { provider }),
  installApiKey: (provider, key) => ipcRenderer.invoke('install-api-key', { provider, key }),
  loadUiState: () => ipcRenderer.invoke('load-ui-state'),
  saveUiState: (content) => ipcRenderer.invoke('save-ui-state', content),
  checkForUpdate: () => ipcRenderer.invoke('check-for-update'),
  applyUpdate: (opts) => ipcRenderer.invoke('apply-update', opts),
  logToFile: (text) => ipcRenderer.send('log-to-file', text),
  reportUserActivity: () => ipcRenderer.send('report-user-activity'),
  getChatHistory: () => ipcRenderer.invoke('get-chat-history'),
  listSavedChats: () => ipcRenderer.invoke('list-saved-chats'),
  loadSavedChat: (filename) => ipcRenderer.invoke('load-saved-chat', filename),
  saveSavedChat: (filename, content) => ipcRenderer.invoke('save-saved-chat', { filename, content }),
  renameSavedChat: (oldName, newName) => ipcRenderer.invoke('rename-saved-chat', { oldName, newName }),
  deleteSavedChat: (filename) => ipcRenderer.invoke('delete-saved-chat', filename),
  getUserContext: () => ipcRenderer.invoke('get-user-context'),
  updateUserContext: (updates) => ipcRenderer.invoke('update-user-context', updates),
  markErrorResolved: (errorText) => ipcRenderer.invoke('mark-error-resolved', errorText),

  // ── Portal: Inter-PID State Auto-Save & Transfer ──────────────────────────
  portalSave: (customState) => ipcRenderer.invoke('portal-save', customState),
  portalLoad: () => ipcRenderer.invoke('portal-load'),
  portalSync: (delta) => ipcRenderer.send('portal-sync', delta),
  onPortalStateUpdate: (callback) => {
    const subscription = (event, data) => callback(data);
    ipcRenderer.on('portal-state-update', subscription);
    return () => ipcRenderer.removeListener('portal-state-update', subscription);
  },

  // ── Pathway APIs ─────────────────────────────────────────────────────────
  systemMonitor: (resource) => ipcRenderer.invoke('system-monitor', { resource }),
  workspaceBackup: (targetPath) => ipcRenderer.invoke('workspace-backup', { path: targetPath }),
  codeScan: (pattern, scope) => ipcRenderer.invoke('code-scan', { pattern, scope }),
  securityAudit: () => ipcRenderer.invoke('security-audit'),
  deployProject: (target, command) => ipcRenderer.invoke('deploy-project', { target, command }),
  runTests: (scope, command) => ipcRenderer.invoke('run-tests', { scope, command }),
  optimizeReport: (target) => ipcRenderer.invoke('optimize-report', { target }),
  setAlert: (id, condition, action, threshold) => ipcRenderer.invoke('set-alert', { id, condition, action, threshold }),
  clearAlert: (id) => ipcRenderer.invoke('clear-alert', { id }),
  scheduleTask: (id, intervalMs, command, once) => ipcRenderer.invoke('schedule-task', { id, intervalMs, command, once }),
  cancelSchedule: (id) => ipcRenderer.invoke('cancel-schedule', { id }),
  cancelAllSchedules: () => ipcRenderer.invoke('cancel-all-schedules'),
  getGodMode: () => ipcRenderer.invoke('get-god-mode'),
  setGodMode: (enabled) => ipcRenderer.invoke('set-god-mode', enabled),
  setProvider: (provider, model) => ipcRenderer.invoke('set-provider', { provider, model }),
  updateConfig: (patch) => ipcRenderer.invoke('update-config', patch),
  onTriggerIgnition: (callback) => {
    const subscription = () => callback();
    ipcRenderer.on('trigger-ignition', subscription);
    return () => ipcRenderer.removeListener('trigger-ignition', subscription);
  },
  onSaveStateSnapshot: (callback) => {
    const subscription = () => callback();
    ipcRenderer.on('save-state-snapshot', subscription);
    return () => ipcRenderer.removeListener('save-state-snapshot', subscription);
  },
  onBootComplete: (callback) => {
    const subscription = (event, data) => callback(data);
    ipcRenderer.on('boot-complete', subscription);
    return () => ipcRenderer.removeListener('boot-complete', subscription);
  }
});
