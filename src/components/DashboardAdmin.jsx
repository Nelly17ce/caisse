import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { activityLogService } from '../services/activityLogService';
import { formatFCFA } from '../utils/currency';
import { UserManager } from './UserManager';
import { 
  FiActivity, 
  FiFilter, 
  FiTrash2, 
  FiDownload, 
  FiRefreshCw,
  FiPlus,
  FiEdit2,
  FiX,
  FiFile,
  FiCheck,
  FiTag,
  FiUsers,
  FiShield,
  FiLogOut,
  FiBarChart2
} from 'react-icons/fi';
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, isWithinInterval } from 'date-fns';

export const DashboardAdmin = () => {
  const navigate = useNavigate();
  const [displayedLogs, setDisplayedLogs] = useState([]);
  const [allLogs, setAllLogs] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [filterAction, setFilterAction] = useState('all');
  const [filterPeriod, setFilterPeriod] = useState('tous');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'logs' ou 'users'
  const [logView, setLogView] = useState('recent'); // 'recent' or 'history'
  const [transactionView, setTransactionView] = useState('recent'); // 'recent' or 'history'

  const handleLogout = () => {
    sessionStorage.removeItem('adminAuthenticated');
    navigate('/admin/login');
  };

  useEffect(() => {
    loadLogs();
    loadTransactions();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filterAction, filterPeriod, searchTerm, allLogs, logView]);

  const loadLogs = () => {
    const logs = activityLogService.getAllLogs();
    setAllLogs(logs);
  };

  const loadTransactions = () => {
    setTransactions(storageService.getTransactions());
  };

  const applyFilters = () => {
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - (24 * 60 * 1000));

    let sourceLogs;
    if (logView === 'recent') {
      sourceLogs = allLogs.filter(log => new Date(log.timestamp) >= twentyFourHoursAgo);
    } else { // history
      sourceLogs = allLogs.filter(log => new Date(log.timestamp) < twentyFourHoursAgo);
    }

    let filtered = sourceLogs;

    // Filtrer par action
    if (filterAction !== 'all') {
      filtered = filtered.filter(log => log.action === filterAction);
    }

    // Filtrer par période
    if (filterPeriod !== 'tous') {
      const now = new Date();
      let startDate, endDate;

      switch (filterPeriod) {
        case 'semaine':
          startDate = startOfWeek(now, { weekStartsOn: 1 });
          endDate = endOfWeek(now, { weekStartsOn: 1 });
          break;
        case 'mois':
          startDate = startOfMonth(now);
          endDate = endOfMonth(now);
          break;
        case 'annee':
          startDate = startOfYear(now);
          endDate = endOfYear(now);
          break;
        default:
          break;
      }

      if (startDate && endDate) {
        filtered = filtered.filter(log => {
          const logDate = new Date(log.timestamp);
          return isWithinInterval(logDate, { start: startDate, end: endDate });
        });
      }
    }

    // Filtrer par recherche
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(log => {
        const actionText = getActionLabel(log.action).toLowerCase();
        const detailsText = JSON.stringify(log.details).toLowerCase();
        return actionText.includes(searchLower) || detailsText.includes(searchLower);
      });
    }

    // Trier par date décroissante
    filtered.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    setDisplayedLogs(filtered);
  };

  const getActionLabel = (action) => {
    const labels = {
      TRANSACTION_CREATED: 'Transaction créée',
      TRANSACTION_UPDATED: 'Transaction modifiée',
      TRANSACTION_DELETED: 'Transaction supprimée',
      PIECE_UPLOADED: 'Pièce justificative uploadée',
      PIECE_DELETED: 'Pièce justificative supprimée',
      PIECE_MARKED_SANS: 'Dépense marquée sans pièce',
    };
    return labels[action] || action;
  };

  const getActionIcon = (action) => {
    if (action.includes('TRANSACTION_CREATED') || action.includes('CATEGORIE_CREATED')) {
      return <FiPlus className="text-green-500" />;
    }
    if (action.includes('UPDATED')) {
      return <FiEdit2 className="text-blue-500" />;
    }
    if (action.includes('DELETED')) {
      return <FiTrash2 className="text-red-500" />;
    }
    if (action.includes('PIECE_UPLOADED')) {
      return <FiFile className="text-purple-500" />;
    }
    if (action.includes('PIECE_MARKED_SANS')) {
      return <FiX className="text-orange-500" />;
    }
    if (action.includes('CATEGORIE')) {
      return <FiTag className="text-indigo-500" />;
    }
    return <FiActivity className="text-gray-500" />;
  };

  const getActionColor = (action) => {
    if (action.includes('CREATED')) return 'bg-green-50 border-green-200';
    if (action.includes('UPDATED')) return 'bg-blue-50 border-blue-200';
    if (action.includes('DELETED')) return 'bg-red-50 border-red-200';
    if (action.includes('PIECE_UPLOADED')) return 'bg-purple-50 border-purple-200';
    if (action.includes('PIECE_MARKED_SANS')) return 'bg-orange-50 border-orange-200';
    return 'bg-gray-50 border-gray-200';
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  const formatDetails = (details) => {
    if (!details || Object.keys(details).length === 0) return null;
    
    const parts = [];
    if (details.libelle) parts.push(`Libellé: ${details.libelle}`);
    if (details.montant) parts.push(`Montant: ${formatFCFA(details.montant)}`);
    if (details.type) parts.push(`Type: ${details.type}`);
    if (details.nom) parts.push(`Nom: ${details.nom}`);
    if (details.categorie) parts.push(`Catégorie: ${details.categorie}`);
    
    return parts.length > 0 ? parts.join(' • ') : null;
  };

  const handleClearLogs = () => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer tous les logs d\'activité ? Cette action est irréversible.')) {
      activityLogService.clearLogs();
      loadLogs();
    }
  };

  const handleExportLogs = () => {
    const logsToExport = displayedLogs.map(log => ({
      ...log,
      actionLabel: getActionLabel(log.action),
      formattedDate: formatDate(log.timestamp),
    }));
    
    const dataStr = JSON.stringify(logsToExport, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `activity-logs-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const statistics = useMemo(() => {
    const stats = {
      total: allLogs.length,
      transactions: allLogs.filter(l => l.action.includes('TRANSACTION')).length,
      pieces: allLogs.filter(l => l.action.includes('PIECE')).length,
      categories: allLogs.filter(l => l.action.includes('CATEGORIE')).length,
      today: allLogs.filter(l => {
        const logDate = new Date(l.timestamp);
        const today = new Date();
        return logDate.toDateString() === today.toDateString();
      }).length,
    };
    return stats;
  }, [allLogs]);

  const dashboardStats = useMemo(() => {
    const totalRecettes = transactions.filter(t => t.type === 'recette').reduce((acc, t) => acc + t.montant, 0);
    const totalDepenses = transactions.filter(t => t.type === 'depense').reduce((acc, t) => acc + t.montant, 0);
    return {
      recettes: totalRecettes,
      depenses: totalDepenses,
      solde: totalRecettes - totalDepenses,
      count: transactions.length
    };
  }, [transactions]);

  const displayedTransactions = useMemo(() => {
    const now = new Date();
    const twentyFourHoursAgo = now.getTime() - (24 * 60 * 1000);

    let filtered = transactions.filter(t => {
      // On utilise l'ID qui commence par le timestamp pour avoir l'heure exacte de création
      const timestamp = parseInt(t.id.substring(0, 13));
      const isValidTimestamp = !isNaN(timestamp) && timestamp > 1577836800000; // Validation basique (> 2020)
      const txTime = isValidTimestamp ? timestamp : new Date(t.date).getTime();

      return transactionView === 'recent' ? txTime >= twentyFourHoursAgo : txTime < twentyFourHoursAgo;
    });

    return filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [transactions, transactionView]);

  const getTransactionCreator = (transaction) => {
    // Chercher dans les logs qui a créé cette transaction
    const creationLog = allLogs.find(log => 
      log.action === 'TRANSACTION_CREATED' && 
      log.details && 
      log.details.reference === transaction.reference
    );
    return creationLog ? creationLog.user : 'Inconnu';
  };

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white text-gray-900 flex flex-col shadow-lg border-r border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col items-center gap-4">
            <img src="/images/logo.png" alt="Logo" className="w-full h-auto object-contain rounded-lg" />
            <h1 className="text-2xl font-bold text-center leading-tight tracking-tight text-gray-900">ADMIN</h1>
          </div>
        </div>
        <nav className="flex flex-col p-3 gap-2">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-3 px-4 py-3.5 rounded-lg text-sm transition-all text-left w-full ${
              activeTab === 'dashboard'
                ? 'bg-blue-500 text-white font-semibold shadow'
                : 'bg-transparent text-gray-700 hover:bg-gray-100'
            }`}
          >
            <FiBarChart2 className="text-xl flex-shrink-0 w-6" />
            <span>Tableau de bord</span>
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`flex items-center gap-3 px-4 py-3.5 rounded-lg text-sm transition-all text-left w-full ${
              activeTab === 'logs'
                ? 'bg-blue-500 text-white font-semibold shadow'
                : 'bg-transparent text-gray-700 hover:bg-gray-100'
            }`}
          >
            <FiActivity className="text-xl flex-shrink-0 w-6" />
            <span>Journal d'activité</span>
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-3 px-4 py-3.5 rounded-lg text-sm transition-all text-left w-full ${
              activeTab === 'users'
                ? 'bg-blue-500 text-white font-semibold shadow'
                : 'bg-transparent text-gray-700 hover:bg-gray-100'
            }`}
          >
            <FiUsers className="text-xl flex-shrink-0 w-6" />
            <span>Gestion des utilisateurs</span>
          </button>
        </nav>
        
        <div className="mt-auto p-3 border-t border-gray-200">
          
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3.5 rounded-lg text-sm transition-all text-left w-full bg-transparent text-red-600 hover:bg-red-50"
          >
            <FiLogOut className="text-xl flex-shrink-0 w-6" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Contenu principal */}
      <div className="flex-1 ml-50 p-4 flex flex-col min-h-screen">
        <main className="flex-1 py-7">
          <div className="space-y-6">
            <div className="flex justify-between items-center px-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {activeTab === 'dashboard' ? 'Tableau de bord' : activeTab === 'logs' ? 'Journal d\'activité' : 'Gestion des utilisateurs'}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {activeTab === 'dashboard'
                    ? 'Vue d\'ensemble des finances et des opérations'
                    : activeTab === 'logs' 
                    ? 'Suivi de toutes les actions du système' 
                    : 'Créer et gérer les comptes utilisateurs'}
                </p>
              </div>
              
            </div>

            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                {/* Cartes de statistiques */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">Solde Actuel</h3>
                    <div className={`text-3xl font-bold ${dashboardStats.solde >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatFCFA(dashboardStats.solde)}
                    </div>
                  </div>
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">Total Recettes</h3>
                    <div className="text-3xl font-bold text-green-600">
                      {formatFCFA(dashboardStats.recettes)}
                    </div>
                  </div>
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">Total Dépenses</h3>
                    <div className="text-3xl font-bold text-red-600">
                      {formatFCFA(dashboardStats.depenses)}
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="p-6 border-b border-gray-200">
                    <h3 className="text-lg font-bold text-gray-900">Journal des opérations</h3>
                  </div>
                  <div className="flex border-b border-gray-200 px-6">
                    <button
                      onClick={() => setTransactionView('recent')}
                      className={`px-4 py-3 text-sm font-medium transition-colors ${transactionView === 'recent' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                      Opérations récentes
                    </button>
                    <button
                      onClick={() => setTransactionView('history')}
                      className={`px-4 py-3 text-sm font-medium transition-colors ${transactionView === 'history' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                      Historique
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-gray-50 text-gray-700 font-semibold uppercase">
                        <tr>
                          <th className="px-6 py-3">Date</th>
                          <th className="px-6 py-3">Référence</th>
                          <th className="px-6 py-3">Type</th>
                          <th className="px-6 py-3">Libellé</th>
                          <th className="px-6 py-3 text-right">Montant</th>
                          <th className="px-6 py-3">Effectué par</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {displayedTransactions.length === 0 ? (
                          <tr>
                            <td colSpan="6" className="px-6 py-8 text-center text-gray-500">Aucune transaction trouvée pour cette période</td>
                          </tr>
                        ) : (
                          displayedTransactions.map((t) => (
                            <tr key={t.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 text-gray-900">
                                {new Date(t.date).toLocaleDateString('fr-FR')}
                              </td>
                              <td className="px-6 py-4 font-mono text-xs text-gray-500">
                                {t.reference || '-'}
                              </td>
                              <td className="px-6 py-4">
                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${t.type === 'recette' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                  {t.type === 'recette' ? 'Recette' : 'Dépense'}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-gray-900 font-medium">{t.libelle}</td>
                              <td className={`px-6 py-4 text-right font-bold ${t.type === 'recette' ? 'text-green-600' : 'text-red-600'}`}>
                                {t.type === 'recette' ? '+' : '-'}{formatFCFA(t.montant)}
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-2">
                                  <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">
                                    {getTransactionCreator(t).charAt(0).toUpperCase()}
                                  </div>
                                  <span className="text-gray-700">{getTransactionCreator(t)}</span>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'users' && (
              <UserManager />
            )}

            {activeTab === 'logs' && (
              <>
                <div className="flex border-b border-gray-200 px-4">
                  <button
                    onClick={() => setLogView('recent')}
                    className={`px-4 py-2 text-sm font-medium ${logView === 'recent' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    Activité récentes
                  </button>
                  <button
                    onClick={() => setLogView('history')}
                    className={`px-4 py-2 text-sm font-medium ${logView === 'history' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    Historique
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-xs text-gray-500 font-medium mb-1">Total actions</div>
          <div className="text-2xl font-bold text-gray-900">{statistics.total}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-xs text-gray-500 font-medium mb-1">Transactions</div>
          <div className="text-2xl font-bold text-blue-600">{statistics.transactions}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-xs text-gray-500 font-medium mb-1">Pièces justificatives</div>
          <div className="text-2xl font-bold text-purple-600">{statistics.pieces}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-xs text-gray-500 font-medium mb-1">Catégories</div>
          <div className="text-2xl font-bold text-indigo-600">{statistics.categories}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-xs text-gray-500 font-medium mb-1">Aujourd'hui</div>
          <div className="text-2xl font-bold text-green-600">{statistics.today}</div>
        </div>
        
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center gap-2 mb-4">
          <FiFilter className="text-xl text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Filtres</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type d'action</label>
            <select
              value={filterAction}
              onChange={(e) => setFilterAction(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Toutes les actions</option>
              <option value="TRANSACTION_CREATED">Transactions créées</option>
              <option value="TRANSACTION_UPDATED">Transactions modifiées</option>
              <option value="TRANSACTION_DELETED">Transactions supprimées</option>
              <option value="PIECE_UPLOADED">Pièces uploadées</option>
              <option value="PIECE_DELETED">Pièces supprimées</option>
              <option value="PIECE_MARKED_SANS">Marquées sans pièce</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Période</label>
            <select
              value={filterPeriod}
              onChange={(e) => setFilterPeriod(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="tous">Toutes les périodes</option>
              <option value="semaine">Cette semaine</option>
              <option value="mois">Ce mois</option>
              <option value="annee">Cette année</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Recherche</label>
            <input
              type="text"
              placeholder="Rechercher dans les logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Journal d'activité ({displayedLogs.length})
          </h3>
        </div>
        <div className="divide-y divide-gray-200 max-h-[600px] overflow-y-auto">
          {displayedLogs.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <FiActivity className="text-4xl mx-auto mb-2 text-gray-300" />
              <p>Aucune activité enregistrée pour cette vue.</p>
            </div>
          ) : (
            displayedLogs.map((log) => (
              <div
                key={log.id}
                className={`p-4 border-l-4 ${getActionColor(log.action)} hover:bg-opacity-80 transition-colors`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="mt-1">
                      {getActionIcon(log.action)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-gray-900">
                          {getActionLabel(log.action)}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatDate(log.timestamp)}
                        </span>
                      </div>
                      {formatDetails(log.details) && (
                        <p className="text-sm text-gray-600 mt-1">
                          {formatDetails(log.details)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
