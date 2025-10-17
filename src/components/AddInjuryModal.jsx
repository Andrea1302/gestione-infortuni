import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, AlertTriangle, Upload } from "lucide-react";
import { useStore } from "../store/useStore";
import { Injury, Document, INJURY_CATEGORIES } from "../db/database";
import { hasPermission, PERMISSIONS } from "../utils/permissions";

export default function AddInjuryModal({ isOpen, onClose, playerId }) {
  const addInjury = useStore((state) => state.addInjury);
  const addToast = useStore((state) => state.addToast);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const userProfile = useStore((state) => state.userProfile);

  // Controlla permesso
  if (!hasPermission(userProfile?.role, PERMISSIONS.CREATE_INJURY)) {
    return null; // Non mostrare il modal se non ha permesso
  }
  const [formData, setFormData] = useState({
    type: "",
    category: "muscolare", // Default
    startDate: new Date().toISOString().split("T")[0],
    endDate: "",
    description: "",
    isClosed: false,
  });
  const [selectedFiles, setSelectedFiles] = useState([]);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles((prev) => [...prev, ...files]);
  };

  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.type.trim()) {
      addToast("Il tipo di infortunio è obbligatorio", "warning");
      return;
    }

    setIsSubmitting(true);

    try {
      const injury = new Injury(
        playerId,
        formData.type.trim(),
        formData.category,
        formData.startDate,
        formData.description.trim()
      );

      if (formData.isClosed && formData.endDate) {
        injury.endDate = formData.endDate;
        injury.isActive = false;
      }

      const injuryId = await addInjury(injury);

      addToast(
        `Infortunio "${injury.type}" registrato con successo!`,
        "success"
      );

      if (selectedFiles.length > 0) {
        const addDocument = useStore.getState().addDocument;
        for (const file of selectedFiles) {
          const reader = new FileReader();
          reader.onload = async (e) => {
            const document = new Document(
              injuryId,
              file.name,
              file.type,
              e.target.result
            );
            await addDocument(document);
          };
          reader.readAsDataURL(file);
        }
      }

      setFormData({
        type: "",
        category: "muscolare",
        startDate: new Date().toISOString().split("T")[0],
        endDate: "",
        description: "",
        isClosed: false,
      });
      setSelectedFiles([]);

      onClose();
    } catch (error) {
      console.error("Error adding injury:", error);
      addToast("Errore durante il salvataggio", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedCategory = INJURY_CATEGORIES.find(
    (cat) => cat.value === formData.category
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-40"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6 my-8 max-h-[calc(100vh-4rem)] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                  <AlertTriangle className="w-6 h-6 text-red-600" />
                  Nuovo Infortunio
                </h2>
                <button
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Tipo Infortunio *
                  </label>
                  <input
                    type="text"
                    value={formData.type}
                    onChange={(e) =>
                      setFormData({ ...formData, type: e.target.value })
                    }
                    disabled={isSubmitting}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:opacity-50"
                    placeholder="Es: Distorsione caviglia, Stiramento quadricipite"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                    Categoria Infortunio *
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {INJURY_CATEGORIES.map((category) => (
                      <button
                        key={category.value}
                        type="button"
                        onClick={() =>
                          setFormData({ ...formData, category: category.value })
                        }
                        disabled={isSubmitting}
                        className={`p-3 rounded-lg border-2 transition-all text-left ${
                          formData.category === category.value
                            ? "border-primary-500 bg-primary-50 dark:bg-primary-900/30"
                            : "border-gray-300 dark:border-gray-600 hover:border-primary-300"
                        } disabled:opacity-50`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{category.icon}</span>
                          <span
                            className={`text-sm font-medium ${
                              formData.category === category.value
                                ? "text-primary-700 dark:text-primary-300"
                                : "text-gray-700 dark:text-gray-300"
                            }`}
                          >
                            {category.label}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Data Inizio *
                  </label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) =>
                      setFormData({ ...formData, startDate: e.target.value })
                    }
                    disabled={isSubmitting}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:opacity-50"
                    required
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isClosed}
                      onChange={(e) =>
                        setFormData({ ...formData, isClosed: e.target.checked })
                      }
                      disabled={isSubmitting}
                      className="w-4 h-4 text-red-600 rounded focus:ring-red-500 disabled:opacity-50"
                    />
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Infortunio già risolto (storico)
                    </span>
                  </label>
                </div>

                {formData.isClosed && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Data Fine *
                    </label>
                    <input
                      type="date"
                      value={formData.endDate}
                      onChange={(e) =>
                        setFormData({ ...formData, endDate: e.target.value })
                      }
                      min={formData.startDate}
                      disabled={isSubmitting}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:opacity-50"
                      required={formData.isClosed}
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Descrizione
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    disabled={isSubmitting}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:opacity-50"
                    placeholder="Dettagli aggiuntivi sull'infortunio..."
                    rows="3"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Documenti / Referti
                  </label>
                  <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 hover:border-red-400 transition-colors">
                    <input
                      type="file"
                      id="file-upload"
                      multiple
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                      onChange={handleFileChange}
                      disabled={isSubmitting}
                      className="hidden"
                    />
                    <label
                      htmlFor="file-upload"
                      className={`flex flex-col items-center ${
                        isSubmitting
                          ? "cursor-not-allowed opacity-50"
                          : "cursor-pointer"
                      }`}
                    >
                      <Upload className="w-8 h-8 text-gray-400 mb-2" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Clicca per caricare documenti
                      </span>
                      <span className="text-xs text-gray-500 mt-1 dark:text-gray-400">
                        PDF, immagini, documenti Word
                      </span>
                    </label>
                  </div>

                  {selectedFiles.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {selectedFiles.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between bg-gray-50 dark:bg-gray-700 p-2 rounded-lg"
                        >
                          <span className="text-sm text-gray-700 dark:text-gray-300 truncate flex-1">
                            {file.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFile(index)}
                            disabled={isSubmitting}
                            className="ml-2 text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-500 disabled:opacity-50"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={isSubmitting}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 dark:text-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                  >
                    Annulla
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? "Salvataggio..." : "Aggiungi"}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
