import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile,
} from "firebase/auth";
import { auth } from "../config/firebase";
import { db } from "../db/database";

export const authService = {
  // ==========================================
  // REGISTRAZIONE
  // ==========================================
  register: async (
    email,
    password,
    displayName,
    requestedRole = "giocatore"
  ) => {
    // ← Aggiungi parametro
    try {
      console.log("🔄 Registrazione in corso...");

      const existingUsers = await db.users.toArray();
      const isFirstUser = existingUsers.length === 0;

      console.log(`📊 Utenti esistenti: ${existingUsers.length}`);
      console.log(`👤 Primo utente? ${isFirstUser ? "SÌ" : "NO"}`);

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;

      await updateProfile(user, { displayName });
      console.log("✅ Utente creato in Firebase Auth:", user.email);
      console.log("✅ DisplayName impostato:", displayName);

      const existingProfile = await db.users
        .where("uid")
        .equals(user.uid)
        .first();

      if (existingProfile) {
        console.log("⚠️ Profilo già esistente, non creo duplicato");
        return user;
      }

      // Salva profilo con requestedRole
      const newProfile = {
        uid: user.uid,
        email: user.email,
        displayName: displayName,
        role: isFirstUser ? "admin" : "pending",
        requestedRole: isFirstUser ? "admin" : requestedRole, // ← AGGIUNTO
        status: isFirstUser ? "active" : "pending",
        createdAt: new Date().toISOString(),
      };

      await db.users.add(newProfile);

      console.log(
        isFirstUser
          ? "✅ PRIMO UTENTE → Ruolo: ADMIN"
          : `⏳ UTENTE SUCCESSIVO → Ruolo: PENDING (richiesto: ${requestedRole})`
      );
      console.log("✅ Profilo salvato in Dexie:", newProfile);

      await signOut(auth);
      console.log("🚪 Logout automatico dopo registrazione");

      return user;
    } catch (error) {
      console.error("❌ Errore registrazione:", error.code, error.message);
      throw error;
    }
  },

  // ==========================================
  // LOGIN
  // ==========================================
  login: async (email, password) => {
    try {
      console.log("🔄 Login...");
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      console.log("✅ Login OK:", userCredential.user.email);
      return userCredential.user;
    } catch (error) {
      console.error("❌ Errore login:", error.code, error.message);
      throw error;
    }
  },

  // ==========================================
  // LOGOUT
  // ==========================================
  logout: async () => {
    try {
      await signOut(auth);
      console.log("✅ Logout OK");
    } catch (error) {
      console.error("❌ Errore logout:", error.message);
      throw error;
    }
  },

  // ==========================================
  // LISTENER AUTH
  // ==========================================
  onAuthChange: (callback) => {
    return onAuthStateChanged(auth, callback);
  },

  // ==========================================
  // GET PROFILO (da Dexie locale)
  // ==========================================
  getUserProfile: async (uid) => {
    try {
      console.log("🔄 Carico profilo per uid:", uid);

      // Cerca in Dexie
      const profile = await db.users.where("uid").equals(uid).first();

      if (profile) {
        console.log("✅ Profilo trovato in Dexie:", profile);
        return profile;
      }

      // Se non esiste, NON CREARLO
      // Ritorna null e lascia che l'utente faccia logout/rilogin
      console.log("⚠️ Profilo non trovato per uid:", uid);
      return null;
    } catch (error) {
      console.error("❌ Errore caricamento profilo:", error.message);
      throw error;
    }
  },

  // ==========================================
  // RESET PASSWORD
  // ==========================================
  resetPassword: async (email) => {
    try {
      await sendPasswordResetEmail(auth, email);
      console.log("✅ Email reset inviata a:", email);
    } catch (error) {
      console.error("❌ Errore reset password:", error.message);
      throw error;
    }
  },

  // ==========================================
  // GET CURRENT USER
  // ==========================================
  getCurrentUser: () => {
    return auth.currentUser;
  },
};
