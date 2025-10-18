import { motion } from "framer-motion";
import { Clock, Mail, LogOut } from "lucide-react";
import { useStore } from "../store/useStore";
import { ROLE_ICONS, ROLE_LABELS } from "../utils/permissions";

export default function PendingPage() {
  const userProfile = useStore((state) => state.userProfile);
  const currentTeamName = useStore((state) => state.currentTeamName);
  const currentTeamRole = useStore((state) => state.currentTeamRole);
  const logoutUser = useStore((state) => state.logoutUser);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 w-full max-w-md text-center"
      >
        {/* Icon */}
        <div className="w-24 h-24 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
          <Clock className="w-12 h-12 text-orange-600 dark:text-orange-400 animate-pulse" />
        </div>

        {/* Title */}
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">
          Account In Attesa
        </h1>

        {/* Message */}
        <div className="mb-8">
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Ciao{" "}
            <span className="font-semibold text-primary-600 dark:text-primary-400">
              {userProfile?.displayName}
            </span>
            ! 👋
          </p>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            La tua richiesta di accesso alla squadra{" "}
            <span className="font-semibold text-primary-600 dark:text-primary-400">
              {currentTeamName}
            </span>{" "}
            è in attesa di approvazione da parte dell'amministratore.
          </p>
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4">
            <Mail className="w-6 h-6 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
            <p className="text-sm text-blue-800 dark:text-blue-300">
              Riceverai una notifica via email quando il tuo account sarà
              attivato.
            </p>
          </div>
        </div>

        {/* Info */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-6 text-left">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Informazioni
          </h3>
          <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex justify-between">
              <span>Email:</span>
              <span className="font-medium">{userProfile?.email}</span>
            </div>
            <div className="flex justify-between">
              <span>Squadra:</span>
              <span className="font-medium text-primary-600 dark:text-primary-400">
                {currentTeamName}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Ruolo richiesto:</span>
              <span className="font-medium">
                {ROLE_ICONS[currentTeamRole]} {ROLE_LABELS[currentTeamRole]}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Stato:</span>
              <span className="font-medium text-orange-600 dark:text-orange-400">
                ⏳ In Attesa
              </span>
            </div>
            <div className="flex justify-between">
              <span>Registrato il:</span>
              <span className="font-medium">
                {new Date(
                  userProfile?.createdAt || Date.now()
                ).toLocaleDateString("it-IT")}
              </span>
            </div>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={logoutUser}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-semibold"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>

        {/* Footer */}
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-6">
          Hai bisogno di aiuto? Contatta l'amministratore della squadra
        </p>
      </motion.div>
    </div>
  );
}
