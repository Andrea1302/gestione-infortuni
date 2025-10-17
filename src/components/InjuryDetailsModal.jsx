import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, FileText, Clock, Activity, Eye, Download } from 'lucide-react';
import { useStore } from '../store/useStore';
import DocumentViewer from './DocumentViewer';

export default function InjuryDetailsModal({ injury, player, isOpen, onClose }) {
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  
  const documents = useStore(state => state.documents);
  const loadDocuments = useStore(state => state.loadDocuments);

  useEffect(() => {
    if (injury && isOpen) {
      loadDocuments(injury.id);
    }
  }, [injury, isOpen, loadDocuments]);

  if (!injury || !player) return null;

  const handleViewDocument = (doc) => {
    setSelectedDocument(doc);
    setViewerOpen(true);
  };

  const handleDownloadDocument = (doc) => {
    const link = document.createElement('a');
    link.href = doc.data;
    link.download = doc.name;
    link.click();
  };

  const duration = injury.endDate 
    ? Math.ceil((new Date(injury.endDate) - new Date(injury.startDate)) / (1000 * 60 * 60 * 24))
    : Math.ceil((new Date() - new Date(injury.startDate)) / (1000 * 60 * 60 * 24));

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
            className="fixed inset-0 bg-black/60 z-[100] backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-0 z-[101] flex items-center justify-center p-4"
          >
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className={`p-6 border-b-4 ${injury.isActive ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : 'border-green-500 bg-green-50 dark:bg-green-900/20'}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Activity className={`w-6 h-6 ${injury.isActive ? 'text-red-600' : 'text-green-600'}`} />
                      <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                        injury.isActive 
                          ? 'bg-red-200 text-red-800' 
                          : 'bg-green-200 text-green-800'
                      }`}>
                        {injury.isActive ? 'ATTIVO' : 'RISOLTO'}
                      </span>
                    </div>
                    <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-1">{injury.type}</h2>
                    <p className="text-lg text-gray-700 dark:text-gray-300">
                      Giocatore: <span className="font-semibold">{player.name}</span>
                    </p>
                  </div>
                  <button
                    onClick={onClose}
                    className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <X className="w-6 h-6 text-gray-600" />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="p-6 space-y-6">
                {/* Timeline */}
                <div className="bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 rounded-xl p-6">
                  <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    Timeline
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Data Inizio</p>
                      <p className="text-xl font-bold text-gray-800 dark:text-white">
                        {new Date(injury.startDate).toLocaleDateString('it-IT', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                    {injury.endDate && (
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Data Fine</p>
                        <p className="text-xl font-bold text-gray-800 dark:text-white">
                          {new Date(injury.endDate).toLocaleDateString('it-IT', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-primary-200 dark:border-primary-700">
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                      <p className="text-lg">
                        <span className="font-bold text-primary-700 dark:text-primary-300">{duration} giorni</span>
                        <span className="text-gray-600 dark:text-gray-400 ml-2">
                          {injury.isActive ? 'dall\'inizio' : 'di durata totale'}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Description */}
                {injury.description && (
                  <div>
                    <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                      <FileText className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      Descrizione
                    </h3>
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{injury.description}</p>
                    </div>
                  </div>
                )}

                {/* Quick Info Cards */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 text-center border border-blue-200 dark:border-blue-700">
                    <p className="text-sm text-blue-600 dark:text-blue-400 mb-1">Tipo Lesione</p>
                    <p className="text-lg font-bold text-blue-800 dark:text-blue-300">{injury.type}</p>
                  </div>
                  <div className={`rounded-lg p-4 text-center border ${
                    injury.isActive 
                      ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-700' 
                      : 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-700'
                  }`}>
                    <p className={`text-sm mb-1 ${injury.isActive ? 'text-orange-600 dark:text-orange-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                      Stato
                    </p>
                    <p className={`text-lg font-bold ${injury.isActive ? 'text-orange-800 dark:text-orange-300' : 'text-emerald-800 dark:text-emerald-300'}`}>
                      {injury.isActive ? 'In Recupero' : 'Completato'}
                    </p>
                  </div>
                </div>

                {/* Action Note */}
                {/* Documents Section */}
                {documents.length > 0 && (
                  <div>
                    <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                      <FileText className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      Documenti e Referti ({documents.length})
                    </h3>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {documents.map((doc) => (
                        <motion.div
                          key={doc.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="flex items-center justify-between p-3 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <FileText className="w-5 h-5 text-primary-600 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-800 dark:text-white truncate">{doc.name}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {new Date(doc.uploadDate).toLocaleDateString('it-IT')}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleViewDocument(doc)}
                              className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                              title="Visualizza"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDownloadDocument(doc)}
                              className="p-2 text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded-lg transition-colors"
                              title="Scarica"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="bg-primary-50 dark:bg-primary-900/20 border-l-4 border-primary-500 dark:border-primary-600 p-4 rounded">
                  <p className="text-sm text-primary-800 dark:text-primary-300">
                    <strong>💡 Suggerimento:</strong> Usa il calendario nella pagina dettaglio per tracciare il recupero giornaliero
                    e caricare documenti medici.
                  </p>
                </div>
              </div>

              {/* Footer */}
              <div className="p-6 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                <button
                  onClick={onClose}
                  className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-semibold"
                >
                  Chiudi
                </button>
              </div>
            </div>
          </motion.div>

          {/* Document Viewer */}
          <DocumentViewer
            document={selectedDocument}
            isOpen={viewerOpen}
            onClose={() => {
              setViewerOpen(false);
              setSelectedDocument(null);
            }}
          />
        </>
      )}
    </AnimatePresence>
  );
}
