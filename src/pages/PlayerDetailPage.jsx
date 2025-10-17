import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Plus,
  Calendar,
  AlertCircle,
  CheckCircle,
  XCircle,
  Eye,
} from "lucide-react";
import { useStore } from "../store/useStore";
import AddInjuryModal from "../components/AddInjuryModal";
import InjuryDetailsModal from "../components/InjuryDetailsModal";
import PlayerCalendar from "../components/PlayerCalendar";
import { INJURY_CATEGORIES } from "../db/database";
import { hasPermission, PERMISSIONS } from "../utils/permissions"; // AGGIUNTO

export default function PlayerDetailPage() {
  const { playerId } = useParams();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedInjury, setSelectedInjury] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const players = useStore((state) => state.players);
  const injuries = useStore((state) => state.injuries);
  const userProfile = useStore((state) => state.userProfile); // AGGIUNTO
  const loadPlayers = useStore((state) => state.loadPlayers);
  const loadInjuries = useStore((state) => state.loadInjuries);
  const closeInjury = useStore((state) => state.closeInjury);
  const deleteInjury = useStore((state) => state.deleteInjury);
  const addToast = useStore((state) => state.addToast);
  const setConfirmDialog = useStore((state) => state.setConfirmDialog);

  const player = players.find((p) => p.id === parseInt(playerId));
  const playerInjuries = injuries.filter(
    (inj) => inj.playerId === parseInt(playerId)
  );

  useEffect(() => {
    loadPlayers();
    loadInjuries(parseInt(playerId));
  }, [playerId, loadPlayers, loadInjuries, refreshKey]);

  if (!player) {
    return (
      <div className="text-center py-12">
        <p className="text-xl text-gray-600 dark:text-gray-400">
          Giocatore non trovato
        </p>
        <Link
          to="/"
          className="text-primary-600 dark:text-primary-400 hover:underline mt-4 inline-block"
        >
          Torna alla home
        </Link>
      </div>
    );
  }

  const handleCloseInjury = async (injuryId, injuryType) => {
    setConfirmDialog({
      title: "Chiudi Infortunio",
      message: `Vuoi chiudere l'infortunio "${injuryType}"? L'infortunio verrà spostato nello storico.`,
      type: "info",
      confirmText: "Chiudi",
      onConfirm: async () => {
        await closeInjury(injuryId, new Date().toISOString().split("T")[0]);
        addToast(`Infortunio "${injuryType}" chiuso con successo!`, "success");
        setRefreshKey((prev) => prev + 1);
      },
    });
  };

  const handleViewDetails = (injury) => {
    setSelectedInjury(injury);
    setDetailsModalOpen(true);
  };

  const handleDeleteInjury = async (injuryId, injuryType) => {
    setConfirmDialog({
      title: "Elimina Infortunio",
      message: `Sei sicuro di voler eliminare "${injuryType}"? Tutte le note e i documenti associati verranno eliminati definitivamente.`,
      type: "delete",
      confirmText: "Elimina",
      onConfirm: async () => {
        await deleteInjury(injuryId);
        addToast(`Infortunio "${injuryType}" eliminato`, "info");
        setRefreshKey((prev) => prev + 1);
      },
    });
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setRefreshKey((prev) => prev + 1);
  };

  const activeInjuries = playerInjuries.filter((inj) => inj.isActive);
  const closedInjuries = playerInjuries.filter((inj) => !inj.isActive);

  // Controlli permessi
  const canCreateInjury = hasPermission(
    userProfile?.role,
    PERMISSIONS.CREATE_INJURY
  );
  const canDeleteInjury = hasPermission(
    userProfile?.role,
    PERMISSIONS.DELETE_INJURY
  );
  const canCloseInjury = hasPermission(
    userProfile?.role,
    PERMISSIONS.CLOSE_INJURY
  );

  return (
    <div>
      <div className="mb-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Torna ai giocatori
        </Link>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg">
              {player.number || "?"}
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-800 dark:text-white">
                {player.name}
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                {player.position || "N/A"}
              </p>
            </div>
          </div>

          {/* Pulsante Nuovo Infortunio - Solo se ha permesso */}
          {canCreateInjury && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors shadow-lg font-semibold"
            >
              <Plus className="w-5 h-5" />
              Nuovo Infortunio
            </motion.button>
          )}
        </div>
      </div>

      {/* Infortuni Attivi */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
          <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-500" />
          Infortuni Attivi ({activeInjuries.length})
        </h2>

        {activeInjuries.length === 0 ? (
          <div className="bg-green-50 dark:bg-green-900/20 border-2 border-green-200 dark:border-green-700 rounded-xl p-6 text-center">
            <CheckCircle className="w-12 h-12 text-green-600 dark:text-green-500 mx-auto mb-3" />
            <p className="text-lg font-semibold text-green-800 dark:text-green-300">
              Nessun infortunio attivo!
            </p>
            <p className="text-green-600 dark:text-green-400">
              Il giocatore è disponibile
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {activeInjuries.map((injury) => (
              <motion.div
                key={injury.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border-l-4 border-red-500"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                        {injury.type}
                      </h3>
                      {(() => {
                        const category = INJURY_CATEGORIES.find(
                          (cat) => cat.value === (injury.category || "altro")
                        );
                        return category ? (
                          <span className="text-lg" title={category.label}>
                            {category.icon}
                          </span>
                        ) : null;
                      })()}
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                      Iniziato il:{" "}
                      {new Date(injury.startDate).toLocaleDateString("it-IT")}
                    </p>
                    {injury.description && (
                      <p className="text-gray-700 dark:text-gray-300 mt-2">
                        {injury.description}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleViewDetails(injury)}
                      className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                      title="Visualizza dettagli"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                    <Link
                      to={`/injury/${injury.id}`}
                      className="p-2 text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded-lg transition-colors"
                      title="Visualizza calendario"
                    >
                      <Calendar className="w-5 h-5" />
                    </Link>

                    {/* Pulsante Chiudi - Solo se ha permesso */}
                    {canCloseInjury && (
                      <button
                        onClick={() =>
                          handleCloseInjury(injury.id, injury.type)
                        }
                        className="p-2 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-lg transition-colors"
                        title="Chiudi infortunio"
                      >
                        <CheckCircle className="w-5 h-5" />
                      </button>
                    )}

                    {/* Pulsante Elimina - Solo se ha permesso */}
                    {canDeleteInjury && (
                      <button
                        onClick={() =>
                          handleDeleteInjury(injury.id, injury.type)
                        }
                        className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                        title="Elimina"
                      >
                        <XCircle className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Storico Infortuni */}
      {closedInjuries.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-500" />
            Storico Infortuni ({closedInjuries.length})
          </h2>

          <div className="grid gap-4">
            {closedInjuries.map((injury) => (
              <motion.div
                key={injury.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border-l-4 border-green-500 opacity-75"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                      {injury.type}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                      {new Date(injury.startDate).toLocaleDateString("it-IT")} -{" "}
                      {new Date(injury.endDate).toLocaleDateString("it-IT")}
                    </p>
                    <p className="text-sm text-green-600 dark:text-green-400 font-semibold mt-1">
                      Durata:{" "}
                      {Math.ceil(
                        (new Date(injury.endDate) -
                          new Date(injury.startDate)) /
                          (1000 * 60 * 60 * 24)
                      )}{" "}
                      giorni
                    </p>
                    {injury.description && (
                      <p className="text-gray-700 dark:text-gray-300 mt-2">
                        {injury.description}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleViewDetails(injury)}
                      className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                      title="Visualizza dettagli"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                    <Link
                      to={`/injury/${injury.id}`}
                      className="p-2 text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded-lg transition-colors"
                      title="Visualizza calendario"
                    >
                      <Calendar className="w-5 h-5" />
                    </Link>

                    {/* Pulsante Elimina - Solo se ha permesso */}
                    {canDeleteInjury && (
                      <button
                        onClick={() =>
                          handleDeleteInjury(injury.id, injury.type)
                        }
                        className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                        title="Elimina"
                      >
                        <XCircle className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Calendario */}
      {playerInjuries.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8"
        >
          <PlayerCalendar
            playerId={parseInt(playerId)}
            injuries={playerInjuries}
          />
        </motion.div>
      )}

      {/* Modals */}
      <AddInjuryModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        playerId={parseInt(playerId)}
      />

      <InjuryDetailsModal
        injury={selectedInjury}
        player={player}
        isOpen={detailsModalOpen}
        onClose={() => {
          setDetailsModalOpen(false);
          setSelectedInjury(null);
        }}
      />
    </div>
  );
}
