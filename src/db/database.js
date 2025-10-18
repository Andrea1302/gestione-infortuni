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
// CREAZIONE DATABASE (SENZA HARD RESET!)
// ==========================================
export const db = new Dexie(DB_NAME);

// Definisci schema versione 6
db.version(TARGET_VERSION).stores({
  players: "++id, name, position, number",
  injuries: "++id, playerId, type, category, startDate, endDate, isActive",
  dailyNotes:
    "++id, injuryId, date, status, missedTraining, missedMatch, [injuryId+date]",
  documents: "++id, injuryId, name, type, uploadDate",
  users: "++id, uid, email, displayName, role",
});

// Log versione all'apertura
db.on("ready", () => {
  console.log("📦 Database pronto - Versione:", db.verno);
});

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
// FUNZIONI EXPORT/IMPORT/RESET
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
        if (data.data.players?.length)
          await db.players.bulkAdd(data.data.players);
        if (data.data.injuries?.length)
          await db.injuries.bulkAdd(data.data.injuries);
        if (data.data.dailyNotes?.length)
          await db.dailyNotes.bulkAdd(data.data.dailyNotes);
        if (data.data.documents?.length)
          await db.documents.bulkAdd(data.data.documents);
        if (data.data.users?.length) await db.users.bulkAdd(data.data.users);
      }
    );
    console.log("✅ Import completato");
    return { success: true };
  } catch (error) {
    console.error("❌ Import fallito:", error);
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
    console.log("✅ Database resettato");
    return { success: true };
  } catch (error) {
    console.error("❌ Reset fallito:", error);
    return { success: false, error: error.message };
  }
}
