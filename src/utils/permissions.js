// Definizione ruoli
export const ROLES = {
  ADMIN: "admin",
  MEDICO: "medico",
  FISIOTERAPISTA: "fisioterapista",
  ALLENATORE: "allenatore",
  STAFF: "staff",
  GIOCATORE: "giocatore",
  PENDING: "pending", // AGGIUNTO
};

// Etichette in italiano
export const ROLE_LABELS = {
  admin: "Amministratore",
  medico: "Medico",
  fisioterapista: "Fisioterapista",
  allenatore: "Allenatore",
  staff: "Staff Tecnico",
  giocatore: "Giocatore",
  pending: "In Attesa", // AGGIUNTO
};

// Icone per ruoli
export const ROLE_ICONS = {
  admin: "👑",
  medico: "👨‍⚕️",
  fisioterapista: "🏃",
  allenatore: "👔",
  staff: "🎯",
  giocatore: "⚽",
  pending: "⏳", // AGGIUNTO
};

// Definizione permessi
export const PERMISSIONS = {
  // Gestione Giocatori
  VIEW_PLAYERS: "view_players",
  CREATE_PLAYER: "create_player",
  EDIT_PLAYER: "edit_player",
  DELETE_PLAYER: "delete_player",

  // Gestione Infortuni
  VIEW_INJURIES: "view_injuries",
  VIEW_ALL_INJURIES: "view_all_injuries",
  VIEW_OWN_INJURIES: "view_own_injuries",
  CREATE_INJURY: "create_injury",
  EDIT_INJURY: "edit_injury",
  DELETE_INJURY: "delete_injury",
  CLOSE_INJURY: "close_injury",

  // Gestione Documenti
  VIEW_DOCUMENTS: "view_documents",
  UPLOAD_DOCUMENTS: "upload_documents",
  DELETE_DOCUMENTS: "delete_documents",

  // Gestione Calendario Recupero
  VIEW_CALENDAR: "view_calendar",
  EDIT_CALENDAR: "edit_calendar",

  // Statistiche
  VIEW_STATISTICS: "view_statistics",
  VIEW_ADVANCED_STATISTICS: "view_advanced_statistics",

  // Sistema
  MANAGE_USERS: "manage_users",
  EXPORT_DATA: "export_data",
  IMPORT_DATA: "import_data",
};

// Permessi comuni per Allenatore e Staff
const COACH_PERMISSIONS = [
  PERMISSIONS.VIEW_PLAYERS,
  PERMISSIONS.VIEW_ALL_INJURIES,
  PERMISSIONS.VIEW_DOCUMENTS,
  PERMISSIONS.VIEW_CALENDAR,
  PERMISSIONS.VIEW_STATISTICS,
  PERMISSIONS.VIEW_ADVANCED_STATISTICS,
];

