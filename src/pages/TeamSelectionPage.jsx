import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Activity, Plus, LogIn, Trophy, Users, LogOut } from "lucide-react";
import { useStore } from "../store/useStore";
import { teamService } from "../services/teamService";

export default function TeamSelectionPage() {
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const currentUser = useStore((state) => state.currentUser);
  const logoutUser = useStore((state) => state.logoutUser);
  const setCurrentTeam = useStore((state) => state.setCurrentTeam);

  useEffect(() => {
    loadUserTeams();
  }, [currentUser]);

  const loadUserTeams = async () => {
    if (!currentUser?.uid) return;

    setLoading(true);
    try {
      const userTeams = await teamService.getUserTeams(currentUser.uid);
      setTeams(userTeams);
    } catch (error) {
      console.error("Errore caricamento squadre:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTeam = (team) => {
    setCurrentTeam(team.id, team.name, team.role);
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-blue-50 to-primary-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-blue-50 to-primary-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Activity className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">
            Le Tue Squadre
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Seleziona una squadra o creane una nuova
          </p>
        </div>

        {/* Teams Grid */}
        {teams.length > 0 && (
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            {teams.map((team, index) => (
              <motion.div
                key={team.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => handleSelectTeam(team)}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 cursor-pointer hover:scale-105 transition-transform border-2 border-transparent hover:border-primary-500"
              >
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center flex-shrink-0">
                    {team.logo ? (
                      <img
                        src={team.logo}
                        alt={team.name}
                        className="w-full h-full object-cover rounded-xl"
                      />
                    ) : (
                      <Trophy className="w-8 h-8 text-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-1">
                      {team.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      Ruolo:{" "}
                      <span className="font-semibold text-primary-600 dark:text-primary-400">
                        {team.role}
                      </span>
                    </p>
                    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                      <Users className="w-4 h-4" />
                      <span>Squadra attiva</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="grid md:grid-cols-2 gap-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/create-team")}
            className="flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl hover:from-primary-700 hover:to-primary-800 font-semibold shadow-lg"
          >
            <Plus className="w-6 h-6" />
            Crea Nuova Squadra
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/join-team")}
            className="flex items-center justify-center gap-3 px-6 py-4 bg-white dark:bg-gray-800 text-gray-800 dark:text-white border-2 border-gray-300 dark:border-gray-600 rounded-xl hover:border-primary-500 font-semibold shadow-lg"
          >
            <LogIn className="w-6 h-6" />
            Unisciti a Squadra
          </motion.button>
        </div>

        {/* Logout */}
        <div className="mt-6 text-center">
          <button
            onClick={logoutUser}
            className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
