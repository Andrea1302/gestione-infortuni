import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Users, Shield, Trash2 } from "lucide-react";
import { useStore } from "../store/useStore";
import { db } from "../db/database";
import {
  ROLES,
  ROLE_LABELS,
  ROLE_ICONS,
  hasPermission,
  PERMISSIONS,
  ROLE_DESCRIPTIONS, // AGGIUNTO
} from "../utils/permissions";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const userProfile = useStore((state) => state.userProfile);
  const addToast = useStore((state) => state.addToast);
  const setConfirmDialog = useStore((state) => state.setConfirmDialog);

  // Verifica permesso
  if (!hasPermission(userProfile?.role, PERMISSIONS.MANAGE_USERS)) {
    return (
      <div className="text-center py-12">
        <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
          Accesso Negato
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Non hai i permessi per accedere a questa sezione.
        </p>
      </div>
    );
  }

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const allUsers = await db.users.toArray();
      setUsers(allUsers);
    } catch (error) {
      console.error("Errore caricamento utenti:", error);
      addToast("Errore caricamento utenti", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleChangeRole = async (userId, newRole) => {
    setConfirmDialog({
      title: "Cambia Ruolo",
      message: `Vuoi cambiare il ruolo di questo utente a ${ROLE_LABELS[newRole]}?`,
      type: "info",
      confirmText: "Cambia",
      onConfirm: async () => {
        try {
          await db.users.update(userId, {
            role: newRole,
            updatedAt: new Date().toISOString(),
          });
          addToast("Ruolo aggiornato con successo!", "success");
          loadUsers();
        } catch (error) {
          console.error("Errore aggiornamento ruolo:", error);
          addToast("Errore aggiornamento ruolo", "error");
        }
      },
    });
  };

  const handleDeleteUser = async (userId, userName) => {
    setConfirmDialog({
      title: "Elimina Utente",
      message: `Sei sicuro di voler eliminare ${userName}? Questa azione è irreversibile.`,
      type: "delete",
      confirmText: "Elimina",
      onConfirm: async () => {
        try {
          await db.users.delete(userId);
          addToast("Utente eliminato", "info");
          loadUsers();
        } catch (error) {
          console.error("Errore eliminazione utente:", error);
          addToast("Errore eliminazione utente", "error");
        }
      },
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
          <Users className="w-8 h-8 text-primary-600 dark:text-primary-400" />
          Gestione Utenti
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Gestisci ruoli e permessi degli utenti
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">
                Utente
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">
                Ruolo
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">
                Azioni
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {users.map((user) => (
              <motion.tr
                key={user.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center text-primary-600 dark:text-primary-400 font-bold">
                      {user.displayName?.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-medium text-gray-800 dark:text-white">
                      {user.displayName}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                  {user.email}
                </td>
                <td className="px-6 py-4">
                  <div>
                    <select
                      value={user.role}
                      onChange={(e) =>
                        handleChangeRole(user.id, e.target.value)
                      }
                      className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm font-medium"
                    >
                      {Object.values(ROLES).map((role) => (
                        <option key={role} value={role}>
                          {ROLE_ICONS[role]} {ROLE_LABELS[role]}
                        </option>
                      ))}
                    </select>
                    {/* Descrizione ruolo */}
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 max-w-xs">
                      {ROLE_DESCRIPTIONS[user.role]}
                    </p>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        handleDeleteUser(user.id, user.displayName)
                      }
                      className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                      title="Elimina utente"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>

        {users.length === 0 && (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            Nessun utente registrato
          </div>
        )}
      </div>
    </div>
  );
}
