import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Calendar,
  AlertCircle,
  FileText,
  Users,
  Eye,
  Download,
} from "lucide-react";
import { useStore } from "../store/useStore";
import DocumentViewer from "./DocumentViewer";
import { INJURY_CATEGORIES } from "../db/database";

export default function InjuryDetailsModal({
  injury,
  player,
  isOpen,
  onClose,
}) {
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [viewerOpen, setViewerOpen] = useState(false);

  const documents = useStore((state) => state.documents);
  const loadDocuments = useStore((state) => state.loadDocuments);

  useEffect(() => {
    if (injury && isOpen) {
      loadDocuments(injury.id);
    }
  }, [injury, isOpen, loadDocuments]);

  if (!isOpen || !injury || !player) return null;

  const category = INJURY_CATEGORIES.find(
    (cat) => cat.value === (injury.category || "altro")
  );

  const handleViewDocument = (doc) => {
    setSelectedDocument(doc);
    setViewerOpen(true);
  };

  const handleDownloadDocument = (doc) => {
    const link = document.createElement("a");
    link.href = doc.data;
    link.download = doc.name;
    link.click();
  };

  const calcDuration = (start, end) =>
    Math.ceil((new Date(end) - new Date(start)) / (1000 * 60 * 60 * 24));

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/50 z-40 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
              <AlertCircle className="w-6 h-6 text-red-600" />
              Dettagli Infortunio
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Contenuto */}
          <div className="space-y-6">
            {/* Giocatore */}
            <div className="flex items-center gap-4 p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                {player.number || "?"}
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Giocatore
                </p>
                <p className="text-xl font-bold text-gray-800 dark:text-white">
                  {player.name}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {player.position}
                </p>
              </div>
            </div>

            {/* Tipo Infortunio */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <h3 className="text-lg font-bold text-gray-800 dark:text-white">
                  Tipo Infortunio
                </h3>
              </div>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                {injury.type}
              </p>
            </div>

            {/* Categoria */}
            {category && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">{category.icon}</span>
                  <h3 className="text-lg font-bold text-gray-800 dark:text-white">
                    Categoria
                  </h3>
                </div>
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                  <span className="text-xl">{category.icon}</span>
                  <span className="font-semibold text-gray-800 dark:text-white">
                    {category.label}
                  </span>
                </div>
              </div>
            )}

            {/* Date */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-5 h-5 text-primary-600" />
                  <h3 className="font-semibold text-gray-800 dark:text-white">
                    Data Inizio
                  </h3>
                </div>
                <p className="text-gray-700 dark:text-gray-300">
                  {new Date(injury.startDate).toLocaleDateString("it-IT", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>

              {injury.endDate && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="w-5 h-5 text-green-600" />
                    <h3 className="font-semibold text-gray-800 dark:text-white">
                      Data Fine
                    </h3>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300">
                    {new Date(injury.endDate).toLocaleDateString("it-IT", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              )}
            </div>

            {/* Durata */}
            {injury.startDate && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Users className="w-5 h-5 text-purple-600" />
                  <h3 className="font-semibold text-gray-800 dark:text-white">
                    Durata
                  </h3>
                </div>
                <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                  {injury.endDate
                    ? calcDuration(injury.startDate, injury.endDate)
                    : calcDuration(injury.startDate, new Date())}{" "}
                  giorni
                </p>
              </div>
            )}

            {/* Stato */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-5 h-5 text-gray-600" />
                <h3 className="font-semibold text-gray-800 dark:text-white">
                  Stato
                </h3>
              </div>
              <span
                className={`inline-block px-4 py-2 rounded-full text-sm font-semibold ${
                  injury.isActive
                    ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                    : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                }`}
              >
                {injury.isActive ? "🔴 Attivo" : "✅ Chiuso"}
              </span>
            </div>

            {/* Descrizione */}
            {injury.description && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <h3 className="font-semibold text-gray-800 dark:text-white">
                    Descrizione
                  </h3>
                </div>
                <p className="text-gray-700 dark:text-gray-300 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg whitespace-pre-wrap">
                  {injury.description}
                </p>
              </div>
            )}

            {/* Documenti e Referti */}
            {documents.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-5 h-5 text-gray-600" />
                  <h3 className="font-semibold text-gray-800 dark:text-white">
                    Documenti e Referti ({documents.length})
                  </h3>
                </div>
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
                          <p className="text-sm font-medium text-gray-800 dark:text-white truncate">
                            {doc.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(doc.uploadDate).toLocaleDateString(
                              "it-IT"
                            )}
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
          </div>

          {/* Footer */}
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={onClose}
              className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-semibold"
            >
              Chiudi
            </button>
          </div>
        </motion.div>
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
    </AnimatePresence>
  );
}
