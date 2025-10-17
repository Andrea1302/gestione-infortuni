import Dexie from 'dexie';

// Database schema
export const db = new Dexie('PlayerInjuryTrackerDB');

db.version(1).stores({
  players: '++id, name, position, number',
  injuries: '++id, playerId, type, startDate, endDate, isActive',
  dailyNotes: '++id, injuryId, date, status, notes'
});

db.version(2).stores({
  players: '++id, name, position, number',
  injuries: '++id, playerId, type, startDate, endDate, isActive',
  dailyNotes: '++id, injuryId, date, status, notes',
  documents: '++id, injuryId, name, type, uploadDate'
});

db.version(3).stores({
  players: '++id, name, position, number',
  injuries: '++id, playerId, type, startDate, endDate, isActive',
  dailyNotes: '++id, injuryId, date, status, notes, [injuryId+date]',
  documents: '++id, injuryId, name, type, uploadDate'
});

// Player model
export class Player {
  constructor(name, position, number) {
    this.name = name;
    this.position = position;
    this.number = number;
  }
}

// Injury model
export class Injury {
  constructor(playerId, type, startDate, description = '') {
    this.playerId = playerId;
    this.type = type;
    this.startDate = startDate;
    this.endDate = null;
    this.isActive = true;
    this.description = description;
  }
}

// Daily note model
export class DailyNote {
  constructor(injuryId, date, status, notes = '') {
    this.injuryId = injuryId;
    this.date = date; // ISO string format
    this.status = status; // 'differenziato', 'riposo', 'allenamento', 'terapia'
    this.notes = notes;
  }
}

// Document model
export class Document {
  constructor(injuryId, name, type, data) {
    this.injuryId = injuryId;
    this.name = name;
    this.type = type; // MIME type
    this.data = data; // base64 encoded file data
    this.uploadDate = new Date().toISOString();
    this.size = data.length; // approximate size
  }
}

// Export/Import functions
export async function exportData() {
  const players = await db.players.toArray();
  const injuries = await db.injuries.toArray();
  const dailyNotes = await db.dailyNotes.toArray();
  const documents = await db.documents.toArray();
  
  return {
    version: 2,
    exportDate: new Date().toISOString(),
    data: {
      players,
      injuries,
      dailyNotes,
      documents
    }
  };
}

// Reset database
export async function resetDatabase() {
  try {
    await db.players.clear();
    await db.injuries.clear();
    await db.dailyNotes.clear();
    await db.documents.clear();
    return { success: true };
  } catch (error) {
    console.error('Reset failed:', error);
    return { success: false, error: error.message };
  }
}

export async function importData(data) {
  try {
    await db.transaction('rw', db.players, db.injuries, db.dailyNotes, db.documents, async () => {
      // Clear existing data
      await db.players.clear();
      await db.injuries.clear();
      await db.dailyNotes.clear();
      await db.documents.clear();
      
      // Import new data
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
    });
    
    return { success: true };
  } catch (error) {
    console.error('Import failed:', error);
    return { success: false, error: error.message };
  }
}
