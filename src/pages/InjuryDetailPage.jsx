import { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, FileText } from "lucide-react";
import { useStore } from "../store/useStore";
import InjuryCalendar from "../components/InjuryCalendar";
import DocumentsList from "../components/DocumentsList";

export default function InjuryDetailPage() {
  const { injuryId } = useParams();

  const players = useStore((state) => state.players);
  const injuries = useStore((state) => state.injuries);
  const loadPlayers = useStore((state) => state.loadPlayers);
  const loadInjuries = useStore((state) => state.loadInjuries);

  const injury = injuries.find((inj) => inj.id === parseInt(injuryId));
  const player = injury ? players.find((p) => p.id === injury.playerId) : null;

  useEffect(() => {
    loadPlayers();
    loadInjuries();
  }, [loadPlayers, loadInjuries]);

  if (!injury || !player) {
    return (
      <div className="text-center py-12">
        <p className="text-xl text-gray-600 dark:text-gray-400">
          Infortunio non trovato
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

  return (
    <div>
      <Link
        to={`/player/${player.id}`}
        className="inline-flex items-center gap-2 text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Torna a {player.name}
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
      >
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">
          {injury.type}
        </h2>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Giocatore: <span className="font-semibold">{player.name}</span>
        </p>
        <p className="text-gray-600 dark:text-gray-400">
          Inizio: {new Date(injury.startDate).toLocaleDateString("it-IT")}
          {injury.endDate &&
            ` - Fine: ${new Date(injury.endDate).toLocaleDateString("it-IT")}`}
        </p>
        {injury.description && (
          <p className="text-gray-700 dark:text-gray-300 mt-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
            {injury.description}
          </p>
        )}
        <div className="mt-3">
          <span
            className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
              injury.isActive
                ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
            }`}
          >
            {injury.isActive ? "Attivo" : "Chiuso"}
          </span>
        </div>
      </motion.div>

      <InjuryCalendar injuryId={parseInt(injuryId)} injury={injury} />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mt-8"
      >
        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
          <FileText className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          Documenti e Referti
        </h3>
        <DocumentsList injuryId={parseInt(injuryId)} injury={injury} />
      </motion.div>
    </div>
  );
}
