import { Link, useNavigate } from "react-router-dom";
import {
  Home,
  Activity,
  Trash2,
  Download,
  Upload,
  Moon,
  Sun,
  LogOut,
  User,
  Users,
  BarChart3,
  Clock,
  RefreshCw,
} from "lucide-react";
import { exportData, importData, resetDatabase } from "../db/database";
import { useStore } from "../store/useStore";
import Toast from "./Toast";
import ConfirmDialog from "./ConfirmDialog";
import {
  hasPermission,
  PERMISSIONS,
  ROLE_ICONS,
  ROLE_LABELS,
} from "../utils/permissions";
import { useState, useEffect } from "react";

export default function Layout({ children }) {
  const navigate = useNavigate();
  const initializeStore = useStore((state) => state.initializeStore);
  const addToast = useStore((state) => state.addToast);
  const setConfirmDialog = useStore((state) => state.setConfirmDialog);
  const darkMode = useStore((state) => state.darkMode);
  const toggleDarkMode = useStore((state) => state.toggleDarkMode);
  const logoutUser = useStore((state) => state.logoutUser);
  const userProfile = useStore((state) => state.userProfile);
  const currentTeamName = useStore((state) => state.currentTeamName);
  const currentTeamRole = useStore((state) => state.currentTeamRole);
  const clearCurrentTeam = useStore((state) => state.clearCurrentTeam);

  const handleExport = async () => {
    try {
      const data = await exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `injury-tracker-backup-${
        new Date().toISOString().split("T")[0]
      }.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      addToast("Dati esportati con successo!", "success");
    } catch (error) {
      console.error("Export failed:", error);
      addToast("Errore durante l'esportazione dei dati", "error");
    }
  };

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      try {
        const text = await file.text();
        const data = JSON.parse(text);
        const result = await importData(data);

        if (result.success) {
          await initializeStore();
          addToast("Dati importati con successo!", "success");
          navigate("/");
        } else {
          addToast("Errore durante l'importazione: " + result.error, "error");
        }
      } catch (error) {
        console.error("Import failed:", error);
        addToast("Errore durante l'importazione del file", "error");
      }
    };
    input.click();
  };

  const handleReset = () => {
    setConfirmDialog({
      title: "Reset Database",
      message:
        "Sei sicuro di voler cancellare TUTTI i dati? Questa azione è irreversibile.",
      type: "delete",
      confirmText: "Reset Completo",
      extraButton: {
        text: "Esporta Prima",
        onClick: () => {
          setConfirmDialog(null);
          handleExport();
        },
      },
      onConfirm: async () => {
        const result = await resetDatabase();
        if (result.success) {
          await initializeStore();
          addToast("Database resettato con successo", "success");
          navigate("/");
        } else {
          addToast("Errore durante il reset: " + result.error, "error");
        }
      },
    });
  };

  const handleChangeTeam = () => {
    if (window.confirm("Vuoi cambiare squadra?")) {
      clearCurrentTeam();
      navigate("/team-selection");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-md border-b border-gray-200 dark:border-gray-700 transition-colors duration-300">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link
              to="/"
              className="flex items-center gap-3 hover:opacity-80 transition-opacity"
            >
              <Activity className="w-8 h-8 text-primary-600 dark:text-primary-400" />
              <div>
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                  Player Injury Tracker
                </h1>
                {currentTeamName && (
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {currentTeamName}
                  </p>
                )}
              </div>
            </Link>

            {/* Right side: User info + Actions */}
            <div className="flex items-center gap-4">
              {/* User info e logout */}
              {userProfile && (
                <>
                  <div className="flex items-center gap-3 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                    <User className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {userProfile.displayName}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {ROLE_ICONS[currentTeamRole]}{" "}
                        {ROLE_LABELS[currentTeamRole]}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        if (window.confirm("Vuoi effettuare il logout?")) {
                          logoutUser();
                        }
                      }}
                      className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors group"
                      title="Logout"
                    >
                      <LogOut className="w-4 h-4 text-gray-500 dark:text-gray-400 group-hover:text-red-600" />
                    </button>
                  </div>

                  <div className="h-8 w-px bg-gray-300 dark:bg-gray-600"></div>
                </>
              )}

              {/* Action buttons */}
              <div className="flex items-center gap-2">
                {/* Home */}
                <Link
                  to="/"
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  title="Home"
                >
                  <Home className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                </Link>

                {/* Cambio Squadra */}
                <button
                  onClick={handleChangeTeam}
                  className="p-2 hover:bg-purple-50 dark:hover:bg-purple-900/30 rounded-lg transition-colors group"
                  title="Cambia Squadra"
                >
                  <RefreshCw className="w-5 h-5 text-gray-500 dark:text-gray-400 group-hover:text-purple-600" />
                </button>

                {/* Dashboard - Solo se ha permesso VIEW_STATISTICS */}
                {hasPermission(
                  currentTeamRole,
                  PERMISSIONS.VIEW_STATISTICS
                ) && (
                  <Link
                    to="/dashboard"
                    className="p-2 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors group"
                    title="Dashboard"
                  >
                    <BarChart3 className="w-6 h-6 text-gray-600 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400" />
                  </Link>
                )}

                {/* Gestione Utenti + Badge Pending - Solo Admin */}
                {currentTeamRole === "admin" && (
                  <>
                    <Link
                      to="/users"
                      className="p-2 hover:bg-purple-50 dark:hover:bg-purple-900/30 rounded-lg transition-colors group"
                      title="Gestione Utenti"
                    >
                      <Users className="w-6 h-6 text-gray-600 dark:text-gray-300 group-hover:text-purple-600 dark:group-hover:text-purple-400" />
                    </Link>

                    {/* Badge Utenti Pending */}
                    <PendingUsersBadge />
                  </>
                )}

                {/* Dark Mode Toggle */}
                <button
                  onClick={toggleDarkMode}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors group"
                  title={darkMode ? "Modalità Chiara" : "Modalità Scura"}
                >
                  {darkMode ? (
                    <Sun className="w-5 h-5 text-yellow-500" />
                  ) : (
                    <Moon className="w-5 h-5 text-gray-500 group-hover:text-primary-600" />
                  )}
                </button>

                {/* Export */}
                <button
                  onClick={handleExport}
                  className="p-2 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors group"
                  title="Esporta Dati"
                >
                  <Download className="w-5 h-5 text-gray-500 dark:text-gray-400 group-hover:text-blue-600" />
                </button>

                {/* Import */}
                <button
                  onClick={handleImport}
                  className="p-2 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-lg transition-colors group"
                  title="Importa Dati"
                >
                  <Upload className="w-5 h-5 text-gray-500 dark:text-gray-400 group-hover:text-green-600" />
                </button>

                {/* Reset */}
                <button
                  onClick={handleReset}
                  className="p-2 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors group"
                  title="Reset Database"
                >
                  <Trash2 className="w-5 h-5 text-gray-500 dark:text-gray-400 group-hover:text-red-600" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 container mx-auto px-4 py-8">{children}</main>

      {/* Toast Notifications */}
      <Toast />

      {/* Confirm Dialog */}
      <ConfirmDialog />
    </div>
  );
}

// ==========================================
// Componente Badge Utenti Pending
// ==========================================
function PendingUsersBadge() {
  const [pendingCount, setPendingCount] = useState(0);
  const currentTeamId = useStore((state) => state.currentTeamId);

  const loadCount = async () => {
    if (!currentTeamId) return;

    const { db } = await import("../db/database");
    const allMembers = await db.teamMembers
      .where("teamId")
      .equals(currentTeamId)
      .toArray();
    const pending = allMembers.filter((m) => m.status === "pending");
    setPendingCount(pending.length);
  };

  useEffect(() => {
    loadCount();

    // Ricarica ogni 30 secondi
    const interval = setInterval(loadCount, 30000);

    // Ascolta evento personalizzato
    const handlePendingUpdate = () => {
      console.log("🔄 Aggiorno badge pending...");
      loadCount();
    };

    window.addEventListener("pendingUsersUpdated", handlePendingUpdate);

    return () => {
      clearInterval(interval);
      window.removeEventListener("pendingUsersUpdated", handlePendingUpdate);
    };
  }, [currentTeamId]);

  if (pendingCount === 0) return null;

  return (
    <Link
      to="/pending-users"
      className="relative p-2 hover:bg-orange-50 dark:hover:bg-orange-900/30 rounded-lg transition-colors group"
      title={`${pendingCount} utenti in attesa`}
    >
      <Clock className="w-6 h-6 text-gray-600 dark:text-gray-300 group-hover:text-orange-600 dark:group-hover:text-orange-400" />
      <span className="absolute -top-1 -right-1 w-5 h-5 bg-orange-600 text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse">
        {pendingCount}
      </span>
    </Link>
  );
}
