const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  windowControl: (action) => ipcRenderer.send('window-control', action),
  detectFiveMPath: () => ipcRenderer.invoke('detect-fivem-path'),
  selectFiveMPath: () => ipcRenderer.invoke('select-fivem-path'),
  loadConfig: () => ipcRenderer.invoke('load-config'),
  saveConfig: (config) => ipcRenderer.invoke('save-config', config),
  clearFiveMCache: (fivemPath) => ipcRenderer.invoke('clear-fivem-cache', fivemPath),
  launchGame: (options) => ipcRenderer.invoke('launch-game', options),
  detectGTAVPath: () => ipcRenderer.invoke('detect-gtav-path'),
  selectGTAVPath: () => ipcRenderer.invoke('select-gtav-path'),
  cleanGTAV: (gtavPath) => ipcRenderer.invoke('clean-gtav', gtavPath),
  checkUpdates: () => ipcRenderer.invoke('check-updates'),
  openExternal: (url) => ipcRenderer.send('open-external', url),
  startUpdateDownload: () => ipcRenderer.send('start-update-download'),
  onSplashUpdate: (callback) => ipcRenderer.on('splash-update', (event, data) => callback(data)),
  onUpdateAvailable: (callback) => ipcRenderer.on('update-available', (event, data) => callback(data))
});
