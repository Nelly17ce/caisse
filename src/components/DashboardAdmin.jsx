import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { activityLogService } from '../services/activityLogService';
import { logsAPI, usersAPI, transactionsAPI } from '../services/api';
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
  const [dashboardFilterPeriod, setDashboardFilterPeriod] = useState('tous');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [activeTab, setActiveTab] = useState('dashboard');
  const [logView, setLogView] = useState('history');
  const [transactionView, setTransactionView] = useState('recent');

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
  }, [filterAction, filterPeriod, searchTerm, allLogs, logView, selectedMonth, selectedYear]);

  const loadLogs = async () => {
    const logs = await logsAPI.getAll();
    setAllLogs(logs);
  };

  const loadTransactions = async () => {
    try {
      const apiTransactions = await transactionsAPI.getAll();
      setTransactions(apiTransactions);
    } catch (error) {
      console.error('Erreur lors du chargement des transactions:', error);
      // Fallback to storageService if API fails
      setTransactions(await storageService.getTransactions());
    }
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
      let startDate, endDate;

      switch (filterPeriod) {
        case 'semaine':
          startDate = startOfWeek(now, { weekStartsOn: 1 });
          endDate = endOfWeek(now, { weekStartsOn: 1 });
          break;
        case 'mois':
          startDate = new Date(selectedYear, selectedMonth, 1);
          endDate = new Date(selectedYear, selectedMonth + 1, 0, 23, 59, 59);
          break;
        case 'annee':
          startDate = new Date(selectedYear, 0, 1);
          endDate = new Date(selectedYear, 11, 31, 23, 59, 59);
          break;
        default:
          break;
      }

      if (startDate && endDate) {
        filtered = filtered.filter(log => {
          const logDate = new Date(log.timestamp);
          return logDate >= startDate && logDate <= endDate;
        });
      }
    }

    // Exclure les actions utilisateur et admin
    filtered = filtered.filter(log =>
      !['USER_LOGIN', 'USER_CREATED', 'USER_MODIFIE', 'ADMIN_CONNECTE'].includes(log.action)
    );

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
      PIECE_MARKED_SANS: 'Transaction marquée sans pièce',
      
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
    if (action.includes('USER')) {
      return <FiUsers className="text-cyan-500" />;
    }
    if (action.includes('ADMIN')) {
      return <FiShield className="text-orange-500" />;
    }
    return <FiActivity className="text-gray-500" />;
  };

  const getActionColor = (action) => {
    if (action.includes('CREATED')) return 'bg-green-50 border-green-200';
    if (action.includes('UPDATED')) return 'bg-blue-50 border-blue-200';
    if (action.includes('DELETED')) return 'bg-red-50 border-red-200';
    if (action.includes('PIECE_UPLOADED')) return 'bg-purple-50 border-purple-200';
    if (action.includes('PIECE_MARKED_SANS')) return 'bg-orange-50 border-orange-200';
    if (action.includes('USER')) return 'bg-cyan-50 border-cyan-200';
    if (action.includes('ADMIN')) return 'bg-orange-50 border-orange-200';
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
    let filteredTransactions = transactions;

    // Appliquer le filtrage par période aux statistiques
    if (dashboardFilterPeriod !== 'tous') {
      let startDate, endDate;
      switch (dashboardFilterPeriod) {
        case 'mois':
          startDate = new Date(selectedYear, selectedMonth, 1);
          endDate = new Date(selectedYear, selectedMonth + 1, 0, 23, 59, 59);
          break;
        case 'annee':
          startDate = new Date(selectedYear, 0, 1);
          endDate = new Date(selectedYear, 11, 31, 23, 59, 59);
          break;
        default:
          break;
      }

      if (startDate && endDate) {
        filteredTransactions = transactions.filter(t => {
          const txDate = new Date(t.date);
          return txDate >= startDate && txDate <= endDate;
        });
      }
    }

    const totalRecettes = filteredTransactions.filter(t => t.type === 'recette').reduce((acc, t) => acc + t.montant, 0);
    const totalDepenses = filteredTransactions.filter(t => t.type === 'depense').reduce((acc, t) => acc + t.montant, 0);
    return {
      recettes: totalRecettes,
      depenses: totalDepenses,
      solde: totalRecettes - totalDepenses,
      count: filteredTransactions.length
    };
  }, [transactions, dashboardFilterPeriod, selectedMonth, selectedYear]);

  const displayedTransactions = useMemo(() => {
    const now = new Date();
    const twentyFourHoursAgoTime = now.getTime() - (24 * 60 * 1000);

    // Debug: Log transaction data to understand the structure
    console.log('Debug - First 3 transactions:', transactions.slice(0, 3).map(t => ({
      id: t.id || t._id,
      date: t.date,
      createdAt: t.createdAt,
      dateType: typeof t.date,
      createdAtType: typeof t.createdAt
    })));

    let filtered = transactions.filter(t => {
      // Use createdAt for view filtering (when transaction was created), fallback to date
      const createdAtToUse = t.createdAt || t.date;
      // Use date field for period filtering (when transaction occurred)
      const dateToUse = t.date;

      // Parse createdAt for view filtering
      let createdDate;
      if (typeof createdAtToUse === 'string') {
        if (createdAtToUse.includes('-') && !createdAtToUse.includes('T')) {
          createdDate = new Date(createdAtToUse + 'T00:00:00');
        } else {
          createdDate = new Date(createdAtToUse);
        }
      } else {
        createdDate = new Date(createdAtToUse);
      }

      const createdTime = createdDate.getTime();

      // Filtrage par vue (récent/historique) basé sur la date de création
      const viewFilter = transactionView === 'recent' ? createdTime >= twentyFourHoursAgoTime : createdTime < twentyFourHoursAgoTime;

      // Filtrage par période - seulement pour l'historique, basé sur la date de la transaction
      let periodFilter = true;
      if (transactionView === 'history' && dashboardFilterPeriod !== 'tous') {
        let startDate, endDate;
        switch (dashboardFilterPeriod) {
          case 'mois':
            startDate = new Date(selectedYear, selectedMonth, 1);
            endDate = new Date(selectedYear, selectedMonth + 1, 0, 23, 59, 59);
            break;
          case 'annee':
            startDate = new Date(selectedYear, 0, 1);
            endDate = new Date(selectedYear, 11, 31, 23, 59, 59);
            break;
          default:
            break;
        }

        if (startDate && endDate) {
          // Parse date field for period filtering
          let txDate;
          if (typeof dateToUse === 'string') {
            if (dateToUse.includes('-') && !dateToUse.includes('T')) {
              txDate = new Date(dateToUse + 'T00:00:00');
            } else {
              txDate = new Date(dateToUse);
            }
          } else {
            txDate = new Date(dateToUse);
          }
          const txTime = txDate.getTime();
          periodFilter = txTime >= startDate.getTime() && txTime <= endDate.getTime();
        }
      }

      return viewFilter && periodFilter;
    });

    return filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [transactions, transactionView, dashboardFilterPeriod, selectedMonth, selectedYear]);

  const getTransactionCreator = (transaction) => {
    if (transaction.user) return transaction.user;

    let creationLog = allLogs.find(log => 
      log.action === 'TRANSACTION_CREATED' && 
      log.details && 
      log.details.reference === transaction.reference
    );

    if (!creationLog) {
      const txId = transaction.id || transaction._id;
      const timestamp = parseInt(txId);
      if (!isNaN(timestamp) && timestamp > 1577836800000) {
        creationLog = allLogs.find(log => {
          if (log.action !== 'TRANSACTION_CREATED') return false;
          const logTime = new Date(log.timestamp).getTime();
          // On accepte une différence de 2 secondes max entre la création et le log
          return Math.abs(logTime - timestamp) < 2000;
        });
      }
    }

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

                {/* Filtres du dashboard */}
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                  <div className="flex items-center gap-2 mb-4">
                    <FiFilter className="text-xl text-gray-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Filtres</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Mois</label>
                      <select
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value={0}>Janvier</option>
                        <option value={1}>Février</option>
                        <option value={2}>Mars</option>
                        <option value={3}>Avril</option>
                        <option value={4}>Mai</option>
                        <option value={5}>Juin</option>
                        <option value={6}>Juillet</option>
                        <option value={7}>Août</option>
                        <option value={8}>Septembre</option>
                        <option value={9}>Octobre</option>
                        <option value={10}>Novembre</option>
                        <option value={11}>Décembre</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Année</label>
                      <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map(year => (
                          <option key={year} value={year}>{year}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Période</label>
                      <select
                        value={dashboardFilterPeriod}
                        onChange={(e) => setDashboardFilterPeriod(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="tous">Toutes les périodes</option>
                        <option value="mois">Mois sélectionné</option>
                        <option value="annee">Année sélectionnée</option>
                      </select>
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
                            <tr key={t.id || t._id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 text-gray-900">
                                {new Date(t.date).toLocaleDateString('fr-FR')}
                              </td>
                              <td className="px-6 py-4 font-mono text-xs text-gray-500">
                                {t.reference || t.id || t._id || '-'}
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
              <div className="space-y-6">
                <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <FiTrash2 className="text-red-600 text-2xl" />
                    <h3 className="text-lg font-semibold text-red-900">Zone de danger</h3>
                  </div>
                  <p className="text-red-700 mb-4">
                    Cette action supprimera définitivement toutes les données de la base de données :
                    comptes utilisateurs, transactions, pièces justificatives, catégories et journal d'activité.
                    Cette action est irréversible.
                  </p>
                  <button
                    onClick={async () => {
                      if (window.confirm('ATTENTION : Cette action va supprimer TOUTES les données de la base de données. Êtes-vous absolument sûr ? Cette action est IRRÉVERSIBLE.')) {
                        if (window.confirm('DERNIÈRE CONFIRMATION : Toutes les données seront perdues définitivement. Confirmer ?')) {
                          try {
                            await usersAPI.emptyDatabase();
                            alert('Base de données vidée avec succès. Toutes les données ont été supprimées.');
                            // Recharger les données
                            loadLogs();
                            loadTransactions();
                          } catch (error) {
                            alert('Erreur lors de la suppression : ' + error.message);
                          }
                        }
                      }
                    }}
                    className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                  >
                    Vider toute la base de données
                  </button>
                </div>
                <UserManager />
              </div>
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-xs text-gray-500 font-medium mb-1">Transactions</div>
          <div className="text-2xl font-bold text-blue-600">{statistics.transactions}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-xs text-gray-500 font-medium mb-1">Pièces justificatives</div>
          <div className="text-2xl font-bold text-purple-600">{statistics.pieces}</div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center gap-2 mb-4">
          <FiFilter className="text-xl text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Filtres</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type d'action</label>
            <select
              value={filterAction}
              onChange={(e) => setFilterAction(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Toutes les actions</option>
              <option value="TRANSACTION_CREATED">Transaction créée</option>
              <option value="TRANSACTION_UPDATED">Transaction modifiée</option>
              <option value="TRANSACTION_DELETED">Transaction supprimée</option>
              <option value="PIECE_UPLOADED">Pièce justificative uploadée</option>
              <option value="PIECE_DELETED">Pièce justificative supprimée</option>
              <option value="PIECE_MARKED_SANS">Transaction marquée sans pièce</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Mois</label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={0}>Janvier</option>
              <option value={1}>Février</option>
              <option value={2}>Mars</option>
              <option value={3}>Avril</option>
              <option value={4}>Mai</option>
              <option value={5}>Juin</option>
              <option value={6}>Juillet</option>
              <option value={7}>Août</option>
              <option value={8}>Septembre</option>
              <option value={9}>Octobre</option>
              <option value={10}>Novembre</option>
              <option value={11}>Décembre</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Année</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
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
              <option value="mois">Mois sélectionné</option>
              <option value="annee">Année sélectionnée</option>
            </select>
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
                key={log._id}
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
