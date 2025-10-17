import { create } from "zustand";
import { db } from "../db/database";
import { authService } from "../services/authService"; // ← MANCAVA QUESTO!

export const useStore = create((set, get) => ({
  // State
  players: [],
  injuries: [],
  dailyNotes: [],
  documents: [],
  selectedPlayer: null,
  selectedInjury: null,
  isLoading: false,
  toasts: [],
  confirmDialog: null,
  darkMode: localStorage.getItem("darkMode") === "true" || false,
  currentUser: null,
  userProfile: null,
  isAuthenticated: false,

  // Player actions
  loadPlayers: async () => {
    set({ isLoading: true });
    const players = await db.players.toArray();
    set({ players, isLoading: false });
  },

  addPlayer: async (player) => {
    const id = await db.players.add(player);
    await get().loadPlayers();
    return id;
  },

  updatePlayer: async (id, updates) => {
    await db.players.update(id, updates);
    await get().loadPlayers();
  },

  deletePlayer: async (id) => {
    const playerInjuries = await db.injuries
      .where("playerId")
      .equals(id)
      .toArray();
    const injuryIds = playerInjuries.map((inj) => inj.id);

    await db.dailyNotes.where("injuryId").anyOf(injuryIds).delete();
    await db.documents.where("injuryId").anyOf(injuryIds).delete();
    await db.injuries.where("playerId").equals(id).delete();
    await db.players.delete(id);

    await get().loadPlayers();
  },

  setSelectedPlayer: (player) => set({ selectedPlayer: player }),

  // Injury actions
  loadInjuries: async (playerId = null) => {
    set({ isLoading: true });
    let injuries;
    if (playerId) {
      injuries = await db.injuries.where("playerId").equals(playerId).toArray();
    } else {
      injuries = await db.injuries.toArray();
    }
    set({ injuries, isLoading: false });
  },

  addInjury: async (injury) => {
    const id = await db.injuries.add(injury);
    await get().loadInjuries();
    return id;
  },

  updateInjury: async (id, updates) => {
    await db.injuries.update(id, updates);
    await get().loadInjuries();
  },

  closeInjury: async (id, endDate) => {
    await db.injuries.update(id, { endDate, isActive: false });
    await get().loadInjuries();
  },

  deleteInjury: async (id) => {
    await db.dailyNotes.where("injuryId").equals(id).delete();
    await db.documents.where("injuryId").equals(id).delete();
    await db.injuries.delete(id);
    await get().loadInjuries();
  },

  setSelectedInjury: (injury) => set({ selectedInjury: injury }),

  // Daily notes actions
  loadDailyNotes: async (injuryId) => {
    set({ isLoading: true });
    const notes = await db.dailyNotes
      .where("injuryId")
      .equals(injuryId)
      .toArray();
    set({ dailyNotes: notes, isLoading: false });
  },

  addDailyNote: async (note) => {
    const id = await db.dailyNotes.add(note);
    await get().loadDailyNotes(note.injuryId);
    return id;
  },

  updateDailyNote: async (id, updates) => {
    await db.dailyNotes.update(id, updates);
    const note = await db.dailyNotes.get(id);
    if (note) {
      await get().loadDailyNotes(note.injuryId);
    }
  },

  addOrUpdateDailyNote: async (
    injuryId,
    date,
    status,
    notes,
    matchDetails = ""
  ) => {
    const existing = await db.dailyNotes
      .where("[injuryId+date]")
      .equals([injuryId, date])
      .first();

    const missedTraining = ["riposo", "terapia"].includes(status);
    const missedMatch = status === "partita_saltata";

    if (existing) {
      await db.dailyNotes.update(existing.id, {
        status,
        notes,
        matchDetails,
        missedTraining,
        missedMatch,
      });
    } else {
      await db.dailyNotes.add({
        injuryId,
        date,
        status,
        notes,
        matchDetails,
        missedTraining,
        missedMatch,
        createdAt: new Date().toISOString(),
      });
    }

    await get().loadDailyNotes(injuryId);
  },

  deleteDailyNote: async (id, injuryId) => {
    await db.dailyNotes.delete(id);
    await get().loadDailyNotes(injuryId);
  },

  // Document actions
  loadDocuments: async (injuryId) => {
    set({ isLoading: true });
    const documents = await db.documents
      .where("injuryId")
      .equals(injuryId)
      .toArray();
    set({ documents, isLoading: false });
  },

  addDocument: async (document) => {
    const id = await db.documents.add(document);
    await get().loadDocuments(document.injuryId);
    return id;
  },

  deleteDocument: async (id, injuryId) => {
    await db.documents.delete(id);
    await get().loadDocuments(injuryId);
  },

  // Toast notifications
  addToast: (message, type = "info") => {
    const id = Date.now();
    set((state) => ({
      toasts: [...state.toasts, { id, message, type }],
    }));
    setTimeout(() => get().removeToast(id), 5000);
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  // Confirm dialog
  setConfirmDialog: (dialog) => set({ confirmDialog: dialog }),

  // Dark mode
  toggleDarkMode: () => {
    const newDarkMode = !get().darkMode;
    localStorage.setItem("darkMode", newDarkMode.toString());
    set({ darkMode: newDarkMode });
    if (newDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  },

  initializeDarkMode: () => {
    const darkMode = localStorage.getItem("darkMode") === "true";
    if (darkMode) {
      document.documentElement.classList.add("dark");
    }
  },

  // Utility
  initializeStore: async () => {
    await get().loadPlayers();
    await get().loadInjuries();
  },

  // Auth actions
  setCurrentUser: (user) => {
    set({ currentUser: user, isAuthenticated: !!user });
  },

  setUserProfile: (profile) => {
    set({ userProfile: profile });
  },

  loadUserProfile: async (uid) => {
    try {
      console.log("🔄 Store: Carico profilo per uid:", uid);
      const profile = await authService.getUserProfile(uid);

      if (profile) {
        console.log("✅ Store: Profilo caricato:", profile.displayName);
        set({ userProfile: profile });
      } else {
        console.log("⚠️ Store: Nessun profilo trovato");
        set({ userProfile: null });
      }
    } catch (error) {
      console.error("❌ Store: Errore caricamento profilo:", error);
      set({ userProfile: null });
    }
  },

  logoutUser: async () => {
    try {
      await authService.logout();
      set({ currentUser: null, userProfile: null, isAuthenticated: false });
    } catch (error) {
      console.error("Errore logout:", error);
    }
  },
}));
