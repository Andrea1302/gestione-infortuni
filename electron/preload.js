const { contextBridge } = require("electron");

// Esponi informazioni sicure al renderer process
contextBridge.exposeInMainWorld("electron", {
  platform: process.platform,
  versions: {
    node: process.versions.node,
    chrome: process.versions.chrome,
    electron: process.versions.electron,
  },
});

console.log("Electron Preload Script caricato");
