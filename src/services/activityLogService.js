const ACTIVITY_LOG_KEY = 'compta_activity_logs';
const MAX_LOGS = 1000; // Limiter à 1000 logs pour éviter de surcharger le localStorage

export const activityLogService = {
  // Obtenir tous les logs
  getAllLogs: () => {
    const data = localStorage.getItem(ACTIVITY_LOG_KEY);
    return data ? JSON.parse(data) : [];
  },

  // Sauvegarder les logs
  saveLogs: (logs) => {
    // Limiter le nombre de logs
    const limitedLogs = logs.slice(-MAX_LOGS);
    localStorage.setItem(ACTIVITY_LOG_KEY, JSON.stringify(limitedLogs));
  },

  // Obtenir l'utilisateur actuellement connecté
  getCurrentUser: () => {
    const currentUser = sessionStorage.getItem('currentUserName');
    return currentUser || 'Compta'; // Par défaut, utiliser "Compta"
  },

  // Définir l'utilisateur actuellement connecté
  setCurrentUser: (userName) => {
    if (userName) {
      sessionStorage.setItem('currentUserName', userName);
    } else {
      sessionStorage.removeItem('currentUserName');
    }
  },

  // Ajouter un log
  addLog: (action, details = {}, userName = null) => {
    const logs = activityLogService.getAllLogs();
    const user = userName || activityLogService.getCurrentUser();
    const log = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      action,
      details,
      timestamp: new Date().toISOString(),
      user: user, // Utiliser le nom de l'utilisateur connecté
    };
    logs.push(log);
    activityLogService.saveLogs(logs);
    return log;
  },

  // Supprimer tous les logs
  clearLogs: () => {
    localStorage.removeItem(ACTIVITY_LOG_KEY);
  },

  // Obtenir les logs filtrés
  getFilteredLogs: (filters = {}) => {
    let logs = activityLogService.getAllLogs();

    if (filters.action) {
      logs = logs.filter(log => log.action === filters.action);
    }

    if (filters.dateStart) {
      logs = logs.filter(log => new Date(log.timestamp) >= new Date(filters.dateStart));
    }

    if (filters.dateEnd) {
      const endDate = new Date(filters.dateEnd);
      endDate.setHours(23, 59, 59, 999);
      logs = logs.filter(log => new Date(log.timestamp) <= endDate);
    }

    // Trier par date décroissante (plus récent en premier)
    return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  },

  // Actions prédéfinies
  ACTIONS: {
    TRANSACTION_CREATED: 'TRANSACTION_CREATED',
    TRANSACTION_UPDATED: 'TRANSACTION_UPDATED',
    TRANSACTION_DELETED: 'TRANSACTION_DELETED',
    PIECE_UPLOADED: 'PIECE_UPLOADED',
    PIECE_DELETED: 'PIECE_DELETED',
    PIECE_MARKED_SANS: 'PIECE_MARKED_SANS',
    CATEGORIE_CREATED: 'CATEGORIE_CREATED',
    CATEGORIE_UPDATED: 'CATEGORIE_UPDATED',
    CATEGORIE_DELETED: 'CATEGORIE_DELETED',
    USER_CREATED: 'USER_CREATED',
    USER_UPDATED: 'USER_UPDATED',
    USER_DELETED: 'USER_DELETED',
    USER_LOGIN: 'USER_LOGIN',
    USER_LOGOUT: 'USER_LOGOUT',
  },
};
