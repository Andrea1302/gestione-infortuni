# 🩹 Player Injury Tracker

**Player Injury Tracker** è una web app pensata per gestire infortuni, allenamenti e stati di recupero dei giocatori.  
È progettata per uso personale (es. staff tecnico, preparatori atletici o allenatori) e consente di monitorare facilmente la cronologia di ogni giocatore, visualizzare i periodi di inattività e annotare le attività giornaliere.

## 🚀 Caratteristiche Principali

- ✅ **Gestione Giocatori**: Aggiungi, modifica ed elimina giocatori
- ✅ **Gestione Infortuni**: Traccia gli infortuni attivi e storici
- ✅ **Calendario Interattivo**: Annota lo stato giornaliero (differenziato, riposo, allenamento, terapia)
- ✅ **Persistenza Locale**: Tutti i dati sono salvati nel browser tramite IndexedDB
- ✅ **Backup/Restore**: Esporta e importa i dati in formato JSON
- ✅ **Interfaccia Moderna**: Design responsivo e mobile-friendly
- ✅ **Animazioni Fluide**: Transizioni con Framer Motion

## 🛠️ Stack Tecnologico

- **React 18** + **Vite** - Framework e build tool
- **Tailwind CSS** - Styling moderno e responsivo
- **Zustand** - State management leggero
- **Dexie.js** - Wrapper per IndexedDB
- **React Router** - Navigazione SPA
- **React Calendar** - Calendario interattivo
- **Framer Motion** - Animazioni
- **Lucide React** - Icone SVG

## 📦 Installazione

1. Installa le dipendenze:
```bash
npm install
```

2. Avvia il server di sviluppo:
```bash
npm run dev
```

3. Apri il browser su `http://localhost:3000`

## 🏗️ Build per Produzione

```bash
npm run build
```

I file ottimizzati saranno nella cartella `dist/`.

## 📱 Come Usare

### Gestione Giocatori
1. Dalla homepage, clicca "Aggiungi Giocatore"
2. Inserisci nome, ruolo e numero di maglia
3. Visualizza tutti i giocatori nella griglia

### Gestione Infortuni
1. Clicca su un giocatore per vedere i dettagli
2. Aggiungi un nuovo infortunio con tipo, data e descrizione
3. Visualizza infortuni attivi e storico

### Calendario e Note
1. Clicca sull'icona calendario di un infortunio
2. Seleziona una data sul calendario
3. Scegli lo stato del giorno (differenziato, riposo, allenamento, terapia)
4. Aggiungi note personalizzate
5. Le annotazioni vengono visualizzate con colori sul calendario

### Backup e Restore
- **Esporta**: Clicca "Esporta" nell'header per scaricare un file JSON
- **Importa**: Clicca "Importa" e seleziona un file JSON precedentemente esportato

## 💾 Persistenza Dati

Tutti i dati sono salvati **localmente nel browser** usando IndexedDB:
- I dati persistono anche dopo la chiusura del browser
- Non vengono inviati a nessun server esterno
- Ricorda di fare backup regolari usando la funzione di esportazione

## 🎨 Personalizzazione

### Colori Stati
I colori degli stati nel calendario possono essere personalizzati in `src/index.css`:
- `note-differenziato`: Arancione
- `note-riposo`: Rosso
- `note-allenamento`: Verde
- `note-terapia`: Blu

### Tema
I colori del tema possono essere modificati in `tailwind.config.js` nella sezione `colors.primary`.

## 📄 Licenza

Progetto personale per la gestione infortuni sportivi.

---

Sviluppato con ❤️ usando React e Vite
