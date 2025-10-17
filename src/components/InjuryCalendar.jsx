import { useState, useEffect } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { motion } from "framer-motion";
import { useStore } from "../store/useStore";
import {
  Users,
  Trophy,
  Activity,
  Heart,
  Zap,
  PlayCircle,
  AlertCircle,
} from "lucide-react";

const STATUS_OPTIONS = [
  {
    value: "differenziato",
    label: "Differenziato",
    color: "orange",
    icon: Activity,
    description: "Allenamento differenziato dal gruppo (si è allenato)",
  },
  {
    value: "riposo",
    label: "Riposo",
    color: "red",
    icon: Heart,
    description: "Riposo completo - Allenamento saltato ❌",
  },
  {
    value: "allenamento_parziale",
    label: "Allenamento Parziale",
    color: "yellow",
    icon: Zap,
    description: "Allenamento parziale con il gruppo (si è allenato)",
  },
  {
    value: "allenamento_completo",
    label: "Allenamento Completo",
    color: "green",
    icon: Users,
    description: "Allenamento completo con il gruppo ✅",
  },
  {
    value: "terapia",
    label: "Solo Terapia",
    color: "blue",
    icon: Heart,
    description: "Solo terapie - Allenamento saltato ❌",
  },
  {
    value: "partita",
    label: "Ha Giocato Partita",
    color: "purple",
    icon: Trophy,
    description: "Ha partecipato alla partita ✅",
  },
  {
    value: "partita_saltata",
    label: "Partita Saltata",
    color: "pink",
    icon: PlayCircle,
    description: "Partita saltata per infortunio ❌",
  },
];

