import Dexie from "dexie";

// ==========================================
// COSTANTI
// ==========================================
const DB_NAME = "InjuryTrackerDB";
const TARGET_VERSION = 6;

export const INJURY_CATEGORIES = [
  { value: "muscolare", label: "Muscolare", icon: "💪", color: "red" },
  { value: "articolare", label: "Articolare", icon: "🦴", color: "orange" },
  { value: "tendineo", label: "Tendineo", icon: "🎗️", color: "yellow" },
  { value: "osseo", label: "Osseo", icon: "🦴", color: "purple" },
  {
    value: "contusione",
    label: "Contusione/Trauma",
    icon: "🤕",
    color: "blue",
  },
  { value: "altro", label: "Altro", icon: "❓", color: "gray" },
];

// ==========================================
// FUNZIONE PER HARD RESET
// ==========================================
async function hardResetDB() {
  // Chiudi vecchie connessioni Dexie
  if (window.dexieDbs && window.dexieDbs[DB_NAME]) {
    try {
      window.dexieDbs[DB_NAME].close();
      delete window.dexieDbs[DB_NAME];
    } catch (e) {
      console.warn("Errore chiusura DB esistente:", e);
    }
  }

  // Cancella completamente il database IndexedDB
  await Dexie.delete(DB_NAME);
  console.log("Vecchio database cancellato!");

  // Crea nuova istanza Dexie
  const db = new Dexie(DB_NAME, { autoOpen: false });

  db.version(TARGET_VERSION).stores({
    players: "++id, name, position, number",
    injuries: "++id, playerId, type, category, startDate, endDate, isActive",
    dailyNotes:
      "++id, injuryId, date, status, missedTraining, missedMatch, [injuryId+date]",
    documents: "++id, injuryId, name, type, uploadDate",
    users: "++id, uid, email, displayName, role",
  });

  // Salva l’istanza globale
  if (!window.dexieDbs) window.dexieDbs = {};
  window.dexieDbs[DB_NAME] = db;

  // Apri il database
  await db.open();
  console.log("Nuovo database creato, versione:", TARGET_VERSION);

  return db;
}

// ==========================================
// CREAZIONE E ESPOSIZIONE DB
// ==========================================
export const db = await hardResetDB();

// ==========================================
// CLASSI MODELLO
// ==========================================
export class Player {
  constructor(name, position, number) {
    this.name = name;
    this.position = position;
    this.number = number;
  }
}

export class Injury {
  constructor(playerId, type, category, startDate, description = "") {
    this.playerId = playerId;
    this.type = type;
    this.category = category || "altro";
    this.startDate = startDate;
    this.endDate = null;
    this.isActive = true;
    this.description = description;
  }
}

export class DailyNote {
  constructor(injuryId, date, status, notes = "", matchDetails = "") {
    this.injuryId = injuryId;
    this.date = date;
    this.status = status;
    this.notes = notes;
    this.matchDetails = matchDetails;
    this.missedTraining = ["riposo", "terapia"].includes(status);
    this.missedMatch = status === "partita_saltata";
    this.createdAt = new Date().toISOString();
  }
}

export class Document {
  constructor(injuryId, name, type, data) {
    this.injuryId = injuryId;
    this.name = name;
    this.type = type;
    this.data = data;
    this.uploadDate = new Date().toISOString();
    this.size = data.length;
  }
}

// ==========================================
// FUNZIONI EXPORT / IMPORT / RESET
// ==========================================
export async function exportData() {
  try {
    const players = await db.players.toArray();
    const injuries = await db.injuries.toArray();
    const dailyNotes = await db.dailyNotes.toArray();
    const documents = await db.documents.toArray();
    const users = await db.users.toArray();

    return {
      version: TARGET_VERSION,
      exportDate: new Date().toISOString(),
      data: { players, injuries, dailyNotes, documents, users },
    };
  } catch (error) {
    console.error("Export fallito:", error);
    throw error;
  }
}

export async function importData(data) {
  try {
    await db.transaction(
      "rw",
      db.players,
      db.injuries,
      db.dailyNotes,
      db.documents,
      db.users,
      async () => {
        // Cancella dati esistenti
        await db.players.clear();
        await db.injuries.clear();
        await db.dailyNotes.clear();
        await db.documents.clear();
        await db.users.clear();

        // Importa nuovi dati
        await Promise.all([
          data.data.players?.length
            ? db.players.bulkAdd(data.data.players)
            : null,
          data.data.injuries?.length
            ? db.injuries.bulkAdd(data.data.injuries)
            : null,
          data.data.dailyNotes?.length
            ? db.dailyNotes.bulkAdd(data.data.dailyNotes)
            : null,
          data.data.documents?.length
            ? db.documents.bulkAdd(data.data.documents)
            : null,
          data.data.users?.length ? db.users.bulkAdd(data.data.users) : null,
        ]);
      }
    );
    console.log("Import completato con successo");
    return { success: true };
  } catch (error) {
    console.error("Import fallito:", error);
    return { success: false, error: error.message };
  }
}

export async function resetDatabase() {
  try {
    await db.transaction(
      "rw",
      db.players,
      db.injuries,
      db.dailyNotes,
      db.documents,
      db.users,
      async () => {
        await db.players.clear();
        await db.injuries.clear();
        await db.dailyNotes.clear();
        await db.documents.clear();
        await db.users.clear();
      }
    );
    console.log("Database resettato correttamente");
    return { success: true };
  } catch (error) {
    console.error("Reset fallito:", error);
    return { success: false, error: error.message };
  }
}
