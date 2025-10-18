import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, User, AlertCircle, Activity, Users } from "lucide-react";
import { authService } from "../services/authService";
import { useStore } from "../store/useStore";
import { useNavigate } from "react-router-dom";
import { db } from "../db/database";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    displayName: "",
    email: "",
    password: "",
    confirmPassword: "",
    requestedRole: "giocatore",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isFirstUser, setIsFirstUser] = useState(false);
  const [checkingUsers, setCheckingUsers] = useState(true);

  const addToast = useStore((state) => state.addToast);

  // ✅ Verifica se è il primo utente
  useEffect(() => {
    const checkFirstUser = async () => {
      try {
        const users = await db.users.toArray();
        setIsFirstUser(users.length === 0);
      } catch (error) {
        console.error("Errore verifica primo utente:", error);
      } finally {
        setCheckingUsers(false);
      }
    };
    checkFirstUser();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.displayName.length < 3) {
      setError("Il nome deve essere di almeno 3 caratteri");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Le password non coincidono");
      return;
    }

    if (formData.password.length < 6) {
      setError("La password deve essere di almeno 6 caratteri");
      return;
    }

    setLoading(true);

    try {
      await authService.register(
        formData.email,
        formData.password,
        formData.displayName,
        formData.requestedRole
      );

      if (isFirstUser) {
        addToast(
          "Primo utente registrato come Admin! Effettua il login 👑",
          "success"
        );
      } else {
        addToast("Registrazione completata! Effettua il login 🎉", "success");
      }

      navigate("/login");
    } catch (error) {
      let msg = "Errore durante la registrazione";
      if (error.code === "auth/email-already-in-use")
        msg = "Email già registrata";
      if (error.code === "auth/invalid-email") msg = "Email non valida";
      if (error.code === "auth/weak-password") msg = "Password troppo debole";

      setError(msg);
      addToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  if (checkingUsers) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-blue-50 to-primary-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-blue-50 to-primary-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Activity className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            {isFirstUser ? "Crea Account Admin" : "Crea Account"}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            {isFirstUser
              ? "🎉 Sei il primo utente! Diventerai automaticamente Admin"
              : "Registrati gratuitamente"}
          </p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3"
          >
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
          </motion.div>
        )}

        {isFirstUser && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg"
          >
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xl">👑</span>
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-primary-800 dark:text-primary-300 mb-1">
                  Primo Admin
                </h3>
                <p className="text-xs text-primary-700 dark:text-primary-400">
                  Come primo utente, riceverai automaticamente i privilegi di
                  amministratore con accesso completo alla piattaforma.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              <User className="w-4 h-4 inline mr-2" />
              Nome Completo
            </label>
            <input
              type="text"
              value={formData.displayName}
              onChange={(e) =>
                setFormData({ ...formData, displayName: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              placeholder="Mario Rossi"
              required
              disabled={loading}
            />
          </div>

          {/* ✅ Mostra selezione ruolo SOLO se NON è il primo utente */}
          {!isFirstUser && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                <Users className="w-4 h-4 inline mr-2" />
                Mi registro come
              </label>
              <select
                value={formData.requestedRole}
                onChange={(e) =>
                  setFormData({ ...formData, requestedRole: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                disabled={loading}
              >
                <option value="giocatore">⚽ Giocatore</option>
                <option value="allenatore">👔 Allenatore</option>
                <option value="fisioterapista">🏃 Fisioterapista</option>
                <option value="medico">👨‍⚕️ Medico</option>
                <option value="staff">🎯 Staff Tecnico</option>
              </select>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                L'amministratore confermerà il tuo ruolo
              </p>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              <Mail className="w-4 h-4 inline mr-2" />
              Email
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              placeholder="tuo@email.com"
              required
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              <Lock className="w-4 h-4 inline mr-2" />
              Password
            </label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              placeholder="••••••••"
              required
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              <Lock className="w-4 h-4 inline mr-2" />
              Conferma Password
            </label>
            <input
              type="password"
              value={formData.confirmPassword}
              onChange={(e) =>
                setFormData({ ...formData, confirmPassword: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              placeholder="••••••••"
              required
              disabled={loading}
            />
          </div>

          <motion.button
            whileHover={{ scale: loading ? 1 : 1.02 }}
            whileTap={{ scale: loading ? 1 : 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:from-primary-700 hover:to-primary-800 font-semibold disabled:opacity-50 shadow-lg mt-2"
          >
            {loading
              ? "Registrazione..."
              : isFirstUser
              ? "Crea Account Admin 👑"
              : "Crea Account"}
          </motion.button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Hai già un account?{" "}
            <Link
              to="/login"
              className="text-primary-600 dark:text-primary-400 font-semibold hover:underline"
            >
              Accedi
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
