import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { LogIn, ArrowLeft, Users, AlertCircle } from "lucide-react";
import { useStore } from "../store/useStore";
import { teamService } from "../services/teamService";
import { ROLE_LABELS, ROLE_ICONS } from "../utils/permissions";

export default function JoinTeamPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    inviteCode: "",
    requestedRole: "giocatore",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [teamName, setTeamName] = useState("");

  const currentUser = useStore((state) => state.currentUser);
  const addToast = useStore((state) => state.addToast);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.inviteCode.length < 10) {
      setError("Codice invito non valido");
      return;
    }

    setLoading(true);

    try {
      const { teamName: name } = await teamService.joinTeam(
        formData.inviteCode.toUpperCase(),
        currentUser.uid,
        formData.requestedRole
      );

      setTeamName(name);
      setSuccess(true);
      addToast("Richiesta inviata con successo! ⏳", "success");
    } catch (error) {
      console.error("Errore join squadra:", error);
      setError(error.message || "Errore durante la richiesta");
      addToast(error.message || "Errore join squadra", "error");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-blue-50 to-primary-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 w-full max-w-md text-center"
        >
          <div className="w-20 h-20 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <Users className="w-10 h-10 text-orange-600 dark:text-orange-400 animate-pulse" />
          </div>

          <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">
            Richiesta Inviata! ⏳
          </h1>

          <p className="text-gray-600 dark:text-gray-400 mb-2">
            Hai richiesto di unirti a:
          </p>
          <p className="text-xl font-semibold text-primary-600 dark:text-primary-400 mb-6">
            {teamName}
          </p>

          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
            <p className="text-sm text-blue-800 dark:text-blue-300">
              L'amministratore della squadra riceverà una notifica e approverà
              la tua richiesta. Riceverai un'email quando sarai accettato.
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/team-selection")}
            className="w-full px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:from-primary-700 hover:to-primary-800 font-semibold shadow-lg"
          >
            Torna alle Squadre
          </motion.button>

          <button
            onClick={() => {
              setSuccess(false);
              setFormData({ inviteCode: "", requestedRole: "giocatore" });
            }}
            className="mt-4 text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
          >
            Unisciti a un'altra squadra
          </button>
        </motion.div>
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
        {/* Header */}
        <button
          onClick={() => navigate("/team-selection")}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Indietro
        </button>

        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <LogIn className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Unisciti a una Squadra
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Inserisci il codice invito ricevuto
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

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Codice Invito
            </label>
            <input
              type="text"
              value={formData.inviteCode}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  inviteCode: e.target.value.toUpperCase(),
                })
              }
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-mono text-lg tracking-wider text-center"
              placeholder="ABCD-1234-EFGH56"
              required
              disabled={loading}
              maxLength={16}
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              Formato: XXXX-XXXX-XXXXXX
            </p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Mi unisco come
            </label>
            <select
              value={formData.requestedRole}
              onChange={(e) =>
                setFormData({ ...formData, requestedRole: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              disabled={loading}
            >
              <option value="giocatore">
                {ROLE_ICONS.giocatore} {ROLE_LABELS.giocatore}
              </option>
              <option value="allenatore">
                {ROLE_ICONS.allenatore} {ROLE_LABELS.allenatore}
              </option>
              <option value="fisioterapista">
                {ROLE_ICONS.fisioterapista} {ROLE_LABELS.fisioterapista}
              </option>
              <option value="medico">
                {ROLE_ICONS.medico} {ROLE_LABELS.medico}
              </option>
              <option value="staff">
                {ROLE_ICONS.staff} {ROLE_LABELS.staff}
              </option>
            </select>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              L'amministratore della squadra confermerà il tuo ruolo
            </p>
          </div>

          <motion.button
            whileHover={{ scale: loading ? 1 : 1.02 }}
            whileTap={{ scale: loading ? 1 : 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:from-primary-700 hover:to-primary-800 font-semibold disabled:opacity-50 shadow-lg"
          >
            {loading ? "Invio richiesta..." : "Richiedi Accesso"}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