export default function InjuryCalendar({ injuryId, injury }) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [noteText, setNoteText] = useState("");
  const [matchDetails, setMatchDetails] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("differenziato");
  const [isSaving, setIsSaving] = useState(false);

  const dailyNotes = useStore((state) => state.dailyNotes);
  const loadDailyNotes = useStore((state) => state.loadDailyNotes);
  const addOrUpdateDailyNote = useStore((state) => state.addOrUpdateDailyNote);
  const addToast = useStore((state) => state.addToast);

  useEffect(() => {
    if (injuryId) {
      loadDailyNotes(injuryId);
    }
  }, [injuryId, loadDailyNotes]);

  useEffect(() => {
    const dateStr = selectedDate.toISOString().split("T")[0];
    const note = dailyNotes.find((n) => n.date === dateStr);

    if (note) {
      setSelectedStatus(note.status);
      setNoteText(note.notes || "");
      setMatchDetails(note.matchDetails || "");
    } else {
      setSelectedStatus("differenziato");
      setNoteText("");
      setMatchDetails("");
    }
  }, [selectedDate, dailyNotes]);

  const isDateValid = () => {
    if (!injury) return false;

    const dateToCheck = new Date(selectedDate.setHours(0, 0, 0, 0));
    const startDate = new Date(new Date(injury.startDate).setHours(0, 0, 0, 0));

    if (dateToCheck < startDate) return false;

    if (!injury.isActive && injury.endDate) {
      const endDate = new Date(new Date(injury.endDate).setHours(0, 0, 0, 0));
      return dateToCheck <= endDate;
    }

    const today = new Date(new Date().setHours(0, 0, 0, 0));
    return dateToCheck <= today;
  };

  const handleSaveNote = async () => {
    if (!isDateValid()) {
      addToast("Non puoi aggiungere annotazioni per questa data", "warning");
      return;
    }

    if (
      ["partita", "partita_saltata"].includes(selectedStatus) &&
      !matchDetails.trim()
    ) {
      addToast("Inserisci i dettagli della partita", "warning");
      return;
    }

    setIsSaving(true);
    try {
      const dateStr = selectedDate.toISOString().split("T")[0];
      await addOrUpdateDailyNote(
        injuryId,
        dateStr,
        selectedStatus,
        noteText,
        matchDetails
      );
      addToast("Annotazione salvata con successo!", "success");
    } catch (error) {
      console.error("Error saving note:", error);
      addToast("Errore durante il salvataggio", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const getTileClassName = ({ date }) => {
    const dateStr = date.toISOString().split("T")[0];
    const note = dailyNotes.find((n) => n.date === dateStr);

    if (injury) {
      const tileDate = new Date(date.setHours(0, 0, 0, 0));
      const startDate = new Date(
        new Date(injury.startDate).setHours(0, 0, 0, 0)
      );
      const today = new Date(new Date().setHours(0, 0, 0, 0));
      const endDate = injury.endDate
        ? new Date(new Date(injury.endDate).setHours(0, 0, 0, 0))
        : today;

      const maxDate = injury.isActive ? today : endDate;

      if (tileDate >= startDate && tileDate <= maxDate) {
        if (note) {
          return `note-${note.status}`;
        }
        return "injury-range";
      }
    }

    if (note) {
      return `note-${note.status}`;
    }
    return "";
  };

  const currentOption = STATUS_OPTIONS.find(
    (opt) => opt.value === selectedStatus
  );
  const Icon = currentOption?.icon || Activity;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
        Calendario Recupero
      </h3>

      <div className="grid lg:grid-cols-2 gap-6">
        <div>
          <Calendar
            onChange={setSelectedDate}
            value={selectedDate}
            tileClassName={getTileClassName}
            className="w-full"
          />

          <div className="mt-4 space-y-3">
            <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">
              Legenda:
            </div>
            <div className="grid grid-cols-2 gap-2">
              {STATUS_OPTIONS.map((option) => {
                const OptionIcon = option.icon;
                return (
                  <div key={option.value} className="flex items-center gap-2">
                    <div
                      className={`w-4 h-4 rounded bg-${option.color}-100 border-2 border-${option.color}-400 flex items-center justify-center`}
                    >
                      <OptionIcon
                        className={`w-2.5 h-2.5 text-${option.color}-600`}
                      />
                    </div>
                    <span className="text-xs text-gray-600 dark:text-gray-400">
                      {option.label}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-gray-200 dark:border-gray-700">
              <div className="w-4 h-4 rounded bg-gray-100 border border-gray-300" />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Periodo infortunio
              </span>
            </div>
          </div>
        </div>

        <div>
          <motion.div
            key={selectedDate.toISOString()}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4"
          >
            <h4 className="font-semibold text-gray-800 dark:text-white mb-3">
              {selectedDate.toLocaleDateString("it-IT", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </h4>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Stato Giornata
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-600 text-gray-900 dark:text-white"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>

                <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                  <div className="flex items-start gap-2">
                    <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-blue-800 dark:text-blue-300">
                      {currentOption?.description}
                    </p>
                  </div>
                </div>
              </div>

              {["partita", "partita_saltata"].includes(selectedStatus) && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    <Trophy className="w-4 h-4 inline mr-1" />
                    Dettagli Partita *
                  </label>
                  <input
                    type="text"
                    value={matchDetails}
                    onChange={(e) => setMatchDetails(e.target.value)}
                    placeholder="es: vs Juventus - Serie A"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-600 text-gray-900 dark:text-white"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Note Aggiuntive
                </label>
                <textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-600 text-gray-900 dark:text-white"
                  rows="4"
                  placeholder="Aggiungi dettagli sulla giornata..."
                />
              </div>

              {/* BOX SEPARATI PER ALLENAMENTO E PARTITA */}
              {["riposo", "terapia"].includes(selectedStatus) && (
                <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-700">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-orange-800 dark:text-orange-300">
                      <strong>Automatico:</strong> Questo stato verrà
                      conteggiato come <strong>allenamento saltato</strong>{" "}
                      nelle statistiche.
                    </p>
                  </div>
                </div>
              )}

              {selectedStatus === "partita_saltata" && (
                <div className="p-3 bg-pink-50 dark:bg-pink-900/20 rounded-lg border border-pink-200 dark:border-pink-700">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-pink-600 dark:text-pink-400 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-pink-800 dark:text-pink-300">
                      <strong>Automatico:</strong> Questo stato verrà
                      conteggiato come <strong>partita saltata</strong> nelle
                      statistiche (ma non come allenamento saltato).
                    </p>
                  </div>
                </div>
              )}

              {!isDateValid() && (
                <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-lg">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200">
                    ⚠️ Non puoi aggiungere annotazioni per questa data.
                    {injury && (
                      <span className="block mt-1">
                        Periodo valido: dal{" "}
                        {new Date(injury.startDate).toLocaleDateString("it-IT")}
                        {injury.endDate
                          ? ` al ${new Date(injury.endDate).toLocaleDateString(
                              "it-IT"
                            )}`
                          : ` a oggi`}
                      </span>
                    )}
                  </p>
                </div>
              )}

              <motion.button
                whileHover={{ scale: isDateValid() ? 1.02 : 1 }}
                whileTap={{ scale: isDateValid() ? 0.98 : 1 }}
                onClick={handleSaveNote}
                disabled={isSaving || !isDateValid()}
                className="w-full px-4 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:from-primary-700 hover:to-primary-800 transition-all font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? "Salvataggio..." : "Salva Annotazione"}
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
