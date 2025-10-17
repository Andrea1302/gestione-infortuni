import { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import { Calendar as CalendarIcon, Activity } from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'differenziato', label: 'Differenziato', color: 'orange' },
  { value: 'riposo', label: 'Riposo', color: 'red' },
  { value: 'allenamento', label: 'Allenamento', color: 'green' },
  { value: 'terapia', label: 'Terapia', color: 'blue' }
];

export default function PlayerCalendar({ playerId, injuries }) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [allDailyNotes, setAllDailyNotes] = useState([]);
  
  const loadDailyNotes = useStore(state => state.loadDailyNotes);

  useEffect(() => {
    const loadAllNotes = async () => {
      const allNotes = [];
      for (const injury of injuries) {
        const notes = await useStore.getState().dailyNotes;
        await loadDailyNotes(injury.id);
        const injuryNotes = useStore.getState().dailyNotes;
        allNotes.push(...injuryNotes.map(note => ({ ...note, injury })));
      }
      setAllDailyNotes(allNotes);
    };
    
    if (injuries && injuries.length > 0) {
      loadAllNotes();
    }
  }, [injuries, loadDailyNotes]);

  const getTileClassName = ({ date }) => {
    const dateStr = date.toISOString().split('T')[0];
    const notesForDate = allDailyNotes.filter(n => n.date === dateStr);
    
    // Check if date is within any injury range
    let isInRange = false;
    for (const injury of injuries) {
      const tileDate = new Date(date.setHours(0, 0, 0, 0));
      const startDate = new Date(new Date(injury.startDate).setHours(0, 0, 0, 0));
      const today = new Date(new Date().setHours(0, 0, 0, 0));
      const endDate = injury.endDate 
        ? new Date(new Date(injury.endDate).setHours(0, 0, 0, 0))
        : today;
      
      const maxDate = injury.isActive ? today : endDate;
      
      if (tileDate >= startDate && tileDate <= maxDate) {
        isInRange = true;
        break;
      }
    }
    
    // Priority: notes > injury range
    if (notesForDate.length > 0) {
      // Use the last note's status
      return `note-${notesForDate[notesForDate.length - 1].status}`;
    }
    
    if (isInRange) {
      return 'injury-range';
    }
    
    return '';
  };

  const getNotesForSelectedDate = () => {
    const dateStr = selectedDate.toISOString().split('T')[0];
    return allDailyNotes.filter(n => n.date === dateStr);
  };

  const getInjuriesForSelectedDate = () => {
    const dateStr = selectedDate.toISOString().split('T')[0];
    const tileDate = new Date(new Date(dateStr).setHours(0, 0, 0, 0));
    
    return injuries.filter(injury => {
      const startDate = new Date(new Date(injury.startDate).setHours(0, 0, 0, 0));
      const today = new Date(new Date().setHours(0, 0, 0, 0));
      const endDate = injury.endDate 
        ? new Date(new Date(injury.endDate).setHours(0, 0, 0, 0))
        : today;
      
      const maxDate = injury.isActive ? today : endDate;
      
      return tileDate >= startDate && tileDate <= maxDate;
    });
  };

  const notesForDate = getNotesForSelectedDate();
  const injuriesForDate = getInjuriesForSelectedDate();

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
        <CalendarIcon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
        Calendario Completo Giocatore
      </h3>
      
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Calendar */}
        <div>
          <Calendar
            onChange={setSelectedDate}
            value={selectedDate}
            tileClassName={getTileClassName}
            className="w-full"
          />
          
          {/* Legend */}
          <div className="mt-4 space-y-3">
            <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">Legenda:</div>
            <div className="grid grid-cols-2 gap-2">
              {STATUS_OPTIONS.map(option => (
                <div key={option.value} className="flex items-center gap-2">
                  <div className={`w-4 h-4 rounded bg-${option.color}-100 border-2 border-${option.color}-400`} />
                  <span className="text-sm text-gray-600 dark:text-gray-400">{option.label}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-gray-200 dark:border-gray-700">
              <div className="w-4 h-4 rounded bg-gray-100 border border-gray-300" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Periodo infortunio</span>
            </div>
          </div>
        </div>

        {/* Date Info */}
        <div>
          <motion.div
            key={selectedDate.toISOString()}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4"
          >
            <h4 className="font-semibold text-gray-800 dark:text-white mb-3">
              {selectedDate.toLocaleDateString('it-IT', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </h4>

            {/* Active injuries on this date */}
            {injuriesForDate.length > 0 && (
              <div className="mb-4">
                <h5 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  Infortuni attivi in questa data ({injuriesForDate.length})
                </h5>
                <div className="space-y-2">
                  {injuriesForDate.map(injury => (
                    <div key={injury.id} className={`p-2 rounded-lg text-sm ${
                      injury.isActive 
                        ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700' 
                        : 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700'
                    }`}>
                      <p className="font-medium text-gray-800 dark:text-white">{injury.type}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {new Date(injury.startDate).toLocaleDateString('it-IT')} 
                        {injury.endDate && ` - ${new Date(injury.endDate).toLocaleDateString('it-IT')}`}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Notes for this date */}
            {notesForDate.length > 0 ? (
              <div>
                <h5 className="text-sm font-semibold text-gray-700 mb-2">
                  Annotazioni ({notesForDate.length})
                </h5>
                <div className="space-y-3">
                  {notesForDate.map((note, index) => (
                    <div key={index} className="bg-white dark:bg-gray-600 rounded-lg p-3 border border-gray-200 dark:border-gray-500">
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-xs font-semibold px-2 py-1 rounded ${
                          note.status === 'differenziato' ? 'bg-orange-100 text-orange-700' :
                          note.status === 'riposo' ? 'bg-red-100 text-red-700' :
                          note.status === 'allenamento' ? 'bg-green-100 text-green-700' :
                          'bg-blue-100 text-blue-700'
                        }`}>
                          {STATUS_OPTIONS.find(s => s.value === note.status)?.label}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {note.injury.type}
                        </span>
                      </div>
                      {note.notes && (
                        <p className="text-sm text-gray-700 dark:text-gray-300">{note.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <p className="text-sm">Nessuna annotazione per questa data</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
