import { useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useStore } from "./store/useStore";
import { authService } from "./services/authService";
import { teamService } from "./services/teamService";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import PlayerDetailPage from "./pages/PlayerDetailPage";
import InjuryDetailPage from "./pages/InjuryDetailPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import UsersPage from "./pages/UsersPage";
import DashboardPage from "./pages/DashboardPage";
import PendingPage from "./pages/PendingPage";
import PendingUsersPage from "./pages/PendingUsersPage";
import TeamSelectionPage from "./pages/TeamSelectionPage";
import CreateTeamPage from "./pages/CreateTeamPage";
import JoinTeamPage from "./pages/JoinTeamPage";

function App() {
  const [loading, setLoading] = useState(true);
  const initializeStore = useStore((state) => state.initializeStore);
  const initializeDarkMode = useStore((state) => state.initializeDarkMode);
  const setCurrentUser = useStore((state) => state.setCurrentUser);
  const loadUserProfile = useStore((state) => state.loadUserProfile);
  const loadCurrentTeam = useStore((state) => state.loadCurrentTeam);
  const isAuthenticated = useStore((state) => state.isAuthenticated);
  const userProfile = useStore((state) => state.userProfile);
  const currentTeamId = useStore((state) => state.currentTeamId);
  const currentTeamRole = useStore((state) => state.currentTeamRole);

  useEffect(() => {
    initializeDarkMode();
    initializeStore();

    const unsubscribe = authService.onAuthChange(async (user) => {
      if (user) {
        console.log("✅ Utente autenticato:", user.email);
        setCurrentUser(user);
        await loadUserProfile(user.uid);

        // Carica squadra corrente da localStorage
        loadCurrentTeam();

        await new Promise((resolve) => setTimeout(resolve, 100));
      } else {
        console.log("❌ Nessun utente autenticato");
        setCurrentUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [
    initializeDarkMode,
    initializeStore,
    setCurrentUser,
    loadUserProfile,
    loadCurrentTeam,
  ]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Caricamento...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* ✅ ROUTE PUBBLICHE */}
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/team-selection" replace />
            ) : (
              <LoginPage />
            )
          }
        />
        <Route
          path="/register"
          element={
            isAuthenticated ? (
              <Navigate to="/team-selection" replace />
            ) : (
              <RegisterPage />
            )
          }
        />

        {/* ✅ ROUTE TEAM SELECTION (utente autenticato senza squadra) */}
        <Route
          path="/team-selection"
          element={
            isAuthenticated ? (
              <TeamSelectionPage />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/create-team"
          element={
            isAuthenticated ? (
              <CreateTeamPage />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/join-team"
          element={
            isAuthenticated ? (
              <JoinTeamPage />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* ✅ ROUTE APP (utente autenticato CON squadra) */}
        <Route
          path="/*"
          element={
            isAuthenticated ? (
              // Se non ha squadra selezionata, vai a team-selection
              !currentTeamId ? (
                <Navigate to="/team-selection" replace />
              ) : // Se ha ruolo pending nella squadra, mostra PendingPage
              currentTeamRole === "pending" ? (
                <PendingPage />
              ) : (
                // Altrimenti mostra app normale
                <Layout>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route
                      path="/player/:playerId"
                      element={<PlayerDetailPage />}
                    />
                    <Route
                      path="/injury/:injuryId"
                      element={<InjuryDetailPage />}
                    />
                    <Route path="/users" element={<UsersPage />} />
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route
                      path="/pending-users"
                      element={<PendingUsersPage />}
                    />
                  </Routes>
                </Layout>
              )
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
