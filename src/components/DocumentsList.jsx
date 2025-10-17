import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  Download,
  Trash2,
  Image,
  FileCheck,
  Upload,
  Plus,
  Eye,
} from "lucide-react";
import { useStore } from "../store/useStore";
import DocumentViewer from "./DocumentViewer";

export default function DocumentsList({ injuryId, injury }) {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [viewerOpen, setViewerOpen] = useState(false);

  const documents = useStore((state) => state.documents);
  const loadDocuments = useStore((state) => state.loadDocuments);
  const deleteDocument = useStore((state) => state.deleteDocument);
  const addDocument = useStore((state) => state.addDocument);
  const addToast = useStore((state) => state.addToast);
  const setConfirmDialog = useStore((state) => state.setConfirmDialog);

  useEffect(() => {
    if (injuryId) {
      loadDocuments(injuryId);
    }
  }, [injuryId, loadDocuments]);

  const handleDownload = (document) => {
    try {
      const link = document.createElement("a");
      link.href = document.data;
      link.download = document.name;
      link.click();
      addToast(`Download di "${document.name}" avviato`, "success");
    } catch (error) {
      addToast("Errore durante il download del documento", "error");
    }
  };

  const handleDelete = async (documentId, documentName) => {
    setConfirmDialog({
      title: "Elimina Documento",
      message: `Sei sicuro di voler eliminare "${documentName}"? Questa azione non può essere annullata.`,
      type: "delete",
      confirmText: "Elimina",
      onConfirm: async () => {
        await deleteDocument(documentId, injuryId);
        addToast(`Documento "${documentName}" eliminato`, "info");
      },
    });
  };

  const getFileIcon = (type) => {
    if (type.startsWith("image/")) {
      return <Image className="w-6 h-6 text-blue-500" />;
    } else if (type.includes("pdf")) {
      return <FileText className="w-6 h-6 text-red-500" />;
    } else {
      return <FileCheck className="w-6 h-6 text-green-500" />;
    }
  };

  const formatFileSize = (size) => {
    // Size is approximate based on base64 length
    const bytes = (size * 3) / 4;
    if (bytes < 1024) return bytes.toFixed(0) + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const handleViewDocument = (doc) => {
    setSelectedDocument(doc);
    setViewerOpen(true);
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles(files);
  };

  const removeSelectedFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      addToast("Seleziona almeno un file", "warning");
      return;
    }

    setIsUploading(true);
    try {
      for (const file of selectedFiles) {
        const reader = new FileReader();
        await new Promise((resolve, reject) => {
          reader.onload = async (e) => {
            try {
              await addDocument({
                injuryId: injuryId,
                name: file.name,
                type: file.type,
                size: e.target.result.length,
                data: e.target.result,
                uploadDate: new Date().toISOString(),
              });
              resolve();
            } catch (error) {
              reject(error);
            }
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      }
      addToast(
        `${selectedFiles.length} documento/i caricato/i con successo`,
        "success"
      );
      setSelectedFiles([]);
      // Reset file input
      const fileInput = document.getElementById("file-upload-detail");
      if (fileInput) fileInput.value = "";
    } catch (error) {
      console.error("Upload error:", error);
      addToast("Errore durante il caricamento", "error");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <>
      <div className="space-y-6">
        {/* Upload Section */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
            <Upload className="w-4 h-4" />
            Carica Nuovi Documenti
          </h4>
          <div className="space-y-3">
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 hover:border-primary-400 dark:hover:border-primary-500 transition-colors">
              <input
                type="file"
                id="file-upload-detail"
                multiple
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                onChange={handleFileSelect}
                className="hidden"
              />
              <label
                htmlFor="file-upload-detail"
                className="cursor-pointer flex flex-col items-center justify-center gap-2"
              >
                <Upload className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Clicca per selezionare file
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-500">
                  PDF, immagini, documenti Word
                </span>
              </label>
            </div>

            {selectedFiles.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  File selezionati ({selectedFiles.length}):
                </p>
                {selectedFiles.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-white dark:bg-gray-600 p-2 rounded-lg"
                  >
                    <span className="text-sm text-gray-700 dark:text-gray-300 truncate flex-1">
                      {file.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeSelectedFile(index)}
                      className="ml-2 text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleUpload}
                  disabled={isUploading}
                  className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  {isUploading ? "Caricamento..." : "Carica Documenti"}
                </motion.button>
              </div>
            )}
          </div>
        </div>

        {/* Documents List */}
        {documents.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg p-8 text-center border-2 border-dashed border-gray-200 dark:border-gray-700">
            <FileText className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-3" />
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Nessun documento caricato
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
              Usa il form sopra per caricare referti e documenti
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {documents.map((doc, index) => (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center justify-between p-4 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0">{getFileIcon(doc.type)}</div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 dark:text-white">
                      {doc.name}
                    </p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(doc.uploadDate).toLocaleDateString("it-IT")}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {formatFileSize(doc.size)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDownload(doc)}
                      className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                      title="Scarica"
                    >
                      <Download className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDelete(doc.id, doc.name)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Elimina"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Preview for images */}
                {doc.type.startsWith("image/") && (
                  <div className="mt-3 pt-3 border-t border-gray-200 relative group rounded-lg overflow-hidden">
                    {/* Immagine */}
                    <img
                      src={doc.data}
                      alt={doc.name}
                      className="max-w-full h-auto rounded-lg max-h-64 object-contain mx-auto transition-transform duration-300 group-hover:scale-105"
                    />

                    {/* Overlay con icona occhio */}
                    <div
                      onClick={() => handleViewDocument(doc)}
                      className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity duration-300"
                    >
                      <Eye className="w-10 h-10 text-white drop-shadow-lg" />
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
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
  );
}
