import React, { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { TransactionForm } from './TransactionForm';
import { formatFCFA } from '../utils/currency';
import { FiSearch, FiCreditCard, FiPlus, FiFilter, FiCalendar, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, isWithinInterval, setYear, setMonth, getYear, getMonth, format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const Paiement = ({ userCode, userName }) => {
  const [payments, setPayments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [filterPeriod, setFilterPeriod] = useState('mois');
  const [viewDate, setViewDate] = useState(new Date());

  useEffect(() => {
    loadPayments();
  }, []);

  const loadPayments = () => {
    const allTransactions = storageService.getTransactions();
    // Filtrer uniquement les recettes (paiements clients)
    const recettes = allTransactions.filter(t => t.type === 'recette' && t.libelle !== 'Recette');
    setPayments(recettes.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  };

  const filteredPayments = payments.filter(p => {
    // Filtre par période
    if (filterPeriod !== 'tous') {
      const transactionDate = new Date(p.date);
      const now = new Date();
      let start, end;
      switch (filterPeriod) {
        case 'semaine':
          start = startOfWeek(now, { weekStartsOn: 1 });
          end = endOfWeek(now, { weekStartsOn: 1 });
          break;
        case 'mois':
          start = startOfMonth(viewDate);
          end = endOfMonth(viewDate);
          break;
        case 'annee':
          start = startOfYear(viewDate);
          end = endOfYear(viewDate);
          break;
      }
      if (start && end && !isWithinInterval(transactionDate, { start, end })) {
        return false;
      }
    }

    // Filtre par recherche
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return (p.reference && p.reference.toLowerCase().includes(term)) ||
        p.date.includes(term) ||
        (p.description && p.description.toLowerCase().includes(term)) ||
        (p.libelle && p.libelle.toLowerCase().includes(term)) ||
        (p.nomEntreprise && p.nomEntreprise.toLowerCase().includes(term));
    }
    return true;
  });

  const totalPaiements = filteredPayments.reduce((sum, p) => sum + p.montant, 0);

  const getPeriodLabel = () => {
    if (filterPeriod === 'semaine') return 'Cette semaine';
    if (filterPeriod === 'mois') return format(viewDate, 'MMMM yyyy', { locale: fr });
    if (filterPeriod === 'annee') return format(viewDate, 'yyyy', { locale: fr });
    return 'Toutes les périodes';
  };

  return (
    <div className="space-y-6">
      {!isAdding ? (
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-900">Paiements Clients</h2>
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
          >
            <FiPlus className="text-lg" />
            Ajouter un paiement
          </button>
        </div>
      ) : (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Nouveau paiement</h3>
          <TransactionForm
            onSave={() => {
              setIsAdding(false);
              loadPayments();
            }}
            onCancel={() => setIsAdding(false)}
            userCode={userCode}
            userName={userName}
            fixedType="recette"
          />
        </div>
      )}

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center gap-2 mb-4">
          <FiFilter className="text-xl text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Filtrage par période</h3>
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          <button onClick={() => setFilterPeriod('semaine')} className={`px-4 py-2 rounded-lg font-medium transition-all text-sm ${filterPeriod === 'semaine' ? 'bg-blue-500 text-white shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>Cette semaine</button>
          <button onClick={() => setFilterPeriod('mois')} className={`px-4 py-2 rounded-lg font-medium transition-all text-sm ${filterPeriod === 'mois' ? 'bg-blue-500 text-white shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>Mois</button>
          <button onClick={() => setFilterPeriod('annee')} className={`px-4 py-2 rounded-lg font-medium transition-all text-sm ${filterPeriod === 'annee' ? 'bg-blue-500 text-white shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>Année</button>
          <button onClick={() => setFilterPeriod('tous')} className={`px-4 py-2 rounded-lg font-medium transition-all text-sm ${filterPeriod === 'tous' ? 'bg-blue-500 text-white shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>Toutes</button>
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

        <div className="flex items-center gap-2 mb-6 pt-4 border-t border-gray-200">
          <FiCalendar className="text-lg text-gray-600" />
          <span className="text-sm font-medium text-gray-700">Période sélectionnée: <strong>{getPeriodLabel()}</strong></span>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
           <div className="bg-green-50 p-4 rounded-lg border border-green-200 flex items-center gap-3 w-full md:w-auto">
            <div className="p-3 bg-green-100 rounded-full text-green-600">
              <FiCreditCard className="text-xl" />
            </div>
            <div>
              <p className="text-sm text-green-600 font-medium">Total Paiements</p>
              <p className="text-2xl font-bold text-green-700">{formatFCFA(totalPaiements)}</p>
            </div>
          </div>

          <div className="relative w-full md:w-64">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left font-bold text-gray-900">DATE</th>
                <th className="px-4 py-3 text-left font-bold text-gray-900">RÉFÉRENCE</th>
                <th className="px-4 py-3 text-left font-bold text-gray-900">CLIENT</th>
                <th className="px-4 py-3 text-left font-bold text-gray-900">ENTREPRISE</th>
                <th className="px-4 py-3 text-left font-bold text-gray-900">SERVICE</th>
                <th className="px-4 py-3 text-right font-bold text-gray-900">MONTANT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                    Aucun paiement trouvé
                  </td>
                </tr>
              ) : (
                filteredPayments.map((payment) => (
                  <tr key={payment.id || payment._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900 font-medium">
                      {new Date(payment.date).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">
                      {payment.reference || payment.id || payment._id || '-'}
                    </td>
                    <td className="px-4 py-3 text-gray-600 font-medium">
                      {payment.libelle}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {payment.nomEntreprise || '-'}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {payment.description || '-'}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-green-600">
                      +{formatFCFA(payment.montant)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};