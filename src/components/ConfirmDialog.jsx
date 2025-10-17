import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle, AlertTriangle, Trash2 } from 'lucide-react';
import { useStore } from '../store/useStore';

const ICON_TYPES = {
  danger: { Icon: AlertTriangle, color: 'text-red-500', bgColor: 'bg-red-50', borderColor: 'border-red-200' },
  warning: { Icon: AlertCircle, color: 'text-orange-500', bgColor: 'bg-orange-50', borderColor: 'border-orange-200' },
  info: { Icon: CheckCircle, color: 'text-blue-500', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' },
  delete: { Icon: Trash2, color: 'text-red-600', bgColor: 'bg-red-50', borderColor: 'border-red-300' }
};

export default function ConfirmDialog() {
  const confirmDialog = useStore(state => state.confirmDialog);
  const setConfirmDialog = useStore(state => state.setConfirmDialog);

  if (!confirmDialog) return null;

  const { title, message, type = 'warning', onConfirm, confirmText = 'Conferma', cancelText = 'Annulla', extraButton } = confirmDialog;
  const { Icon, color, bgColor, borderColor } = ICON_TYPES[type] || ICON_TYPES.warning;

  const handleConfirm = () => {
    if (onConfirm) onConfirm();
    setConfirmDialog(null);
  };

  const handleCancel = () => {
    setConfirmDialog(null);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleCancel}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Dialog */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
        >
          {/* Header with Icon */}
          <div className={`${bgColor} ${borderColor} border-b-4 p-6`}>
            <div className="flex items-center gap-4">
              <div className={`p-3 ${bgColor} rounded-full border-2 ${borderColor}`}>
                <Icon className={`w-8 h-8 ${color}`} />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{title}</h2>
            </div>
          </div>

          {/* Body */}
          <div className="p-6">
            <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed">{message}</p>
          </div>

          {/* Footer */}
          <div className="p-6 bg-gray-50 dark:bg-gray-900 flex gap-3 justify-between border-t border-gray-200 dark:border-gray-700">
            <div>
              {extraButton && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={extraButton.onClick}
                  className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                >
                  {extraButton.text}
                </motion.button>
              )}
            </div>
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleCancel}
                className="px-6 py-2.5 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors font-semibold"
              >
                {cancelText}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleConfirm}
                className={`px-6 py-2.5 rounded-lg transition-colors font-semibold text-white ${
                  type === 'danger' || type === 'delete' 
                    ? 'bg-red-600 hover:bg-red-700' 
                    : type === 'warning'
                    ? 'bg-orange-600 hover:bg-orange-700'
                    : 'bg-primary-600 hover:bg-primary-700'
                }`}
              >
                {confirmText}
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
