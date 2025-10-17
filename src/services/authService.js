import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile,
} from "firebase/auth";
import { auth } from "../config/firebase";
import { db } from "../db/database"; // Dexie locale

export const authService = {
  // ==========================================
  // REGISTRAZIONE
  // ==========================================
  register: async (email, password, displayName) => {
    try {
      console.log("🔄 Registrazione in corso...");

      // 1. Verifica se è il primo utente PRIMA di creare in Firebase
      const existingUsers = await db.users.toArray();
      const isFirstUser = existingUsers.length === 0;

      console.log(`📊 Utenti esistenti: ${existingUsers.length}`);
      console.log(`👤 Primo utente? ${isFirstUser ? "SÌ" : "NO"}`);

      // 2. Crea utente Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;

      // 3. Aggiorna displayName in Firebase
      await updateProfile(user, { displayName });

      console.log("✅ Utente creato in Firebase Auth:", user.email);
      console.log("✅ DisplayName impostato:", displayName);

      // 4. VERIFICA CHE NON ESISTA GIÀ in Dexie (prevenzione doppio inserimento)
      const existingProfile = await db.users
        .where("uid")
        .equals(user.uid)
        .first();

      if (existingProfile) {
        console.log("⚠️ Profilo già esistente in Dexie, non creo duplicato");
        return user;
      }

      // 5. Salva profilo in Dexie LOCALE (UNA SOLA VOLTA)
      const newProfile = {
        uid: user.uid,
        email: user.email,
        displayName: displayName, // USA IL PARAMETRO
        role: isFirstUser ? "admin" : "pending",
        status: isFirstUser ? "active" : "pending",
        createdAt: new Date().toISOString(),
      };

      await db.users.add(newProfile);

      console.log(
        isFirstUser
          ? "✅ PRIMO UTENTE → Ruolo: ADMIN"
          : "⏳ UTENTE SUCCESSIVO → Ruolo: PENDING (in attesa approvazione)"
      );
      console.log("✅ Profilo salvato in Dexie:", newProfile);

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

      // Se non esiste, NON CREARE automaticamente
      // Potrebbe essere in fase di registrazione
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
