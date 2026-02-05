import React, { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { format } from 'date-fns';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import { formatFCFA } from '../utils/currency';

export const TransactionList = ({
  transactions,
  onEdit,
  onDelete,
  onRefresh,
}) => {
  const [filterType, setFilterType] = useState('all');
  const [filterCategorie, setFilterCategorie] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const loadCats = async () => {
      setCategories(await storageService.getCategories());
    };
    loadCats();
  }, []);

  const filteredTransactions = transactions.filter((t) => {
    if (filterType !== 'all' && t.type !== filterType) return false;
    if (filterCategorie && t.categorie !== filterCategorie) return false;
    if (searchTerm && !t.libelle.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const getCategorie = (id) => {
    return categories.find(c => c.id === id);
  };

  const formatDate = (dateString) => {
    try {
      return format(new Date(dateString), 'dd/MM/yyyy');
    } catch {
      return dateString;
    }
  };

  const getReference = (t) => {
    if (t.reference) return t.reference;
    const prefix = t.type === 'recette' ? 'ASI-R' : 'ASI-D';
    const idStr = (t.id || t._id || '').toString();
    const fakeCle = idStr.length >= 5 ? idStr.substring(idStr.length - 5) : idStr;
    const code = t.comptableCode || '000';
    return `${prefix} ${fakeCle} ${code}`;
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm">
      <div className="flex gap-4 mb-6 flex-wrap">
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

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-3 py-3 text-left font-semibold text-xs text-gray-500 uppercase tracking-wide">Date</th>
              <th className="px-3 py-3 text-left font-semibold text-xs text-gray-500 uppercase tracking-wide">Référence</th>
              <th className="px-3 py-3 text-left font-semibold text-xs text-gray-500 uppercase tracking-wide">Type</th>
              <th className="px-3 py-3 text-left font-semibold text-xs text-gray-500 uppercase tracking-wide">Libellé</th>
              <th className="px-3 py-3 text-left font-semibold text-xs text-gray-500 uppercase tracking-wide">Catégorie</th>
              <th className="px-3 py-3 text-left font-semibold text-xs text-gray-500 uppercase tracking-wide">Montant</th>
              <th className="px-3 py-3 text-left font-semibold text-xs text-gray-500 uppercase tracking-wide">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTransactions.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-8 text-gray-500">
                  Aucune transaction trouvée
                </td>
              </tr>
            ) : (
              filteredTransactions.map((transaction) => {
                const cat = getCategorie(transaction.categorie);
                return (
                  <tr key={transaction.id || transaction._id} className="hover:bg-gray-50">
                    <td className="px-3 py-4 border-b border-gray-200">{formatDate(transaction.date)}</td>
                    <td className="px-3 py-4 border-b border-gray-200 font-mono text-xs text-gray-600">
                      {getReference(transaction)}
                    </td>
                    <td className="px-3 py-4 border-b border-gray-200">
                      <span className={`inline-flex items-center justify-center px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide min-w-[32px] shadow-sm ${
                        transaction.type === 'recette' 
                          ? 'bg-green-100 text-green-500 border border-green-200' 
                          : 'bg-red-100 text-red-500 border border-red-200'
                      }`}>
                        {transaction.type === 'recette' ? 'Recette' : 'Dépense'}
                      </span>
                    </td>
                    <td className="px-3 py-4 border-b border-gray-200">{transaction.libelle}</td>
                    <td className="px-3 py-4 border-b border-gray-200">
                      {cat && (
                        <span
                          className="inline-block px-3 py-1 rounded-full text-xs font-medium"
                          style={{ backgroundColor: cat.couleur + '20', color: cat.couleur }}
                        >
                          {cat.nom}
                        </span>
                      )}
                    </td>
                    <td className={`px-3 py-4 border-b border-gray-200 font-semibold ${
                      transaction.type === 'recette' ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {transaction.type === 'recette' ? '+' : '-'}
                      {formatFCFA(transaction.montant)}
                    </td>
                    <td className="px-3 py-4 border-b border-gray-200">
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
        </table>
      </div>
    </div>
  );
};
