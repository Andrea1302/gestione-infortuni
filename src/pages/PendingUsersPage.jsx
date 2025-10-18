import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Clock, CheckCircle, XCircle, Shield } from "lucide-react";
import { useStore } from "../store/useStore";
import { db } from "../db/database";
import { teamService } from "../services/teamService";
import {
  ROLES,
  ROLE_LABELS,
  ROLE_ICONS,
  hasPermission,
  PERMISSIONS,
} from "../utils/permissions";

export default function PendingUsersPage() {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const currentTeamId = useStore((state) => state.currentTeamId);
  const currentTeamRole = useStore((state) => state.currentTeamRole);
  const addToast = useStore((state) => state.addToast);
  const setConfirmDialog = useStore((state) => state.setConfirmDialog);

  // Verifica permesso
  if (!hasPermission(currentTeamRole, PERMISSIONS.MANAGE_USERS)) {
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
    loadPendingUsers();
  }, [currentTeamId]);

  const loadPendingUsers = async () => {
    if (!currentTeamId) return;

    setLoading(true);
    try {
      // Carica membri pending della squadra corrente
      const allMembers = await db.teamMembers
        .where("teamId")
        .equals(currentTeamId)
        .toArray();

      const pending = allMembers.filter((m) => m.status === "pending");

      // Carica info utente per ogni membro
      const pendingWithUsers = await Promise.all(
        pending.map(async (member) => {
          const user = await db.users
            .where("uid")
            .equals(member.userId)
            .first();
          return { ...member, user };
        })
      );

      setPendingUsers(pendingWithUsers);
    } catch (error) {
      console.error("Errore caricamento utenti pending:", error);
      addToast("Errore caricamento utenti", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = (memberId, userName, requestedRole) => {
    let selectedRole = requestedRole || "giocatore";

    setConfirmDialog({
      title: "Approva Membro",
      message: `${userName} ha richiesto il ruolo: ${ROLE_LABELS[requestedRole]}. Conferma o cambia:`,
      type: "info",
      confirmText: "Approva",
      customContent: (
        <div className="mt-4">
          <select
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            defaultValue={requestedRole}
            onChange={(e) => {
              selectedRole = e.target.value;
            }}
          >
            {Object.values(ROLES)
              .filter((r) => r !== "pending" && r !== "admin")
              .map((role) => (
                <option key={role} value={role}>
                  {ROLE_ICONS[role]} {ROLE_LABELS[role]}
                </option>
              ))}
          </select>
        </div>
      ),
      onConfirm: async () => {
        try {
          await teamService.approveMember(memberId, selectedRole);
          addToast(
            `${userName} approvato come ${ROLE_LABELS[selectedRole]}!`,
            "success"
          );
          loadPendingUsers();
          window.dispatchEvent(new CustomEvent("pendingUsersUpdated"));
        } catch (error) {
          console.error("Errore approvazione:", error);
          addToast("Errore durante l'approvazione", "error");
        }
      },
    });
  };

  const handleReject = (memberId, userName) => {
    setConfirmDialog({
      title: "Rifiuta Membro",
      message: `Sei sicuro di voler rifiutare ${userName}? L'utente verrà rimosso dalla squadra.`,
      type: "delete",
      confirmText: "Rifiuta",
      onConfirm: async () => {
        try {
          await teamService.removeMember(memberId);
          addToast(`${userName} rimosso dalla squadra`, "info");
          loadPendingUsers();
          window.dispatchEvent(new CustomEvent("pendingUsersUpdated"));
        } catch (error) {
          console.error("Errore eliminazione:", error);
          addToast("Errore durante il rifiuto", "error");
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
          <Clock className="w-8 h-8 text-orange-600 dark:text-orange-400" />
          Membri In Attesa
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Approva o rifiuta le nuove richieste di accesso alla squadra
        </p>
      </div>

      {pendingUsers.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-12 text-center"
        >
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-300 mb-2">
            Nessun membro in attesa
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            Tutti i membri sono stati approvati
          </p>
        </motion.div>
      ) : (
        <div className="grid gap-6">
          {pendingUsers.map((member, index) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border-l-4 border-orange-500"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center text-orange-600 dark:text-orange-400 font-bold text-2xl">
                    {member.user?.displayName?.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-1">
                      {member.user?.displayName}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-2">
                      {member.user?.email}
                    </p>
                    <div className="mb-3">
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm font-medium">
                        {ROLE_ICONS[member.requestedRole]} Richiesto:{" "}
                        {ROLE_LABELS[member.requestedRole]}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                      <span>
                        Richiesta:{" "}
                        {new Date(member.joinedAt).toLocaleDateString("it-IT")}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        In attesa da{" "}
                        {Math.ceil(
                          (Date.now() - new Date(member.joinedAt)) /
                            (1000 * 60 * 60 * 24)
                        )}{" "}
                        giorni
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      handleApprove(
                        member.id,
                        member.user?.displayName,
                        member.requestedRole
                      )
                    }
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    title="Approva"
                  >
                    <CheckCircle className="w-5 h-5" />
                    Approva
                  </button>
                  <button
                    onClick={() =>
                      handleReject(member.id, member.user?.displayName)
                    }
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    title="Rifiuta"
                  >
                    <XCircle className="w-5 h-5" />
                    Rifiuta
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
