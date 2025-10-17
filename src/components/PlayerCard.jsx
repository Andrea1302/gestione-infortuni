import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, AlertCircle, CheckCircle, Trash2 } from 'lucide-react';
import { useStore } from '../store/useStore';

export default function PlayerCard({ player, injuries }) {
  const deletePlayer = useStore(state => state.deletePlayer);
  const addToast = useStore(state => state.addToast);
  const setConfirmDialog = useStore(state => state.setConfirmDialog);
  
  const activeInjuries = injuries.filter(inj => inj.isActive);
  const hasActiveInjuries = activeInjuries.length > 0;

  const handleDelete = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    setConfirmDialog({
      title: 'Elimina Giocatore',
      message: `Sei sicuro di voler eliminare ${player.name}? Tutti gli infortuni associati verranno eliminati definitivamente.`,
      type: 'delete',
      confirmText: 'Elimina',
      onConfirm: async () => {
        await deletePlayer(player.id);
        addToast(`Giocatore ${player.name} eliminato`, 'success');
      }
    });
  };

  return (
    <Link to={`/player/${player.id}`}>
      <motion.div
        whileHover={{ scale: 1.02, y: -4 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 p-6 border-2 border-transparent hover:border-primary-400 dark:hover:border-primary-600"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-xl ring-4 ring-primary-100">
              {player.number || <User className="w-8 h-8" />}
            </div>
            
            <div>
              <h3 className="text-xl font-bold text-gray-800 dark:text-white">{player.name}</h3>
              <p className="text-gray-600 dark:text-gray-400">{player.position || 'N/A'}</p>
              
              <div className="flex items-center gap-2 mt-2">
                {hasActiveInjuries ? (
                  <>
                    <AlertCircle className="w-4 h-4 text-red-500" />
                    <span className="text-xs font-semibold text-red-600 dark:text-red-400">
                      {activeInjuries.length} infortunio/i attivo/i
                    </span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-xs font-semibold text-green-600 dark:text-green-400">
                      Disponibile
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={handleDelete}
            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            title="Elimina giocatore"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>

        {hasActiveInjuries && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-700 font-semibold mb-2">Infortuni attivi:</p>
            {activeInjuries.map(injury => (
              <div key={injury.id} className="text-sm text-gray-600 bg-red-50 px-3 py-2 rounded-lg mb-1">
                • {injury.type} (dal {new Date(injury.startDate).toLocaleDateString('it-IT')})
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </Link>
  );
}
