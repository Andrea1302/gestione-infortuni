import { useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useStore } from "./store/useStore";
import { authService } from "./services/authService";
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

function App() {
  const [loading, setLoading] = useState(true);
  const initializeStore = useStore((state) => state.initializeStore);
  const initializeDarkMode = useStore((state) => state.initializeDarkMode);
  const setCurrentUser = useStore((state) => state.setCurrentUser);
  const loadUserProfile = useStore((state) => state.loadUserProfile);
  const isAuthenticated = useStore((state) => state.isAuthenticated);
  const userProfile = useStore((state) => state.userProfile);

  useEffect(() => {
    initializeDarkMode();
    initializeStore();

    const unsubscribe = authService.onAuthChange(async (user) => {
      if (user) {
        console.log("✅ Utente autenticato:", user.email);
        setCurrentUser(user);

        // IMPORTANTE: Aspetta che il profilo sia caricato prima di mostrare UI
        await loadUserProfile(user.uid);

        // Piccolo delay per assicurarsi che lo stato sia aggiornato
        await new Promise((resolve) => setTimeout(resolve, 100));
      } else {
        console.log("❌ Nessun utente autenticato");
        setCurrentUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [initializeDarkMode, initializeStore, setCurrentUser, loadUserProfile]);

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
        {/* ✅ ROUTE PUBBLICHE (FUORI DAL LAYOUT) */}
        <Route
          path="/login"
          element={
            isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />
          }
        />
        <Route
          path="/register"
          element={
            isAuthenticated ? <Navigate to="/" replace /> : <RegisterPage />
          }
        />

        {/* ✅ ROUTE PROTETTE */}
        <Route
          path="/*"
          element={
            isAuthenticated ? (
              // Se utente è pending, mostra schermata attesa
              userProfile?.role === "pending" ? (
                <PendingPage />
              ) : (
                // Altrimenti mostra app normale con Layout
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
              // Se non autenticato, redirect a login
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
