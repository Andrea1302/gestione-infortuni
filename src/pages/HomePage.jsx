import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Plus,
  Users,
  AlertCircle,
  BarChart3,
  Search,
  TrendingUp,
} from "lucide-react";
import { useStore } from "../store/useStore";
import PlayerCard from "../components/PlayerCard";
import AddPlayerModal from "../components/AddPlayerModal";
import { hasPermission, PERMISSIONS } from "../utils/permissions";

export default function HomePage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const players = useStore((state) => state.players);
  const injuries = useStore((state) => state.injuries);
  const userProfile = useStore((state) => state.userProfile);
  const loadPlayers = useStore((state) => state.loadPlayers);
  const loadInjuries = useStore((state) => state.loadInjuries);

  useEffect(() => {
    loadPlayers();
    loadInjuries();
  }, [loadPlayers, loadInjuries]);

  const getPlayerInjuries = (playerId) => {
    return injuries.filter((inj) => inj.playerId === playerId);
  };

  const activeInjuriesCount = injuries.filter((inj) => inj.isActive).length;

  const filteredPlayers = useMemo(() => {
    if (!searchQuery.trim()) return players;

    const query = searchQuery.toLowerCase();
    return players.filter(
      (player) =>
        player.name.toLowerCase().includes(query) ||
        player.position?.toLowerCase().includes(query) ||
        player.number?.toString().includes(query)
    );
  }, [players, searchQuery]);

  // Calcola giocatori disponibili
  const availablePlayers =
    players.length -
    players.filter((p) =>
      injuries.some((inj) => inj.playerId === p.id && inj.isActive)
    ).length;

  return (
    <div>
      {/* KPI Cards */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ scale: 1.02, y: -2 }}
          transition={{ type: "spring", stiffness: 300 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl p-6 border border-gray-100 dark:border-gray-700"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Totale Giocatori
              </p>
              <p className="text-2xl font-bold text-gray-800 dark:text-white">
                {players.length}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ scale: 1.02, y: -2 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 300 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl p-6 border border-gray-100 dark:border-gray-700"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Infortuni Attivi
              </p>
              <p className="text-2xl font-bold text-gray-800 dark:text-white">
                {activeInjuriesCount}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ scale: 1.02, y: -2 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 300 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl p-6 border border-gray-100 dark:border-gray-700"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Disponibili
              </p>
              <p className="text-2xl font-bold text-gray-800 dark:text-white">
                {availablePlayers}
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Link Dashboard - Solo se ha permesso */}
      {hasPermission(userProfile?.role, PERMISSIONS.VIEW_STATISTICS) && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-8"
        >
          <Link to="/dashboard" className="block group">
            <div className="bg-gradient-to-r from-primary-500 to-primary-600 dark:from-primary-600 dark:to-primary-700 rounded-xl shadow-lg hover:shadow-xl p-6 transition-all group-hover:scale-[1.02]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                    <BarChart3 className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-white">
                    <h3 className="text-xl font-bold mb-1">
                      Visualizza Dashboard Completa
                    </h3>
                    <p className="text-primary-100">
                      Grafici, statistiche avanzate e analisi dettagliate
                    </p>
                  </div>
                </div>
                <TrendingUp className="w-8 h-8 text-white/80 group-hover:text-white transition-colors" />
              </div>
            </div>
          </Link>
        </motion.div>
      )}

      {/* Sezione Giocatori */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white">
          Giocatori
        </h2>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Cerca per nome, ruolo o numero..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent w-full sm:w-80 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors shadow-lg font-semibold whitespace-nowrap"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Aggiungi</span>
          </motion.button>
        </div>
      </div>

      {searchQuery && (
        <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
          Trovati{" "}
          <span className="font-semibold">{filteredPlayers.length}</span>{" "}
          giocatori
        </div>
      )}

      {/* Lista Giocatori */}
      {players.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-12 text-center"
        >
          <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-300 mb-2">
            Nessun giocatore presente
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            Inizia aggiungendo il primo giocatore alla lista
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-semibold"
          >
            Aggiungi Primo Giocatore
          </button>
        </motion.div>
      ) : filteredPlayers.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-12 text-center"
        >
          <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-300 mb-2">
            Nessun giocatore trovato
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            Prova a modificare i criteri di ricerca
          </p>
          <button
            onClick={() => setSearchQuery("")}
            className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Cancella ricerca
          </button>
        </motion.div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPlayers.map((player, index) => (
            <motion.div
              key={player.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <PlayerCard
                player={player}
                injuries={getPlayerInjuries(player.id)}
              />
            </motion.div>
          ))}
        </div>
      )}

      <AddPlayerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
