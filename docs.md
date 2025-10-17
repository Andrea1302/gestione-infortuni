# 🩹 Player Injury Tracker

**Player Injury Tracker** è una web app pensata per gestire infortuni, allenamenti e stati di recupero dei giocatori.  
È progettata per uso personale (es. staff tecnico, preparatori atletici o allenatori) e consente di monitorare facilmente la cronologia di ogni giocatore, visualizzare i periodi di inattività e annotare le attività giornaliere (differenziato, riposo, allenamento, ecc.).

---

## 🚀 Panoramica

L’app è completamente **frontend**, senza server o backend esterno: tutti i dati vengono salvati **in locale nel browser** tramite **IndexedDB** e restano persistenti anche dopo la chiusura del PC.  
È inoltre possibile **esportare o importare** i dati in formato `.json` per backup o trasferimento.

---

## 🧩 Obiettivi Principali

- ✅ Gestione **giocatori**
- ✅ Gestione **infortuni**
- ✅ Calendario interattivo per ogni infortunio
- ✅ Annotazioni giornaliere (“differenziato”, “riposo”, “allenamento”)
- ✅ **Persistenza locale** automatica (IndexedDB)
- ✅ **Backup/Restore** con file JSON
- ✅ Interfaccia semplice, reattiva e mobile-friendly

---

## 🧠 Stack Tecnologico

| Ambito                          | Tecnologia                                                    | Descrizione                          |
| ------------------------------- | ------------------------------------------------------------- | ------------------------------------ |
| **Frontend Framework**          | [React](https://react.dev/) + [Vite](https://vitejs.dev/)     | Base del progetto                    |
| **Styling**                     | [Tailwind CSS](https://tailwindcss.com/)                      | UI rapida e responsiva               |
| **State Management**            | [Zustand](https://github.com/pmndrs/zustand)                  | Stato globale semplice e performante |
| **Persistenza Locale**          | [Dexie.js](https://dexie.org/)                                | Wrapper per IndexedDB                |
| **Calendario**                  | [react-calendar](https://github.com/wojtekmaj/react-calendar) | Calendario interattivo               |
| **Routing**                     | [React Router](https://reactrouter.com/)                      | Navigazione multipagina              |
| **Animazioni**                  | [Framer Motion](https://www.framer.com/motion/)               | Transizioni fluide                   |
| **Icone**                       | [lucide-react](https://lucide.dev/)                           | Icone SVG pulite                     |
| **Form Management (opzionale)** | [react-hook-form](https://react-hook-form.com/)               | Gestione moduli                      |
