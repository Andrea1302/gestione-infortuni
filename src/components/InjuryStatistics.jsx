import { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  TrendingUp,
  Users,
  Trophy,
  ChevronRight,
  X,
  Calendar,
  Activity,
  Filter,
} from "lucide-react";
import { INJURY_CATEGORIES } from "../db/database";

const COLORS = [
  "#0ea5e9",
  "#f59e0b",
  "#ef4444",
  "#10b981",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
];

export default function InjuryStatistics({ players, injuries, dailyNotes }) {
  const [showMissedEventsModal, setShowMissedEventsModal] = useState(false);
  const [selectedEventType, setSelectedEventType] = useState(null);
  const [selectedPlayerId, setSelectedPlayerId] = useState(null); // null = tutti i giocatori

  // Filtra infortuni per giocatore selezionato
  const filteredInjuries = useMemo(() => {
    if (!selectedPlayerId) return injuries;
    return injuries.filter((inj) => inj.playerId === selectedPlayerId);
  }, [injuries, selectedPlayerId]);

  // Filtra note per giocatore selezionato
  const filteredDailyNotes = useMemo(() => {
    if (!selectedPlayerId) return dailyNotes;
    const playerInjuryIds = filteredInjuries.map((inj) => inj.id);
    return dailyNotes.filter((note) => playerInjuryIds.includes(note.injuryId));
  }, [dailyNotes, filteredInjuries, selectedPlayerId]);

  const stats = useMemo(() => {
    // Statistiche per tipologia
    const injuryTypes = {};
    filteredInjuries.forEach((injury) => {
      injuryTypes[injury.type] = (injuryTypes[injury.type] || 0) + 1;
    });

    const injuryTypeData = Object.entries(injuryTypes)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 7);

    // Statistiche per categoria
    const injuryCategories = {};
    filteredInjuries.forEach((injury) => {
      const category = injury.category || "altro";
      injuryCategories[category] = (injuryCategories[category] || 0) + 1;
    });

    const categoryData = INJURY_CATEGORIES.map((cat) => ({
      name: cat.label,
      value: injuryCategories[cat.value] || 0,
      icon: cat.icon,
      color: cat.color,
    })).filter((item) => item.value > 0);

    // Trend mensile
    const monthlyInjuries = {};
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = date.toLocaleDateString("it-IT", {
        month: "short",
        year: "2-digit",
      });
      monthlyInjuries[key] = 0;
    }

    filteredInjuries.forEach((injury) => {
      const date = new Date(injury.startDate);
      const key = date.toLocaleDateString("it-IT", {
        month: "short",
        year: "2-digit",
      });
      if (monthlyInjuries.hasOwnProperty(key)) {
        monthlyInjuries[key]++;
      }
    });

    const monthlyData = Object.entries(monthlyInjuries).map(
      ([month, infortuni]) => ({
        month,
        infortuni,
      })
    );

    // Durata media
    const closedInjuries = filteredInjuries.filter(
      (inj) => !inj.isActive && inj.endDate
    );
    let avgDuration = 0;
    if (closedInjuries.length > 0) {
      const totalDays = closedInjuries.reduce((sum, inj) => {
        const days = Math.ceil(
          (new Date(inj.endDate) - new Date(inj.startDate)) /
            (1000 * 60 * 60 * 24)
        );
        return sum + days;
      }, 0);
      avgDuration = Math.round(totalDays / closedInjuries.length);
    }

    // Eventi saltati
    const totalMissedTrainings = filteredDailyNotes.filter(
      (note) => note.missedTraining
    ).length;
    const totalMissedMatches = filteredDailyNotes.filter(
      (note) => note.missedMatch
    ).length;

    // Eventi saltati per giocatore
    const missedByPlayer = {};

    filteredDailyNotes.forEach((note) => {
      const injury = filteredInjuries.find((inj) => inj.id === note.injuryId);
      if (!injury) return;

      if (!missedByPlayer[injury.playerId]) {
        missedByPlayer[injury.playerId] = {
          trainings: 0,
          matches: 0,
          total: 0,
          details: [],
        };
      }

      if (note.missedTraining) {
        missedByPlayer[injury.playerId].trainings++;
        missedByPlayer[injury.playerId].total++;
        missedByPlayer[injury.playerId].details.push({
          date: note.date,
          type: "training",
          status: note.status,
          notes: note.notes,
          injuryType: injury.type,
        });
      }

      if (note.missedMatch) {
        missedByPlayer[injury.playerId].matches++;
        missedByPlayer[injury.playerId].total++;
        missedByPlayer[injury.playerId].details.push({
          date: note.date,
          type: "match",
          matchDetails: note.matchDetails,
          notes: note.notes,
          injuryType: injury.type,
        });
      }
    });

    const missedEventsData = Object.entries(missedByPlayer)
      .map(([playerId, counts]) => {
        const player = players.find((p) => p.id === parseInt(playerId));
        return {
          playerId: parseInt(playerId),
          name: player ? player.name : "Sconosciuto",
          allenamenti: counts.trainings,
          partite: counts.matches,
          total: counts.total,
          details: counts.details,
        };
      })
      .sort((a, b) => b.total - a.total);

    // Distribuzione stati
    const statusCounts = {
      differenziato: 0,
      riposo: 0,
      allenamento_parziale: 0,
      allenamento_completo: 0,
      terapia: 0,
      partita: 0,
      partita_saltata: 0,
    };

    filteredDailyNotes.forEach((note) => {
      if (statusCounts.hasOwnProperty(note.status)) {
        statusCounts[note.status]++;
      }
    });

    const statusData = Object.entries(statusCounts)
      .filter(([_, giorni]) => giorni > 0)
      .map(([name, value]) => {
        const labels = {
          differenziato: "Differenziato",
          riposo: "Riposo",
          allenamento_parziale: "Allenamento Parziale",
          allenamento_completo: "Allenamento Completo",
          terapia: "Terapia",
          partita: "Ha Giocato",
          partita_saltata: "Partita Saltata",
        };
        return {
          name: labels[name] || name,
          value,
        };
      });

    // Giocatori con più infortuni (solo se visualizzazione generale)
    let playerInjuryData = [];
    if (!selectedPlayerId) {
      const playerInjuryCounts = {};
      injuries.forEach((injury) => {
        playerInjuryCounts[injury.playerId] =
          (playerInjuryCounts[injury.playerId] || 0) + 1;
      });

      playerInjuryData = Object.entries(playerInjuryCounts)
        .map(([playerId, infortuni]) => {
          const player = players.find((p) => p.id === parseInt(playerId));
          return {
            name: player ? player.name : "Sconosciuto",
            infortuni,
          };
        })
        .sort((a, b) => b.infortuni - a.infortuni)
        .slice(0, 5);
    }

    return {
      injuryTypeData,
      categoryData,
      monthlyData,
      statusData,
      avgDuration,
      playerInjuryData,
      totalInjuries: filteredInjuries.length,
      activeInjuries: filteredInjuries.filter((inj) => inj.isActive).length,
      closedInjuries: closedInjuries.length,
      totalMissedTrainings,
      totalMissedMatches,
      missedEventsData,
    };
  }, [
    players,
    filteredInjuries,
    filteredDailyNotes,
    selectedPlayerId,
    injuries,
  ]);

  const handleOpenMissedEvents = (eventType) => {
    setSelectedEventType(eventType);
    setShowMissedEventsModal(true);
  };

  const selectedPlayer = players.find((p) => p.id === selectedPlayerId);

  return (
    <div className="space-y-6">
      {/* Filtro Giocatore */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4"
      >
        <div className="flex items-center gap-4">
          <Filter className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            Visualizza statistiche per:
          </label>
          <select
            value={selectedPlayerId || ""}
            onChange={(e) =>
              setSelectedPlayerId(
                e.target.value ? parseInt(e.target.value) : null
              )
            }
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="">Tutti i Giocatori</option>
            {players.map((player) => (
              <option key={player.id} value={player.id}>
                {player.name} {player.number ? `(#${player.number})` : ""}
              </option>
            ))}
          </select>
          {selectedPlayerId && (
            <button
              onClick={() => setSelectedPlayerId(null)}
              className="px-3 py-2 text-sm bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              Reset
            </button>
          )}
        </div>
      </motion.div>

      {/* Titolo con nome giocatore */}
      {selectedPlayer && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
            Statistiche di {selectedPlayer.name}
          </h2>
        </motion.div>
      )}

      {/* Cards Statistiche Principali */}
      <div className="grid md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white"
        >
          <p className="text-sm opacity-90">Totale Infortuni</p>
          <p className="text-4xl font-bold mt-2">{stats.totalInjuries}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl shadow-lg p-6 text-white"
        >
          <p className="text-sm opacity-90">Infortuni Attivi</p>
          <p className="text-4xl font-bold mt-2">{stats.activeInjuries}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white"
        >
          <p className="text-sm opacity-90">Infortuni Risolti</p>
          <p className="text-4xl font-bold mt-2">{stats.closedInjuries}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white"
        >
          <p className="text-sm opacity-90">Durata Media</p>
          <p className="text-4xl font-bold mt-2">{stats.avgDuration}</p>
          <p className="text-sm opacity-90">giorni</p>
        </motion.div>
      </div>

      {/* Cards Eventi Saltati */}
      <div className="grid md:grid-cols-2 gap-4">
        <motion.button
          onClick={() => handleOpenMissedEvents("training")}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.02 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white text-left cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-5 h-5" />
                <p className="text-sm opacity-90">Allenamenti Saltati</p>
              </div>
              <p className="text-4xl font-bold">{stats.totalMissedTrainings}</p>
              <p className="text-xs opacity-75 mt-1">Click per dettagli</p>
            </div>
            <ChevronRight className="w-6 h-6 opacity-70" />
          </div>
        </motion.button>

        <motion.button
          onClick={() => handleOpenMissedEvents("match")}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          whileHover={{ scale: 1.02 }}
          className="bg-gradient-to-br from-pink-500 to-pink-600 rounded-xl shadow-lg p-6 text-white text-left cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Trophy className="w-5 h-5" />
                <p className="text-sm opacity-90">Partite Saltate</p>
              </div>
              <p className="text-4xl font-bold">{stats.totalMissedMatches}</p>
              <p className="text-xs opacity-75 mt-1">Click per dettagli</p>
            </div>
            <ChevronRight className="w-6 h-6 opacity-70" />
          </div>
        </motion.button>
      </div>

      {/* Grafici */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* NUOVO: Statistiche per Categoria */}
        {stats.categoryData.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              Infortuni per Categoria
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent, icon }) =>
                    `${icon} ${name} (${(percent * 100).toFixed(0)}%)`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {stats.categoryData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name, props) => [
                    `${value} infortuni`,
                    props.payload.name,
                  ]}
                  contentStyle={{
                    backgroundColor: "#fff",
                    border: "1px solid #ccc",
                    borderRadius: "8px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Lista dettagliata categorie */}
            <div className="mt-4 space-y-2">
              {stats.categoryData.map((cat, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded-lg"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{cat.icon}</span>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {cat.name}
                    </span>
                  </div>
                  <span className="text-sm font-bold text-gray-800 dark:text-white">
                    {cat.value}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Tipologie di Infortunio */}
        {stats.injuryTypeData.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              Tipologie Specifiche
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.injuryTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name} (${(percent * 100).toFixed(0)}%)`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {stats.injuryTypeData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name, props) => [
                    `${value} casi`,
                    props.payload.name,
                  ]}
                  contentStyle={{
                    backgroundColor: "#fff",
                    border: "1px solid #ccc",
                    borderRadius: "8px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* Trend Mensile */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
        >
          <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">
            Trend Mensile (Ultimi 12 mesi)
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats.monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis
                allowDecimals={false}
                tickFormatter={(value) => Math.round(value)}
              />
              <Tooltip
                formatter={(value) => [`${value} infortuni`, "Totale"]}
                labelStyle={{ color: "#374151" }}
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #ccc",
                  borderRadius: "8px",
                }}
              />
              <Bar dataKey="infortuni" fill="#0ea5e9" name="Infortuni" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Distribuzione Stati Recupero */}
        {stats.statusData.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">
              <Activity className="w-5 h-5 inline mr-2" />
              Distribuzione Stati Recupero
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name} (${(percent * 100).toFixed(0)}%)`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {stats.statusData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name, props) => [
                    `${value} giorni`,
                    props.payload.name,
                  ]}
                  contentStyle={{
                    backgroundColor: "#fff",
                    border: "1px solid #ccc",
                    borderRadius: "8px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* Giocatori con Più Infortuni - Solo visualizzazione generale */}
        {!selectedPlayerId && stats.playerInjuryData.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
          >
            <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">
              Giocatori con Più Infortuni
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.playerInjuryData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tickFormatter={(value) => Math.round(value)}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={100}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip
                  formatter={(value) => [`${value} infortuni`, "Totale"]}
                  labelStyle={{ color: "#374151" }}
                  contentStyle={{
                    backgroundColor: "#fff",
                    border: "1px solid #ccc",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="infortuni" fill="#ef4444" name="Infortuni" />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* Eventi Saltati per Giocatore */}
        {stats.missedEventsData.length > 0 && !selectedPlayerId && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 lg:col-span-2"
          >
            <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">
              Eventi Saltati per Giocatore
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.missedEventsData.slice(0, 10)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="name"
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  tick={{ fontSize: 11 }}
                />
                <YAxis
                  allowDecimals={false}
                  tickFormatter={(value) => Math.round(value)}
                />
                <Tooltip
                  formatter={(value, name) => {
                    const label =
                      name === "Allenamenti Saltati"
                        ? "allenamenti"
                        : "partite";
                    return [`${value} ${label}`, name];
                  }}
                  labelStyle={{ color: "#374151", fontWeight: "bold" }}
                  contentStyle={{
                    backgroundColor: "#fff",
                    border: "1px solid #ccc",
                    borderRadius: "8px",
                  }}
                />
                <Legend wrapperStyle={{ paddingTop: "10px" }} />
                <Bar
                  dataKey="allenamenti"
                  fill="#f59e0b"
                  name="Allenamenti Saltati"
                  stackId="a"
                />
                <Bar
                  dataKey="partite"
                  fill="#ec4899"
                  name="Partite Saltate"
                  stackId="a"
                />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}
      </div>

      {/* Modal Dettagli Eventi Saltati */}
      <MissedEventsDetailModal
        isOpen={showMissedEventsModal}
        onClose={() => setShowMissedEventsModal(false)}
        eventType={selectedEventType}
        missedEventsData={stats.missedEventsData}
        players={players}
      />
    </div>
  );
}

// Modal Dettagli Eventi Saltati (UGUALE A PRIMA)
function MissedEventsDetailModal({
  isOpen,
  onClose,
  eventType,
  missedEventsData,
  players,
}) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      document.body.style.height = "100vh";
      document.body.style.margin = "0";
      document.body.style.padding = "0";
    } else {
      document.body.style.overflow = "";
      document.body.style.height = "";
      document.body.style.margin = "";
      document.body.style.padding = "";
    }
    return () => {
      document.body.style.overflow = "";
      document.body.style.height = "";
      document.body.style.margin = "";
      document.body.style.padding = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const title =
    eventType === "training"
      ? "Allenamenti Saltati"
      : eventType === "match"
      ? "Partite Saltate"
      : "Eventi Saltati";

  const filteredData = missedEventsData
    .map((playerData) => {
      const filteredDetails = playerData.details.filter((detail) =>
        eventType === "training"
          ? detail.type === "training"
          : detail.type === "match"
      );
      return {
        ...playerData,
        details: filteredDetails,
        totale: filteredDetails.length,
      };
    })
    .filter((playerData) => playerData.totale > 0)
    .sort((a, b) => b.totale - a.totale);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          margin: 0,
          padding: 0,
          width: "100vw",
          height: "100vh",
          zIndex: 9998,
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          backdropFilter: "blur(2px)",
        }}
      />

      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          margin: 0,
          padding: 0,
          width: "100vw",
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 9999,
          pointerEvents: "none",
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden flex flex-col pointer-events-auto"
          style={{
            width: "calc(100% - 32px)",
            maxWidth: "56rem",
            maxHeight: "85vh",
            margin: "16px",
          }}
        >
          <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
              {eventType === "training" ? (
                <Users className="w-6 h-6 text-orange-600" />
              ) : (
                <Trophy className="w-6 h-6 text-pink-600" />
              )}
              {title}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {filteredData.length === 0 ? (
              <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                Nessun evento registrato
              </p>
            ) : (
              <div className="space-y-6">
                {filteredData.map((playerData) => (
                  <div
                    key={playerData.playerId}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-700/50"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-lg text-gray-800 dark:text-white">
                        {playerData.name}
                      </h3>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          eventType === "training"
                            ? "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300"
                            : "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300"
                        }`}
                      >
                        {playerData.totale}{" "}
                        {playerData.totale === 1 ? "evento" : "eventi"}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {playerData.details
                        .sort((a, b) => new Date(b.date) - new Date(a.date))
                        .map((event, idx) => (
                          <div
                            key={idx}
                            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 py-3 px-4 bg-white dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-600"
                          >
                            <div className="flex items-center gap-3 flex-1">
                              <Calendar className="w-4 h-4 text-gray-500 dark:text-gray-400 flex-shrink-0" />
                              <div className="flex-1">
                                <p className="text-sm font-medium text-gray-800 dark:text-white">
                                  {new Date(event.date).toLocaleDateString(
                                    "it-IT",
                                    {
                                      weekday: "long",
                                      day: "numeric",
                                      month: "long",
                                      year: "numeric",
                                    }
                                  )}
                                </p>
                                {event.matchDetails && (
                                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                                    <Trophy className="w-3 h-3 inline mr-1" />
                                    {event.matchDetails}
                                  </p>
                                )}
                                {event.injuryType && (
                                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                                    Infortunio: {event.injuryType}
                                  </p>
                                )}
                                {event.notes && (
                                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 italic">
                                    "{event.notes}"
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <button
              onClick={onClose}
              className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
            >
              Chiudi
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
