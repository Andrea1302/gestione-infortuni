const { app, BrowserWindow, Menu } = require("electron");
const path = require("path");

const isDev = process.env.NODE_ENV === "development";

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js"),
      webSecurity: true,
    },
    icon: path.join(__dirname, "../assets/icon.png"),
    title: "Player Injury Tracker",
    backgroundColor: "#f9fafb", // Grigio chiaro per evitare flash bianco
    show: false, // Non mostrare finché non è pronta
  });

  // Mostra la finestra quando è pronta per evitare "flash"
  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
    mainWindow.focus(); // Focus automatico
  });

  // Carica l'app
  if (isDev) {
    mainWindow.loadURL("http://localhost:5173");
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  // Menu semplificato
  const template = [
    {
      label: "File",
      submenu: [
        {
          label: "Esci",
          accelerator: process.platform === "darwin" ? "Cmd+Q" : "Ctrl+Q",
          click: () => {
            app.quit();
          },
        },
      ],
    },
    {
      label: "Modifica",
      submenu: [
        { role: "undo", label: "Annulla" },
        { role: "redo", label: "Ripeti" },
        { type: "separator" },
        { role: "cut", label: "Taglia" },
        { role: "copy", label: "Copia" },
        { role: "paste", label: "Incolla" },
      ],
    },
    {
      label: "Visualizza",
      submenu: [
        { role: "reload", label: "Ricarica" },
        { role: "forceReload", label: "Ricarica Forzato" },
        { type: "separator" },
        { role: "resetZoom", label: "Zoom Reset" },
        { role: "zoomIn", label: "Zoom +" },
        { role: "zoomOut", label: "Zoom -" },
        { type: "separator" },
        { role: "togglefullscreen", label: "Schermo Intero" },
      ],
    },
  ];

  // Aggiungi DevTools in sviluppo
  if (isDev) {
    template.push({
      label: "Sviluppo",
      submenu: [{ role: "toggleDevTools", label: "Apri DevTools" }],
    });
  }

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

// Crea la finestra quando l'app è pronta
app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Chiudi l'app quando tutte le finestre sono chiuse (eccetto su macOS)
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// Previeni crash in caso di errori
process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
});
