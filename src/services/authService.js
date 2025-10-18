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
  // REGISTRAZIONE (senza team)
  // ==========================================
  register: async (email, password, displayName) => {
    try {
      console.log("🔄 Registrazione in corso...");

      // Crea utente Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;

      // Aggiorna displayName in Firebase
      await updateProfile(user, { displayName });
      console.log("✅ Utente creato in Firebase Auth:", user.email);
      console.log("✅ DisplayName impostato:", displayName);

      // Verifica se esiste già in Dexie
      const existingProfile = await db.users
        .where("uid")
        .equals(user.uid)
        .first();

      if (existingProfile) {
        console.log("⚠️ Profilo già esistente");
        await signOut(auth);
        return user;
      }

      // Salva profilo in Dexie (SENZA ruolo - il ruolo è per team)
      const newProfile = {
        uid: user.uid,
        email: user.email,
        displayName: displayName,
        createdAt: new Date().toISOString(),
      };

      await db.users.add(newProfile);
      console.log("✅ Profilo salvato in Dexie:", newProfile);

      // Logout automatico - deve fare login dopo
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

      const profile = await db.users.where("uid").equals(uid).first();

      if (profile) {
        console.log("✅ Profilo trovato in Dexie:", profile);
        return profile;
      }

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
