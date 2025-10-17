import { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useStore } from "./store/useStore";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import PlayerDetailPage from "./pages/PlayerDetailPage";
import InjuryDetailPage from "./pages/InjuryDetailPage";

function App() {
  const initializeStore = useStore((state) => state.initializeStore);
  const initializeDarkMode = useStore((state) => state.initializeDarkMode);

  useEffect(() => {
    initializeDarkMode();
    initializeStore();
  }, [initializeDarkMode, initializeStore]);

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/player/:playerId" element={<PlayerDetailPage />} />
          <Route path="/injury/:injuryId" element={<InjuryDetailPage />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
