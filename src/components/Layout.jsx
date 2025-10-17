import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, Activity, Trash2, Download, Upload, Moon, Sun } from 'lucide-react';
import { exportData, importData, resetDatabase } from '../db/database';
import { useStore } from '../store/useStore';
import Toast from './Toast';
import ConfirmDialog from './ConfirmDialog';

export default function Layout({ children }) {
  const navigate = useNavigate();
  const initializeStore = useStore(state => state.initializeStore);
  const addToast = useStore(state => state.addToast);
  const setConfirmDialog = useStore(state => state.setConfirmDialog);
  const darkMode = useStore(state => state.darkMode);
  const toggleDarkMode = useStore(state => state.toggleDarkMode);
  const initializeDarkMode = useStore(state => state.initializeDarkMode);

  useEffect(() => {
    initializeDarkMode();
  }, [initializeDarkMode]);

  const handleExport = async () => {
    try {
      const data = await exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `injury-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      addToast('Dati esportati con successo!', 'success');
    } catch (error) {
      console.error('Export failed:', error);
      addToast('Errore durante l\'esportazione dei dati', 'error');
    }
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      try {
        const text = await file.text();
        const data = JSON.parse(text);
        const result = await importData(data);
        
        if (result.success) {
          await initializeStore();
          addToast('Dati importati con successo!', 'success');
          navigate('/');
        } else {
          addToast('Errore durante l\'importazione: ' + result.error, 'error');
        }
      } catch (error) {
        console.error('Import failed:', error);
        addToast('Errore durante l\'importazione del file', 'error');
      }
    };
    input.click();
  };

  const handleReset = () => {
    setConfirmDialog({
      title: 'Reset Database',
      message: 'Sei sicuro di voler cancellare TUTTI i dati? Questa azione è irreversibile.',
      type: 'delete',
      confirmText: 'Reset Completo',
      extraButton: {
        text: 'Esporta Prima',
        onClick: () => {
          setConfirmDialog(null);
          handleExport();
        }
      },
      onConfirm: async () => {
        const result = await resetDatabase();
        if (result.success) {
          await initializeStore();
          addToast('Database resettato con successo', 'success');
          navigate('/');
        } else {
          addToast('Errore durante il reset: ' + result.error, 'error');
        }
      }
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-md border-b border-gray-200 dark:border-gray-700 transition-colors duration-300">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <Activity className="w-8 h-8 text-primary-600 dark:text-primary-400" />
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                🩹 Player Injury Tracker
              </h1>
            </Link>
            
            <div className="flex items-center gap-2">
              <Link to="/" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors" title="Home">
                <Home className="w-6 h-6 text-gray-600 dark:text-gray-300" />
              </Link>
              <button
                onClick={toggleDarkMode}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors group"
                title={darkMode ? 'Modalità Chiara' : 'Modalità Scura'}
              >
                {darkMode ? (
                  <Sun className="w-5 h-5 text-yellow-500" />
                ) : (
                  <Moon className="w-5 h-5 text-gray-500 group-hover:text-primary-600" />
                )}
              </button>
              <button
                onClick={handleExport}
                className="p-2 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors group"
                title="Esporta Dati"
              >
                <Download className="w-5 h-5 text-gray-500 dark:text-gray-400 group-hover:text-blue-600" />
              </button>
              <button
                onClick={handleImport}
                className="p-2 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-lg transition-colors group"
                title="Importa Dati"
              >
                <Upload className="w-5 h-5 text-gray-500 dark:text-gray-400 group-hover:text-green-600" />
              </button>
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
      </header>

      {/* Main content */}
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-12 transition-colors duration-300">
        <div className="container mx-auto px-4 py-6 text-center text-gray-600 dark:text-gray-400 text-sm">
          <p>Player Injury Tracker - Gestione infortuni e recuperi</p>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-500">Dati salvati localmente nel browser tramite IndexedDB</p>
        </div>
      </footer>

      {/* Toast Notifications */}
      <Toast />
      
      {/* Confirm Dialog */}
      <ConfirmDialog />
    </div>
  );
}
