import Dexie from "dexie";

const DB_NAME = "InjuryTrackerDB";
const TARGET_VERSION = 7; // ← BUMP a 7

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
// CREAZIONE DATABASE v7 (Multi-Team)
// ==========================================
class InjuryTrackerDB extends Dexie {
  constructor() {
    super(DB_NAME);

    this.version(TARGET_VERSION).stores({
      teams: "++id, inviteCode, createdBy, createdAt",
      players: "++id, teamId, name, position, number",
      injuries:
        "++id, teamId, playerId, type, category, startDate, endDate, isActive",
      dailyNotes:
        "++id, teamId, injuryId, date, status, missedTraining, missedMatch, [injuryId+date]",
      documents: "++id, teamId, injuryId, name, type, uploadDate",
      users: "++id, uid, email, displayName",
      teamMembers:
        "++id, teamId, userId, role, status, requestedRole, [teamId+userId]",
    });

    // @ts-ignore
    this.teams = this.table("teams");
    this.players = this.table("players");
    this.injuries = this.table("injuries");
    this.dailyNotes = this.table("dailyNotes");
    this.documents = this.table("documents");
    this.users = this.table("users");
    this.teamMembers = this.table("teamMembers");
  }
}

export const db = new InjuryTrackerDB();

db.on("ready", () => {
  console.log("📦 Database pronto - Versione:", db.verno);
});

// ==========================================
// CLASSI MODELLO
// ==========================================
export class Team {
  constructor(name, createdBy, logo = null) {
    this.name = name;
    this.logo = logo;
    this.inviteCode = generateInviteCode();
    this.createdBy = createdBy;
    this.createdAt = new Date().toISOString();
  }
}

export class TeamMember {
  constructor(teamId, userId, role, requestedRole = null) {
    this.teamId = teamId;
    this.userId = userId;
    this.role = role;
    this.requestedRole = requestedRole;
    this.status = role === "admin" ? "active" : "pending";
    this.joinedAt = new Date().toISOString();
  }
}

export class Player {
  constructor(teamId, name, position, number) {
    this.teamId = teamId;
    this.name = name;
    this.position = position;
    this.number = number;
  }
}

export class Injury {
  constructor(teamId, playerId, type, category, startDate, description = "") {
    this.teamId = teamId;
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
  constructor(teamId, injuryId, date, status, notes = "", matchDetails = "") {
    this.teamId = teamId;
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
  constructor(teamId, injuryId, name, type, data) {
    this.teamId = teamId;
    this.injuryId = injuryId;
    this.name = name;
    this.type = type;
    this.data = data;
    this.uploadDate = new Date().toISOString();
    this.size = data.length;
  }
}

// ==========================================
// HELPER: Genera Codice Invito
// ==========================================
function generateInviteCode() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const segments = [4, 4, 6]; // ABC1-DEF2-GHI345
  return segments
    .map((len) =>
      Array.from(
        { length: len },
        () => chars[Math.floor(Math.random() * chars.length)]
      ).join("")
    )
    .join("-");
}

// ==========================================
// FUNZIONI EXPORT/IMPORT/RESET
// ==========================================
export async function exportData() {
  try {
    const teams = await db.teams.toArray();
    const players = await db.players.toArray();
    const injuries = await db.injuries.toArray();
    const dailyNotes = await db.dailyNotes.toArray();
    const documents = await db.documents.toArray();
    const users = await db.users.toArray();
    const teamMembers = await db.teamMembers.toArray();

    return {
      version: TARGET_VERSION,
      exportDate: new Date().toISOString(),
      data: {
        teams,
        players,
        injuries,
        dailyNotes,
        documents,
        users,
        teamMembers,
      },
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
      db.teams,
      db.players,
      db.injuries,
      db.dailyNotes,
      db.documents,
      db.users,
      db.teamMembers,
      async () => {
        await db.teams.clear();
        await db.players.clear();
        await db.injuries.clear();
        await db.dailyNotes.clear();
        await db.documents.clear();
        await db.users.clear();
        await db.teamMembers.clear();

        if (data.data.teams?.length) await db.teams.bulkAdd(data.data.teams);
        if (data.data.players?.length)
          await db.players.bulkAdd(data.data.players);
        if (data.data.injuries?.length)
          await db.injuries.bulkAdd(data.data.injuries);
        if (data.data.dailyNotes?.length)
          await db.dailyNotes.bulkAdd(data.data.dailyNotes);
        if (data.data.documents?.length)
          await db.documents.bulkAdd(data.data.documents);
        if (data.data.users?.length) await db.users.bulkAdd(data.data.users);
        if (data.data.teamMembers?.length)
          await db.teamMembers.bulkAdd(data.data.teamMembers);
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
      db.teams,
      db.players,
      db.injuries,
      db.dailyNotes,
      db.documents,
      db.users,
      db.teamMembers,
      async () => {
        await db.teams.clear();
        await db.players.clear();
        await db.injuries.clear();
        await db.dailyNotes.clear();
        await db.documents.clear();
        await db.users.clear();
        await db.teamMembers.clear();
      }
    );
    console.log("✅ Database resettato");
    return { success: true };
  } catch (error) {
    console.error("❌ Reset fallito:", error);
    return { success: false, error: error.message };
  }
}
