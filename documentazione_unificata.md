# Documentazione Completa - Player Team Platform

## 1. Panoramica Generale

Applicazione cross-platform per desktop e mobile per la gestione completa delle squadre sportive, progettata per società, staff e giocatori. Oltre al monitoraggio degli infortuni, la piattaforma centralizza comunicazione, piani di allenamento, convocazioni, presenze, documenti e reportistica.

## 2. Architettura Tecnica

| Componente       | Tecnologia/Strumento           | Note                                                      |
| ---------------- | ------------------------------ | --------------------------------------------------------- |
| Frontend         | React 18 + Vite / React Native | Componenti modulari e reattivi su desktop e mobile        |
| Stile            | Tailwind CSS                   | Tema chiaro/scuro personalizzabile                        |
| Database Locale  | Dexie.js (IndexedDB)           | Offline-first, sincronizzazione futura                    |
| Database Cloud   | Firebase Firestore / Supabase  | Multi-utente, chat, notifiche, sincronizzazione real-time |
| Desktop          | Electron                       | Packaging cross-platform                                  |
| Mobile           | React Native / Expo            | Android e iOS                                             |
| Gestione Stato   | Zustand                        | Stato globale leggero                                     |
| Animazioni       | Framer Motion / Reanimated     | Feedback visivi fluidi                                    |
| Icone            | Lucide React                   | Set di icone coerente                                     |
| Storage File     | Dexie + Firestore Storage      | Gestione documenti, immagini e video                      |
| Chat & Notifiche | Firebase Realtime DB / Socket  | Chat di squadra e notifiche push                          |

## 3. Funzionalità Principali

### 3.1 Gestione Giocatori

- Aggiunta, modifica e rimozione giocatori
- Dettagli completi: nome, numero, posizione, data di nascita
- Visualizzazione elenco giocatori con indicatori di stato infortuni
- Filtri e ricerca avanzata

### 3.2 Gestione Infortuni

- Registrazione nuovi infortuni con tipo, categoria, data inizio/fine, gravità, stato
- Cronologia infortuni per giocatore
- Allegati multimediali (documenti, immagini, video)

### 3.3 Calendario del Recupero

- Vista calendario interattiva
- Registrazione stato giornaliero (riposo, allenamento parziale/completo, terapia, partita)
- Note dettagliate e promemoria

### 3.4 Gestione Documenti

- Caricamento e archiviazione di referti medici, PDF, immagini e video
- Anteprima integrata
- Download protetto e organizzazione per giocatore/infortunio

### 3.5 Piani di Allenamento

- Creazione piani personalizzati
- Esercizi con video dimostrativi
- Programmazione settimanale
- Monitoraggio progressi
- Feedback da giocatori

### 3.6 Chat e Comunicazioni

- Chat di gruppo per squadra
- Chat privata staff-atleta
- Notifiche push e menzioni
- Cronologia messaggi archiviata e sicura

### 3.7 Convocazioni

- Staff inserisce convocazioni
- Giocatori visualizzano convocazioni e confermano presenza
- Notifiche automatiche

### 3.8 Assenze e Presenze

- Monitoraggio trasparente delle assenze
- Aggregazione per staff e giocatori
- Filtri per allenamento, partita o evento specifico

### 3.9 Classifica e Calendario Gare

- Visualizzazione calendario gare e turni
- Collegamento a API esterne o caricamento PDF
- Visualizzazione classifica aggiornata

### 3.10 Dashboard e Reportistica

- Statistiche squadra e individuali
- KPI infortuni e performance
- Esportazione report personalizzati

## 4. Database e Modelli Dati

### 4.1 Struttura Tabelle

```javascript
db.version(5).stores({
  players: "++id, name, position, number",
  injuries: "++id, playerId, type, category, startDate, endDate, isActive",
  dailyNotes:
    "++id, injuryId, date, status, missedTraining, missedMatch, [injuryId+date]",
  documents: "++id, injuryId, name, type, uploadDate",
  trainingPlans: "++id, playerId, injuryId, startDate, endDate, status",
  chatMessages:
    "++id, senderId, receiverId, message, timestamp, [senderId+timestamp]",
  convocations: "++id, playerId, eventId, status",
  events: "++id, title, date, type, playersInvolved",
});
```

### 4.2 Modelli Dati

- **Player**: Informazioni personali e ruolo
- **Injury**: Dettagli infortunio e recupero
- **DailyNote**: Monitoraggio giornaliero
- **Document**: Referti e allegati multimediali
- **TrainingPlan**: Piani di allenamento personalizzati
- **ChatMessage**: Messaggi tra utenti
- **Convocation**: Convocazioni per eventi/partite
- **Event**: Eventi squadra (medici, allenamenti, partite)

## 5. Versioni e Funzionalità

### Legenda:

- ✅ **Disponibile ora**: Funzionalità completamente implementata
- 🚧 **In sviluppo**: In fase di sviluppo
- 📅 **Pianificato**: In programma per versioni future
- ❌ **Non disponibile**: Non incluso in questa versione

