import Dexie from "dexie";

export const db = new Dexie("PlayerInjuryTrackerDB");

// SOLO VERSIONE 5 - Database pulito
db.version(5).stores({
  players: "++id, name, position, number",
  injuries: "++id, playerId, type, category, startDate, endDate, isActive",
  dailyNotes:
    "++id, injuryId, date, status, missedTraining, missedMatch, [injuryId+date]",
  documents: "++id, injuryId, name, type, uploadDate",
});

// Resto del codice uguale...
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

export async function exportData() {
  const players = await db.players.toArray();
  const injuries = await db.injuries.toArray();
  const dailyNotes = await db.dailyNotes.toArray();
  const documents = await db.documents.toArray();

  return {
    version: 5,
    exportDate: new Date().toISOString(),
    data: {
      players,
      injuries,
      dailyNotes,
      documents,
    },
  };
}

export async function resetDatabase() {
  try {
    await db.players.clear();
    await db.injuries.clear();
    await db.dailyNotes.clear();
    await db.documents.clear();
    return { success: true };
  } catch (error) {
    console.error("Reset failed:", error);
    return { success: false, error: error.message };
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
      async () => {
        await db.players.clear();
        await db.injuries.clear();
        await db.dailyNotes.clear();
        await db.documents.clear();

        if (data.data.players && data.data.players.length > 0) {
          await db.players.bulkAdd(data.data.players);
        }
        if (data.data.injuries && data.data.injuries.length > 0) {
          await db.injuries.bulkAdd(data.data.injuries);
        }
        if (data.data.dailyNotes && data.data.dailyNotes.length > 0) {
          await db.dailyNotes.bulkAdd(data.data.dailyNotes);
        }
        if (data.data.documents && data.data.documents.length > 0) {
          await db.documents.bulkAdd(data.data.documents);
        }
      }
    );

    return { success: true };
  } catch (error) {
    console.error("Import failed:", error);
    return { success: false, error: error.message };
  }
}
