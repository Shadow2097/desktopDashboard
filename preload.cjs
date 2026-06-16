const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getSystemMetrics: () => ipcRenderer.invoke('get-system-metrics'),
  getAppInfo: () => ipcRenderer.invoke('get-app-info'),
  encryptToken: (text) => ipcRenderer.invoke('encrypt-token', text),
  decryptToken: (encrypted) => ipcRenderer.invoke('decrypt-token', encrypted),
});
