import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp } from 'lucide-react';

const COLORS = ['#0ea5e9', '#f59e0b', '#ef4444', '#10b981', '#8b5cf6', '#ec4899', '#14b8a6'];

export default function InjuryStatistics({ players, injuries, dailyNotes }) {
  const stats = useMemo(() => {
    // Injuries by type
    const injuryTypes = {};
    injuries.forEach(injury => {
      injuryTypes[injury.type] = (injuryTypes[injury.type] || 0) + 1;
    });
    
    const injuryTypeData = Object.entries(injuryTypes)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 7); // Top 7

    // Injuries by month (last 12 months)
    const monthlyInjuries = {};
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = date.toLocaleDateString('it-IT', { month: 'short', year: '2-digit' });
      monthlyInjuries[key] = 0;
    }

    injuries.forEach(injury => {
      const date = new Date(injury.startDate);
      const key = date.toLocaleDateString('it-IT', { month: 'short', year: '2-digit' });
      if (monthlyInjuries.hasOwnProperty(key)) {
        monthlyInjuries[key]++;
      }
    });

    const monthlyData = Object.entries(monthlyInjuries).map(([month, count]) => ({
      month,
      count
    }));

    // Recovery status distribution
    const statusCounts = {
      differenziato: 0,
      riposo: 0,
      allenamento: 0,
      terapia: 0
    };

    dailyNotes.forEach(note => {
      if (statusCounts.hasOwnProperty(note.status)) {
        statusCounts[note.status]++;
      }
    });

    const statusData = Object.entries(statusCounts)
      .filter(([_, count]) => count > 0)
      .map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value
      }));

    // Average injury duration
    const closedInjuries = injuries.filter(inj => !inj.isActive && inj.endDate);
    let avgDuration = 0;
    if (closedInjuries.length > 0) {
      const totalDays = closedInjuries.reduce((sum, inj) => {
        const days = Math.ceil((new Date(inj.endDate) - new Date(inj.startDate)) / (1000 * 60 * 60 * 24));
        return sum + days;
      }, 0);
      avgDuration = Math.round(totalDays / closedInjuries.length);
    }

    // Players most injured
    const playerInjuryCounts = {};
    injuries.forEach(injury => {
      playerInjuryCounts[injury.playerId] = (playerInjuryCounts[injury.playerId] || 0) + 1;
    });

    const playerInjuryData = Object.entries(playerInjuryCounts)
      .map(([playerId, count]) => {
        const player = players.find(p => p.id === parseInt(playerId));
        return {
          name: player ? player.name : 'Sconosciuto',
          count
        };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      injuryTypeData,
      monthlyData,
      statusData,
      avgDuration,
      playerInjuryData,
      totalInjuries: injuries.length,
      activeInjuries: injuries.filter(inj => inj.isActive).length,
      closedInjuries: closedInjuries.length
    };
  }, [players, injuries, dailyNotes]);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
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

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Injury Types Chart */}
        {stats.injuryTypeData.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary-600" />
              Tipologie di Infortunio
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.injuryTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {stats.injuryTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* Monthly Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <h3 className="text-lg font-bold text-gray-800 mb-4">Trend Mensile (Ultimi 12 mesi)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats.monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#0ea5e9" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Recovery Status Distribution */}
        {stats.statusData.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h3 className="text-lg font-bold text-gray-800 mb-4">Stati di Recupero</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {stats.statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* Players Most Injured */}
        {stats.playerInjuryData.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h3 className="text-lg font-bold text-gray-800 mb-4">Giocatori con Più Infortuni</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.playerInjuryData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={100} />
                <Tooltip />
                <Bar dataKey="count" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}
      </div>
    </div>
  );
}
