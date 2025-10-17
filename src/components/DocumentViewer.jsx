import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, FileText, Image as ImageIcon } from 'lucide-react';

export default function DocumentViewer({ document, isOpen, onClose }) {
  if (!document) return null;

  const isImage = document.type.startsWith('image/');
  const isPDF = document.type.includes('pdf');

  const handleDownload = () => {
    const link = window.document.createElement('a');
    link.href = document.data;
    link.download = document.name;
    link.click();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 z-[300] backdrop-blur-sm"
          />

          {/* Viewer */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-[301] flex items-center justify-center p-4"
          >
            <div className="bg-white rounded-2xl shadow-2xl w-[95vw] max-w-7xl h-[95vh] overflow-hidden flex flex-col">
              {/* Header */}
              <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
                <div className="flex items-center gap-3">
                  {isImage ? (
                    <ImageIcon className="w-6 h-6 text-blue-600" />
                  ) : (
                    <FileText className="w-6 h-6 text-red-600" />
                  )}
                  <h3 className="font-semibold text-gray-800 truncate">{document.name}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleDownload}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Scarica
                  </motion.button>
                  <button
                    onClick={onClose}
                    className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    <X className="w-6 h-6 text-gray-600" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-auto p-4 bg-gray-100">
                {isImage ? (
                  <div className="flex items-center justify-center h-full">
                    <img
                      src={document.data}
                      alt={document.name}
                      className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
                    />
                  </div>
                ) : isPDF ? (
                  <div className="h-full">
                    <iframe
                      src={document.data}
                      className="w-full h-full rounded-lg shadow-lg"
                      title={document.name}
                    />
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center p-8">
                    <FileText className="w-24 h-24 text-gray-400 mb-4" />
                    <h4 className="text-xl font-semibold text-gray-700 mb-2">
                      Anteprima non disponibile
                    </h4>
                    <p className="text-gray-600 mb-6">
                      Questo tipo di file non può essere visualizzato direttamente nel browser.
                    </p>
                    <button
                      onClick={handleDownload}
                      className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-semibold"
                    >
                      <Download className="w-5 h-5" />
                      Scarica il documento
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
