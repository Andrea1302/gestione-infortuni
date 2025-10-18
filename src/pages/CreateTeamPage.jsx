import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Trophy, ArrowLeft, Check, Copy } from "lucide-react";
import { useStore } from "../store/useStore";
import { teamService } from "../services/teamService";

export default function CreateTeamPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: Form, 2: Success
  const [formData, setFormData] = useState({
    name: "",
    logo: null,
  });
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const currentUser = useStore((state) => state.currentUser);
  const setCurrentTeam = useStore((state) => state.setCurrentTeam);
  const addToast = useStore((state) => state.addToast);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.name.length < 3) {
      setError("Il nome della squadra deve essere di almeno 3 caratteri");
      return;
    }

    setLoading(true);

    try {
      const { teamId, inviteCode: code } = await teamService.createTeam(
        formData.name,
        currentUser.uid,
        formData.logo
      );

      console.log("✅ Squadra creata, ID:", teamId);
      setInviteCode(code);
      setStep(2);
      addToast("Squadra creata con successo! 🎉", "success");
    } catch (error) {
      console.error("Errore creazione squadra:", error);
      setError("Errore durante la creazione della squadra");
      addToast("Errore creazione squadra", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(inviteCode);
    addToast("Codice copiato negli appunti! 📋", "success");
  };

  const handleGoToDashboard = async () => {
    // Ricarica le squadre dell'utente
    const teams = await teamService.getUserTeams(currentUser.uid);
    const newTeam = teams.find((t) => t.inviteCode === inviteCode);

    if (newTeam) {
      setCurrentTeam(newTeam.id, newTeam.name, newTeam.role);
      navigate("/");
    }
  };

  if (step === 2) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-blue-50 to-primary-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 w-full max-w-md text-center"
        >
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="w-10 h-10 text-green-600 dark:text-green-400" />
          </div>

          <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">
            Squadra Creata! 🎉
          </h1>

          <p className="text-gray-600 dark:text-gray-400 mb-6">
            La tua squadra{" "}
            <span className="font-semibold text-primary-600 dark:text-primary-400">
              {formData.name}
            </span>{" "}
            è stata creata con successo.
          </p>

          {/* Invite Code */}
          <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6 mb-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              Codice Invito
            </p>
            <div className="flex items-center justify-center gap-3">
              <code className="text-2xl font-bold text-primary-600 dark:text-primary-400 tracking-wider">
                {inviteCode}
              </code>
              <button
                onClick={handleCopyCode}
                className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
                title="Copia codice"
              >
                <Copy className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
              Condividi questo codice con il tuo staff per invitarli
            </p>
          </div>

          {/* Actions */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleGoToDashboard}
            className="w-full px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:from-primary-700 hover:to-primary-800 font-semibold shadow-lg"
          >
            Vai alla Dashboard
          </motion.button>

          <button
            onClick={() => navigate("/team-selection")}
            className="mt-4 text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
          >
            Torna alle squadre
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
            <Trophy className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Crea la Tua Squadra
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Inizia a gestire gli infortuni del tuo team
          </p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
          >
            <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Nome Squadra
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              placeholder="AC Milan Primavera"
              required
              disabled={loading}
            />
          </div>

          {/* Logo (opzionale) - per ora disabilitato */}
          {/* <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Logo Squadra (opzionale)
            </label>
            <input
              type="file"
              accept="image/*"
              className="w-full"
              disabled={loading}
            />
          </div> */}

          <motion.button
            whileHover={{ scale: loading ? 1 : 1.02 }}
            whileTap={{ scale: loading ? 1 : 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:from-primary-700 hover:to-primary-800 font-semibold disabled:opacity-50 shadow-lg"
          >
            {loading ? "Creazione..." : "Crea Squadra"}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
