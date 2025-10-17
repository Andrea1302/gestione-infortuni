import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart3,
  TrendingUp,
  Users,
  AlertTriangle,
  Clock,
  Activity,
  Calendar,
  Award,
  FileDown,
  Filter,
  X,
} from "lucide-react";
import { useStore } from "../store/useStore";
import { INJURY_CATEGORIES } from "../db/database";
import { hasPermission, PERMISSIONS } from "../utils/permissions";
import { generateInjuryReport } from "../services/pdfService";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

export default function DashboardPage() {
  const players = useStore((state) => state.players);
  const injuries = useStore((state) => state.injuries);
  const userProfile = useStore((state) => state.userProfile);
  const loadPlayers = useStore((state) => state.loadPlayers);
  const loadInjuries = useStore((state) => state.loadInjuries);
  const addToast = useStore((state) => state.addToast);

  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  // ==========================================
  // STATI FILTRI
  // ==========================================
  const [filters, setFilters] = useState({
    period: "all", // all, 7days, 30days, 90days, year, custom
    category: "all",
    status: "all", // all, active, closed
    playerId: "all",
    customStartDate: "",
    customEndDate: "",
  });

  useEffect(() => {
    const loadData = async () => {
      await loadPlayers();
      await loadInjuries();
      setLoading(false);
    };
    loadData();
  }, [loadPlayers, loadInjuries]);

  // ==========================================
  // FILTRAGGIO DATI
  // ==========================================
  const filteredInjuries = useMemo(() => {
    let result = [...injuries];

    // Filtro Periodo
    if (filters.period !== "all") {
      const now = new Date();
      let startDate = new Date();

      switch (filters.period) {
        case "7days":
          startDate.setDate(now.getDate() - 7);
          break;
        case "30days":
          startDate.setDate(now.getDate() - 30);
          break;
        case "90days":
          startDate.setDate(now.getDate() - 90);
          break;
        case "year":
          startDate.setFullYear(now.getFullYear() - 1);
          break;
        case "custom":
          if (filters.customStartDate) {
            startDate = new Date(filters.customStartDate);
          }
          break;
      }

      result = result.filter((inj) => {
        const injDate = new Date(inj.startDate);
        if (filters.period === "custom" && filters.customEndDate) {
          const endDate = new Date(filters.customEndDate);
          return injDate >= startDate && injDate <= endDate;
        }
        return injDate >= startDate;
      });
    }

    // Filtro Categoria
    if (filters.category !== "all") {
      result = result.filter((inj) => inj.category === filters.category);
    }

    // Filtro Stato
    if (filters.status !== "all") {
      result = result.filter((inj) =>
        filters.status === "active" ? inj.isActive : !inj.isActive
      );
    }

    // Filtro Giocatore
    if (filters.playerId !== "all") {
      result = result.filter(
        (inj) => inj.playerId === parseInt(filters.playerId)
      );
    }

    return result;
  }, [injuries, filters]);

  // ==========================================
  // CALCOLO STATISTICHE (su dati filtrati)
  // ==========================================
  const activeInjuries = filteredInjuries.filter((inj) => inj.isActive);
  const closedInjuries = filteredInjuries.filter((inj) => !inj.isActive);

  const totalDaysLost = closedInjuries.reduce((sum, inj) => {
    const days = Math.ceil(
      (new Date(inj.endDate) - new Date(inj.startDate)) / (1000 * 60 * 60 * 24)
    );
    return sum + days;
  }, 0);

  const avgDaysPerInjury =
    closedInjuries.length > 0
      ? Math.round(totalDaysLost / closedInjuries.length)
      : 0;

  const injuredPlayers = new Set(activeInjuries.map((inj) => inj.playerId))
    .size;

  const injuriesByCategory = INJURY_CATEGORIES.map((cat) => {
    const count = filteredInjuries.filter(
      (inj) => inj.category === cat.value
    ).length;
    return {
      name: cat.label,
      value: count,
      icon: cat.icon,
    };
  }).filter((item) => item.value > 0);

  const playerInjuryCounts = {};
  filteredInjuries.forEach((inj) => {
    playerInjuryCounts[inj.playerId] =
      (playerInjuryCounts[inj.playerId] || 0) + 1;
  });

  const topInjuredPlayers = Object.entries(playerInjuryCounts)
    .map(([playerId, count]) => {
      const player = players.find((p) => p.id === parseInt(playerId));
      return {
        id: playerId,
        name: player?.name || "Sconosciuto",
        number: player?.number,
        count,
      };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const last12Months = [];
  for (let i = 11; i >= 0; i--) {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    const monthName = date.toLocaleDateString("it-IT", {
      month: "short",
      year: "numeric",
    });

    const monthInjuries = filteredInjuries.filter((inj) => {
      const injDate = new Date(inj.startDate);
      return (
        injDate.getMonth() === date.getMonth() &&
        injDate.getFullYear() === date.getFullYear()
      );
    }).length;

    last12Months.push({
      month: monthName,
      count: monthInjuries,
    });
  }

  const COLORS = [
    "#3b82f6",
    "#ef4444",
    "#10b981",
    "#f59e0b",
    "#8b5cf6",
    "#ec4899",
  ];

  // ==========================================
  // HANDLERS
  // ==========================================
  const handleExportPDF = () => {
    try {
      generateInjuryReport({
        players,
        injuries: filteredInjuries,
        activeInjuries,
        closedInjuries,
        totalDaysLost,
        avgDaysPerInjury,
        injuredPlayers,
        topInjuredPlayers,
        injuriesByCategory,
      });
      addToast("Report PDF generato con successo! 📄", "success");
    } catch (error) {
      console.error("Errore generazione PDF:", error);
      addToast("Errore durante la generazione del PDF", "error");
    }
  };

  const handleResetFilters = () => {
    setFilters({
      period: "all",
      category: "all",
      status: "all",
      playerId: "all",
      customStartDate: "",
      customEndDate: "",
    });
    addToast("Filtri resettati", "info");
  };

  const isFiltered =
    filters.period !== "all" ||
    filters.category !== "all" ||
    filters.status !== "all" ||
    filters.playerId !== "all";

  // Verifica permessi
  if (!hasPermission(userProfile?.role, PERMISSIONS.VIEW_STATISTICS)) {
    return (
      <div className="text-center py-12">
        <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
          Accesso Negato
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Non hai i permessi per visualizzare le statistiche.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // ==========================================
  // RENDER
  // ==========================================
  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-primary-600 dark:text-primary-400" />
            Dashboard Statistiche
            {isFiltered && (
              <span className="text-sm font-normal text-primary-600 dark:text-primary-400">
                (Filtrata)
              </span>
            )}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            {isFiltered
              ? `Mostrando ${filteredInjuries.length} di ${injuries.length} infortuni`
              : "Panoramica completa degli infortuni della squadra"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Pulsante Filtri */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-colors shadow-lg font-semibold ${
              showFilters || isFiltered
                ? "bg-primary-600 text-white hover:bg-primary-700"
                : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
            }`}
          >
            <Filter className="w-5 h-5" />
            Filtri
            {isFiltered && (
              <span className="w-2 h-2 bg-white rounded-full"></span>
            )}
          </motion.button>

          {/* Pulsante Export PDF */}
          {hasPermission(userProfile?.role, PERMISSIONS.EXPORT_DATA) && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleExportPDF}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-lg font-semibold"
            >
              <FileDown className="w-5 h-5" />
              Esporta PDF
            </motion.button>
          )}
        </div>
      </div>

      {/* Panel Filtri */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-8 overflow-hidden"
          >
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
                  <Filter className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                  Filtra Dati
                </h3>
                {isFiltered && (
                  <button
                    onClick={handleResetFilters}
                    className="flex items-center gap-2 px-4 py-2 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                  >
                    <X className="w-4 h-4" />
                    Reset Filtri
                  </button>
                )}
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Filtro Periodo */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Periodo
                  </label>
                  <select
                    value={filters.period}
                    onChange={(e) =>
                      setFilters({ ...filters, period: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="all">Tutti i periodi</option>
                    <option value="7days">Ultimi 7 giorni</option>
                    <option value="30days">Ultimi 30 giorni</option>
                    <option value="90days">Ultimi 90 giorni</option>
                    <option value="year">Ultimo anno</option>
                    <option value="custom">Personalizzato</option>
                  </select>
                </div>

                {/* Filtro Categoria */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Categoria
                  </label>
                  <select
                    value={filters.category}
                    onChange={(e) =>
                      setFilters({ ...filters, category: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="all">Tutte le categorie</option>
                    {INJURY_CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.icon} {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Filtro Stato */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Stato
                  </label>
                  <select
                    value={filters.status}
                    onChange={(e) =>
                      setFilters({ ...filters, status: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="all">Tutti</option>
                    <option value="active">Solo Attivi</option>
                    <option value="closed">Solo Chiusi</option>
                  </select>
                </div>

                {/* Filtro Giocatore */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Giocatore
                  </label>
                  <select
                    value={filters.playerId}
                    onChange={(e) =>
                      setFilters({ ...filters, playerId: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="all">Tutti i giocatori</option>
                    {players.map((player) => (
                      <option key={player.id} value={player.id}>
                        {player.number ? `#${player.number} - ` : ""}
                        {player.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Date Personalizzate */}
              {filters.period === "custom" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="grid md:grid-cols-2 gap-4 mt-4"
                >
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Data Inizio
                    </label>
                    <input
                      type="date"
                      value={filters.customStartDate}
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          customStartDate: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Data Fine
                    </label>
                    <input
                      type="date"
                      value={filters.customEndDate}
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          customEndDate: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl shadow-lg p-6 text-white"
        >
          <div className="flex items-center justify-between mb-4">
            <AlertTriangle className="w-8 h-8" />
            <span className="text-3xl font-bold">{activeInjuries.length}</span>
          </div>
          <h3 className="text-lg font-semibold">Infortuni Attivi</h3>
          <p className="text-red-100 text-sm">
            {injuredPlayers} giocatori infortunati
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white"
        >
          <div className="flex items-center justify-between mb-4">
            <Activity className="w-8 h-8" />
            <span className="text-3xl font-bold">
              {filteredInjuries.length}
            </span>
          </div>
          <h3 className="text-lg font-semibold">Totale Infortuni</h3>
          <p className="text-blue-100 text-sm">
            {closedInjuries.length} chiusi, {activeInjuries.length} attivi
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white"
        >
          <div className="flex items-center justify-between mb-4">
            <Clock className="w-8 h-8" />
            <span className="text-3xl font-bold">{totalDaysLost}</span>
          </div>
          <h3 className="text-lg font-semibold">Giorni Totali Persi</h3>
          <p className="text-orange-100 text-sm">
            Media: {avgDaysPerInjury} giorni/infortunio
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white"
        >
          <div className="flex items-center justify-between mb-4">
            <Users className="w-8 h-8" />
            <span className="text-3xl font-bold">
              {players.length - injuredPlayers}
            </span>
          </div>
          <h3 className="text-lg font-semibold">Giocatori Disponibili</h3>
          <p className="text-green-100 text-sm">
            {Math.round(
              ((players.length - injuredPlayers) / players.length) * 100
            )}
            % della rosa
          </p>
        </motion.div>
      </div>

      {/* Grafici */}
      <div className="grid lg:grid-cols-2 gap-8 mb-8">
        {/* Grafico Torta */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
        >
          <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
            <Award className="w-6 h-6 text-primary-600 dark:text-primary-400" />
            Infortuni per Categoria
          </h3>

          {injuriesByCategory.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={injuriesByCategory}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name} (${(percent * 100).toFixed(0)}%)`
                  }
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {injuriesByCategory.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-gray-500 dark:text-gray-400 py-12">
              Nessun dato disponibile con i filtri applicati
            </p>
          )}
        </motion.div>

        {/* Grafico Linea */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
        >
          <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-primary-600 dark:text-primary-400" />
            Trend Infortuni (12 mesi)
          </h3>

          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={last12Months}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis
                dataKey="month"
                stroke="#9ca3af"
                style={{ fontSize: "12px" }}
              />
              <YAxis stroke="#9ca3af" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1f2937",
                  border: "none",
                  borderRadius: "8px",
                  color: "#fff",
                }}
              />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#3b82f6"
                strokeWidth={3}
                dot={{ fill: "#3b82f6", r: 5 }}
                activeDot={{ r: 8 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Top 5 Giocatori */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
      >
        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
          <Calendar className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          Top 5 Giocatori Più Infortunati
        </h3>

        {topInjuredPlayers.length > 0 ? (
          <div className="space-y-4">
            {topInjuredPlayers.map((player, index) => (
              <div
                key={player.id}
                className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  {player.number || "?"}
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-800 dark:text-white">
                    {player.name}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {player.count} infortuni totali
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                    #{index + 1}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 dark:text-gray-400 py-8">
            Nessun dato disponibile con i filtri applicati
          </p>
        )}
      </motion.div>
    </div>
  );
}
