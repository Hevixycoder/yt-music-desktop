const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktop', {
  minimize: () => ipcRenderer.send('window:minimize'),
  toggleMaximize: () => ipcRenderer.send('window:toggle-maximize'),
  close: () => ipcRenderer.send('window:close'),
  back: () => ipcRenderer.send('music:back'),
  forward: () => ipcRenderer.send('music:forward'),
  reload: () => ipcRenderer.send('music:reload'),
  home: () => ipcRenderer.send('music:home'),
  openBrowser: () => ipcRenderer.send('music:external'),
  onPageTitle: (callback) => {
    ipcRenderer.on('page-title', (_event, title) => callback(title));
  }
});