// Mappa permessi per ruolo
export const ROLE_PERMISSIONS = {
  // ADMIN - Può fare tutto
  [ROLES.ADMIN]: Object.values(PERMISSIONS),

  // MEDICO - Gestione completa infortuni e documenti
  [ROLES.MEDICO]: [
    PERMISSIONS.VIEW_PLAYERS,
    PERMISSIONS.VIEW_ALL_INJURIES,
    PERMISSIONS.CREATE_INJURY,
    PERMISSIONS.EDIT_INJURY,
    PERMISSIONS.CLOSE_INJURY,
    PERMISSIONS.VIEW_DOCUMENTS,
    PERMISSIONS.UPLOAD_DOCUMENTS,
    PERMISSIONS.DELETE_DOCUMENTS,
    PERMISSIONS.VIEW_CALENDAR,
    PERMISSIONS.EDIT_CALENDAR,
    PERMISSIONS.VIEW_STATISTICS,
    PERMISSIONS.VIEW_ADVANCED_STATISTICS,
    PERMISSIONS.EXPORT_DATA,
  ],

  // FISIOTERAPISTA - Gestione recupero
  [ROLES.FISIOTERAPISTA]: [
    PERMISSIONS.VIEW_PLAYERS,
    PERMISSIONS.VIEW_ALL_INJURIES,
    PERMISSIONS.CREATE_INJURY,
    PERMISSIONS.EDIT_INJURY,
    PERMISSIONS.CLOSE_INJURY,
    PERMISSIONS.VIEW_DOCUMENTS,
    PERMISSIONS.UPLOAD_DOCUMENTS,
    PERMISSIONS.DELETE_DOCUMENTS,
    PERMISSIONS.VIEW_CALENDAR,
    PERMISSIONS.EDIT_CALENDAR,
    PERMISSIONS.VIEW_STATISTICS,
    PERMISSIONS.VIEW_ADVANCED_STATISTICS,
    PERMISSIONS.EXPORT_DATA,
    PERMISSIONS.CLOSE_INJURY,
    PERMISSIONS.DELETE_INJURY,
    PERMISSIONS.DELETE_PLAYER,
    PERMISSIONS.DELETE_DOCUMENTS,
    PERMISSIONS.EDIT_CALENDAR,
    PERMISSIONS.VIEW_CALENDAR,
    PERMISSIONS.VIEW_ADVANCED_STATISTICS,
    PERMISSIONS.EXPORT_DATA,
    PERMISSIONS.IMPORT_DATA,
  ],

  // ALLENATORE - Visualizzazione completa (NO modifica)
  [ROLES.ALLENATORE]: COACH_PERMISSIONS,

  // STAFF - Stessi permessi dell'Allenatore
  [ROLES.STAFF]: COACH_PERMISSIONS,

  // GIOCATORE - Solo i propri dati
  [ROLES.GIOCATORE]: [
    PERMISSIONS.VIEW_OWN_INJURIES,
    PERMISSIONS.VIEW_DOCUMENTS,
    PERMISSIONS.VIEW_CALENDAR,
  ],
  [ROLES.PENDING]: [], // AGGIUNTO
};

// Funzione principale: controlla se un utente ha un permesso
export const hasPermission = (userRole, permission) => {
  if (!userRole) return false;
  const permissions = ROLE_PERMISSIONS[userRole] || [];
  return permissions.includes(permission);
};

// Controlla se può vedere tutti gli infortuni o solo i propri
export const canViewAllInjuries = (userRole) => {
  return hasPermission(userRole, PERMISSIONS.VIEW_ALL_INJURIES);
};

// Controlla se può gestire un infortunio
export const canManageInjury = (userRole, injury, currentUserId) => {
  // Admin e medico possono sempre
  if ([ROLES.ADMIN, ROLES.MEDICO].includes(userRole)) return true;

  // Fisioterapista può modificare (ma non creare/eliminare)
  if (userRole === ROLES.FISIOTERAPISTA && injury) return true;

  // Giocatore può vedere solo i propri
  if (userRole === ROLES.GIOCATORE && injury?.playerId === currentUserId)
    return true;

  return false;
};

// Ottieni lista ruoli disponibili per un utente (per gestione utenti)
export const getAvailableRoles = (currentUserRole) => {
  if (currentUserRole === ROLES.ADMIN) {
    return Object.values(ROLES);
  }
  return []; // Solo admin può assegnare ruoli
};

// Descrizioni ruoli (per UsersPage)
export const ROLE_DESCRIPTIONS = {
  admin: "Accesso completo a tutte le funzionalità",
  medico: "Gestione completa infortuni, documenti e calendario recupero",
  fisioterapista: "Gestione piani di recupero e calendario allenamenti",
  allenatore:
    "Visualizzazione completa stato squadra e statistiche (sola lettura)",
  staff: "Visualizzazione completa stato squadra e statistiche (sola lettura)",
  giocatore: "Visualizzazione solo dei propri infortuni e calendario",
  pending: "In attesa di approvazione da parte di un amministratore", // AGGIUNTO
};
