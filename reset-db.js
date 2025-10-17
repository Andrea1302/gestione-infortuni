// reset-db.js
const puppeteer = require("puppeteer");

(async () => {
  console.log("🚀 Avvio hard reset IndexedDB con Puppeteer...");

  const browser = await puppeteer.launch({
    headless: true, // false se vuoi vedere il browser
  });
  const page = await browser.newPage();

  // Inserisci qui l'URL della tua app
  await page.goto("http://localhost:5173"); // modifica se serve

  // Esegui lo script nel contesto del browser
  await page.evaluate(async () => {
    const DB_NAME = "InjuryTrackerDB";

    // Chiudi eventuali connessioni Dexie
    if (window.dexieDbs && window.dexieDbs[DB_NAME]) {
      try {
        window.dexieDbs[DB_NAME].close();
        delete window.dexieDbs[DB_NAME];
        console.log("✅ Vecchia connessione Dexie chiusa");
      } catch (e) {
        console.warn("⚠️ Errore chiusura Dexie:", e);
      }
    }

    // Disinstalla tutti i service worker
    if ("serviceWorker" in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      for (const reg of registrations) {
        await reg.unregister();
        console.log("✅ Service worker disinstallato:", reg);
      }
    }

    // Cancella IndexedDB
    await new Promise((resolve, reject) => {
      const req = indexedDB.deleteDatabase(DB_NAME);
      req.onsuccess = () => {
        console.log("✅ Vecchio database cancellato definitivamente");
        resolve();
      };
      req.onerror = () => {
        console.error("❌ Errore cancellazione database:", req.error);
        reject(req.error);
      };
      req.onblocked = () => {
        console.warn(
          "⚠️ Cancellazione bloccata, chiudi altre schede della app"
        );
      };
    });
  });

  console.log("✅ Hard reset completato!");
  await browser.close();
})();