| Funzionalità               | Base           | Premium            | Enterprise         |
| -------------------------- | -------------- | ------------------ | ------------------ |
| **Stato**                  | ✅ **Attuale** | 🚧 **In sviluppo** | 📅 **Pianificato** |
| **Gestione Giocatori**     | ✅ Completa    | ✅ Completa        | ✅ Completa        |
| **Monitoraggio Infortuni** | ✅ Completo    | ✅ Completo        | ✅ Completo        |
| **Calendario Recupero**    | ✅ Completo    | ✅ Completo        | ✅ Completo        |
| **Gestione Documenti**     | ✅ Base        | ✅ Avanzata        | ✅ Completa        |
| **Sincronizzazione Cloud** | ❌             | 🚧 In sviluppo     | 🚧 In sviluppo     |
| **Piani Allenamento**      | ❌ Base        | 🚧 Avanzati        | 📅 Personalizzati  |
| **Dashboard Squadra**      | ❌             | 📅 Base            | 📅 Avanzata        |
| **Reportistica**           | ❌ Base        | 📅 Avanzata        | 📅 Completa        |
| **Chat & Comunicazioni**   | ✅ Base        | 🚧 Avanzata        | 📅 Completa        |
| **Convocazioni**           | ✅ Base        | 🚧 Avanzata        | 📅 Completa        |
| **Assenze e Presenze**     | ✅ Base        | 🚧 Avanzata        | 📅 Completa        |
| **Classifica/Calendario**  | ❌             | 🚧 Base            | 📅 Avanzata        |
| **Supporto**               | ✅ Email       | ✅ Priority 24/7   | ✅ Dedicato        |
| **Prezzo**                 | ✅ €200-300    | 🚧 €500-700/anno   | 📅 Personalizzato  |

## 6. Ruoli e Permessi

| Ruolo          | Permessi                        | Note                               |
| -------------- | ------------------------------- | ---------------------------------- |
| Amministratore | Accesso completo                | Gestione utenti e configurazione   |
| Medico         | Gestione infortuni, documenti   | Accesso completo ai dati sanitari  |
| Fisioterapista | Gestione piani, monitoraggio    | Accesso limitato ai dati sensibili |
| Allenatore     | Visualizzazione stato giocatori | Accesso in sola lettura            |
| Giocatore      | Visualizzazione propri dati     | Accesso limitato                   |

## 7. Roadmap di Sviluppo

### Fase 1: MVP (Completato)

- Gestione base giocatori e infortuni
- Calendario recupero
- Gestione documenti locale

### Fase 2: Prossimi Passi

- [ ] Sincronizzazione cloud
- [ ] Autenticazione multi-utente
- [ ] Piani allenamento avanzati
- [ ] Chat e notifiche push
- [ ] Convocazioni integrate
- [ ] Assenze e presenze

### Fase 3: Funzionalità Avanzate

- [ ] Dashboard squadra
- [ ] Reportistica avanzata
- [ ] Integrazione wearable
- [ ] App mobile completa
- [ ] Classifica e calendario gare

## 8. Installazione e Configurazione

### Requisiti di Sistema

- Desktop: Windows 10/11, macOS 10.14+, Linux
- Mobile: Android 8+, iOS 12+
- RAM: 4GB minimo (8GB consigliato)
- Spazio su disco: 500MB + spazio per documenti

### Guida all'Installazione

1. Scaricare il file di installazione per desktop o app mobile
2. Eseguire il file o installare l'app mobile
3. Configurare account amministratore
4. Importare dati esistenti (se presenti)

## 9. Sicurezza

- Crittografia dati sensibili
- Backup automatici (cloud se disponibile)
- Controllo degli accessi
- Tracciamento attività

## 10. Supporto e Assistenza

- Documentazione online completa
- Video tutorial
- Supporto via email
- Forum della community
- Assistenza telefonica (solo piani Premium e superiori)

## 11. FAQ

**D: I miei dati sono al sicuro?**
R: Sì, dati crittografati, archiviati localmente; cloud sicuro con crittografia end-to-end.

**D: Posso esportare i miei dati?**
R: Sì, esportazione JSON/CSV disponibile.

**D: È disponibile una versione di prova?**
R: Sì, 30 giorni con tutte le funzionalità attive attive.

## 12. Note Legali

- Termini di servizio
- Informativa sulla privacy
- Licenza d'uso
- Restrizioni sulla ridistribuzione e utilizzo commerciale

## 13. Prezzo e Modello Commerciale

- **Base**: €200-300 (licenza singolo utente, offline-first)
- **Premium**: €500-700/anno (sincronizzazione cloud, piani allenamento, notifiche, chat avanzata)
- **Enterprise**: Personalizzato (dashboard avanzata, reportistica, gestione multi-squadra, integrazione con API esterne)

## 14. Vantaggi Competitivi

- Tutte le funzionalità principali per gestione infortuni e recupero già implementate
- Estensione futura per chat, convocazioni, calendario, classifica e piani allenamento
- Offline-first per operatività immediata anche senza rete
- Possibilità di espansione mobile e cloud multi-utente
- Interfaccia moderna e intuitiva, con tema chiaro/scuro
- Integrazione documentale avanzata e reportistica futura

## 15. Opportunità di Mercato

- Società sportive spesso usano soluzioni frammentarie (chat, fogli Excel, PDF)
- Piattaforma centralizzata aumenta efficienza e riduce errori
- App appetibile per staff tecnico, medico, fisioterapisti e giocatori
- Versione mobile e notifiche push incrementano adozione e engagement
- Possibilità di upselling con piani Premium e Enterprise

## 16. Roadmap Futuro

1. **Short-term (3-6 mesi)**

   - Sincronizzazione cloud
   - Autenticazione multi-utente
   - Chat base e notifiche
   - Convocazioni integrate

2. **Medium-term (6-12 mesi)**

   - Piani allenamento avanzati
   - Dashboard squadra
   - Reportistica avanzata
   - Integrazione wearable e tracciamento performance

3. **Long-term (12+ mesi)**

   - App mobile completa (iOS e Android)
   - Classifica e calendario gare
   - Analisi predittiva infortuni e performance
   - Marketplace plugin e integrazioni esterne

_Ultimo aggiornamento: 17/10/2025_
