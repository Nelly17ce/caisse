import React, { useState, useMemo } from 'react';
import { storageService } from '../services/storageService';
import { formatFCFA } from '../utils/currency';
import { FiEdit2, FiTrash2, FiCalendar, FiFilter, FiFile, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, isWithinInterval, setYear, setMonth, getYear, getMonth, format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const Journal = ({
  transactions,
  onEdit,
  onDelete,
  onRefresh,
  onShowPieces,
}) => {
  const [filterType, setFilterType] = useState('all');
  const [filterCategorie, setFilterCategorie] = useState('');
  const [filterPeriod, setFilterPeriod] = useState('mois'); // 'semaine', 'mois', 'annee', 'tous'
  const [viewDate, setViewDate] = useState(new Date());

  const categories = storageService.getCategories();

  // Filtrer par période
  const transactionsByPeriod = useMemo(() => {
    if (filterPeriod === 'tous') {
      return transactions;
    }

    const now = new Date();
    let startDate, endDate;

    switch (filterPeriod) {
      case 'semaine':
        startDate = startOfWeek(now, { weekStartsOn: 1 }); // Lundi
        endDate = endOfWeek(now, { weekStartsOn: 1 });
        break;
      case 'mois':
        startDate = startOfMonth(viewDate);
        endDate = endOfMonth(viewDate);
        break;
      case 'annee':
        startDate = startOfYear(viewDate);
        endDate = endOfYear(viewDate);
        break;
      default:
        return transactions;
    }

    return transactions.filter(transaction => {
      const transactionDate = new Date(transaction.date);
      return isWithinInterval(transactionDate, { start: startDate, end: endDate });
    });
  }, [transactions, filterPeriod, viewDate]);

  const sortedTransactions = [...transactionsByPeriod].sort((a, b) => {
    return new Date(a.date).getTime() - new Date(b.date).getTime();
  });

  const filteredTransactions = sortedTransactions.filter((t) => {
    if (filterType !== 'all' && t.type !== filterType) return false;
    if (filterCategorie && t.categorie !== filterCategorie) return false;
    return true;
  });

  const calculateRunningBalance = (transactions) => {
    let balance = 0;
    return transactions.map((transaction) => {
      if (transaction.type === 'recette') {
        balance += transaction.montant;
      } else {
        balance -= transaction.montant;
      }
      return balance;
    });
  };

  const balances = calculateRunningBalance(filteredTransactions);

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = String(date.getFullYear()).slice(-2);
      return `${day}/${month}/${year}`;
    } catch {
      return dateString;
    }
  };

  const getCategorie = (id) => {
    return categories.find(c => c.id === id);
  };

  const totalRecettes = filteredTransactions
    .filter(t => t.type === 'recette')
    .reduce((sum, t) => sum + t.montant, 0);

  const totalDepenses = filteredTransactions
    .filter(t => t.type === 'depense')
    .reduce((sum, t) => sum + t.montant, 0);

  const soldeFinal = balances.length > 0 ? balances[balances.length - 1] : 0;

  const getPeriodLabel = () => {
    if (filterPeriod === 'semaine') return 'Cette semaine';
    if (filterPeriod === 'mois') return format(viewDate, 'MMMM yyyy', { locale: fr });
    if (filterPeriod === 'annee') return format(viewDate, 'yyyy', { locale: fr });
    return 'Toutes les périodes';
  };

  const getPeriodStatistics = () => {
    const periodRecettes = transactionsByPeriod
      .filter(t => t.type === 'recette')
      .reduce((sum, t) => sum + t.montant, 0);
    
    const periodDepenses = transactionsByPeriod
      .filter(t => t.type === 'depense')
      .reduce((sum, t) => sum + t.montant, 0);

    return {
      count: transactionsByPeriod.length,
      recettes: periodRecettes,
      depenses: periodDepenses,
      solde: periodRecettes - periodDepenses
    };
  };

  const periodStats = getPeriodStatistics();

  return (
    <div className=" space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center gap-2 mb-4">
          <FiFilter className="text-xl text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Filtrage par période</h3>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          <button
            onClick={() => setFilterPeriod('semaine')}
            className={`px-4 py-2 rounded-lg font-medium transition-all text-sm ${
              filterPeriod === 'semaine'
                ? 'bg-[#309fe9] text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Cette semaine
          </button>
          <button
            onClick={() => setFilterPeriod('mois')}
            className={`px-4 py-2 rounded-lg font-medium transition-all text-sm ${
              filterPeriod === 'mois'
                ? 'bg-[#309fe9] text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Mois
          </button>
          <button
            onClick={() => setFilterPeriod('annee')}
            className={`px-4 py-2 rounded-lg font-medium transition-all text-sm ${
              filterPeriod === 'annee'
                ? 'bg-[#309fe9] text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Année
          </button>
          <button
            onClick={() => setFilterPeriod('tous')}
            className={`px-4 py-2 rounded-lg font-medium transition-all text-sm ${
              filterPeriod === 'tous'
                ? 'bg-[#309fe9] text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Toutes
          </button>
        </div>

        {(filterPeriod === 'mois' || filterPeriod === 'annee') && (
          <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center justify-center gap-4 mb-4">
              <button onClick={() => setViewDate(d => setYear(d, getYear(d) - 1))} className="p-1 hover:bg-gray-200 rounded"><FiChevronLeft /></button>
              <span className="font-bold text-lg">{getYear(viewDate)}</span>
              <button onClick={() => setViewDate(d => setYear(d, getYear(d) + 1))} className="p-1 hover:bg-gray-200 rounded"><FiChevronRight /></button>
            </div>
            {filterPeriod === 'mois' && (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                {Array.from({ length: 12 }).map((_, i) => (<button key={i} onClick={() => setViewDate(d => setMonth(d, i))} className={`px-2 py-1 text-sm rounded capitalize ${getMonth(viewDate) === i ? 'bg-blue-500 text-white' : 'bg-white border border-gray-200 hover:bg-gray-100'}`}>{format(new Date(2000, i, 1), 'MMMM', { locale: fr })}</button>))}
              </div>
            )}
          </div>
        )}

        {/* Statistiques de la période */}
        <div className="pt-4 border-t border-gray-200">
          <div className="flex items-center gap-2 mb-3">
            <FiCalendar className="text-lg text-gray-600" />
            <span className="text-sm font-medium text-gray-700">
              Période sélectionnée: <strong>{getPeriodLabel()}</strong>
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-3 rounded-lg border border-[#309fe9]">
              <div className="text-xs text-[#309fe9] font-medium mb-1">Transactions</div>
              <div className="text-2xl font-bold text-[#309fe9]">{periodStats.count}</div>
            </div>
            <div className="bg-green-50 p-3 rounded-lg border border-green-200">
              <div className="text-xs text-green-600 font-medium mb-1">Recettes</div>
              <div className="text-xl font-bold text-green-700">{formatFCFA(periodStats.recettes)}</div>
            </div>
            <div className="bg-red-50 p-3 rounded-lg border border-red-200">
              <div className="text-xs text-red-600 font-medium mb-1">Dépenses</div>
              <div className="text-xl font-bold text-red-700">{formatFCFA(periodStats.depenses)}</div>
            </div>
            <div className={`p-3 rounded-lg border ${
              periodStats.solde >= 0 
                ? 'bg-green-50 border-green-200' 
                : 'bg-red-50 border-red-200'
            }`}>
              <div className={`text-xs font-medium mb-1 ${
                periodStats.solde >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                Solde période
              </div>
              <div className={`text-xl font-bold ${
                periodStats.solde >= 0 ? 'text-green-700' : 'text-red-700'
              }`}>
                {formatFCFA(periodStats.solde)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Journal */}
      <div className="bg-white p-6 rounded-xl shadow-sm">
        <div className="mb-6 pb-4 border-b-2 border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl text-gray-900 font-bold uppercase tracking-wide m-0">JOURNAL</h2>
            </div>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg mb-4 border-2 border-gray-200">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-900 text-base">Solde actuel de la caisse:</span>
              <span className={`text-2xl font-bold ${
                soldeFinal >= 0 ? 'text-green-500' : 'text-red-500'
              }`}>
                {formatFCFA(soldeFinal)}
              </span>
            </div>
          </div>
          <div className="flex gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <label className="font-medium text-sm">Type:</label>
            <select 
              value={filterType} 
              onChange={(e) => setFilterType(e.target.value)} 
              className="px-2 py-2 border border-gray-200 rounded-lg text-sm"
            >
              <option value="all">Tous</option>
              <option value="recette">Recettes</option>
              <option value="depense">Dépenses</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="font-medium text-sm">Catégorie:</label>
            <select 
              value={filterCategorie} 
              onChange={(e) => setFilterCategorie(e.target.value)}
              className="px-2 py-2 border border-gray-200 rounded-lg text-sm"
            >
              <option value="">Toutes</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nom}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-gray-50 border-b-2 border-gray-200">
            <tr>
              <th className="px-2 py-3 text-left font-bold text-xs text-gray-900 uppercase tracking-wide whitespace-nowrap w-20">DATE</th>
              <th className="px-2 py-3 text-left font-bold text-xs text-gray-900 uppercase tracking-wide whitespace-nowrap w-36">ID</th>
              <th className="px-2 py-3 text-left font-bold text-xs text-gray-900 uppercase tracking-wide min-w-[200px]">LIBELLÉ</th>
              <th className="px-2 py-3 text-right font-bold text-xs text-gray-900 uppercase tracking-wide w-36">RECETTES</th>
              <th className="px-2 py-3 text-right font-bold text-xs text-gray-900 uppercase tracking-wide w-36">DÉPENSES</th>
              <th className="px-2 py-3 text-right font-bold text-xs text-gray-900 uppercase tracking-wide w-36">SOLDE</th>
              <th className="px-2 py-3 text-center font-bold text-xs text-gray-900 uppercase tracking-wide w-32">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTransactions.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-8 text-gray-500">
                  Aucune transaction trouvée
                </td>
              </tr>
            ) : (
              filteredTransactions.map((transaction, index) => {
                const cat = getCategorie(transaction.categorie);
                const solde = balances[index];
                return (
                  <tr key={transaction.id} className="hover:bg-gray-50">
                    <td className="px-2 py-3 font-medium text-gray-900">{formatDate(transaction.date)}</td>
                    <td className="px-2 py-3 font-mono text-xs text-gray-700">
                      {transaction.reference || '-'}
                    </td>
                    <td className="px-2 py-3 font-medium">
                      <div className="flex items-center gap-2">
                        {transaction.type === 'depense' && cat && (
                          <span
                            className="w-2 h-2 rounded-full flex-shrink-0"
                            style={{ backgroundColor: cat.couleur }}
                            title={cat.nom}
                          />
                        )}
                        <span className={transaction.type === 'recette' ? 'font-semibold text-green-500 capitalize' : ''}>
                          {transaction.libelle}
                        </span>
                      </div>
                    </td>
                    <td className="px-2 py-3 text-right font-medium">
                      {transaction.type === 'recette' ? (
                        <span className="text-green-500">
                          {formatFCFA(transaction.montant)}
                        </span>
                      ) : (
                        <span className="text-gray-400 italic">-</span>
                      )}
                    </td>
                    <td className="px-2 py-3 text-right font-medium">
                      {transaction.type === 'depense' ? (
                        <span className="text-red-500">
                          {formatFCFA(transaction.montant)}
                        </span>
                      ) : (
                        <span className="text-gray-400 italic">-</span>
                      )}
                    </td>
                    <td className={`px-2 py-3 text-right font-semibold ${
                      solde >= 0 ? 'text-green-500' : 'text-red-500'
                    }`}>
                      <strong>{formatFCFA(solde)}</strong>
                    </td>
                    <td className="px-2 py-3 text-center">
                      <button
                        className="bg-transparent border-none cursor-pointer p-1 transition-transform hover:scale-110 inline-flex items-center justify-center"
                        onClick={() => onEdit(transaction)}
                        title="Modifier"
                      >
                        <FiEdit2 className="text-lg" />
                      </button>
                      <button
                        className="bg-transparent border-none cursor-pointer p-1 transition-transform hover:scale-110 inline-flex items-center justify-center ml-2"
                        onClick={() => {
                          if (window.confirm('Êtes-vous sûr de vouloir supprimer cette transaction ?')) {
                            onDelete(transaction.id);
                          }
                        }}
                        title="Supprimer"
                      >
                        <FiTrash2 className="text-lg" />
                      </button>
                     
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
          <tfoot className="border-t-2 border-gray-200 bg-gray-50">
            <tr className="font-bold">
              <td colSpan={3} className="px-2 py-3 text-right pr-4">
                <strong>TOTAUX</strong>
              </td>
              <td className="px-2 py-3 text-right text-base">
                <strong>{formatFCFA(totalRecettes)}</strong>
              </td>
              <td className="px-2 py-3 text-right text-base">
                <strong>{formatFCFA(totalDepenses)}</strong>
              </td>
              <td className={`px-2 py-3 text-right text-base ${
                soldeFinal >= 0 ? 'text-green-500' : 'text-red-500'
              }`}>
                <strong>{formatFCFA(soldeFinal)}</strong>
              </td>
              <td className="px-2 py-3"></td>
            </tr>
          </tfoot>
        </table>
      </div>
      </div>
    </div>
  );
};
