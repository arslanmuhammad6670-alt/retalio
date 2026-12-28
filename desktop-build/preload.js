// Desktop bridge: renderer ko sirf print ki ijazat (contextIsolation on rehta hai).
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('retalioDesktop', {
  print: (html, title) => ipcRenderer.invoke('retalio-print', html, title)
});
