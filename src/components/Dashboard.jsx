import React from 'react';
import { formatFCFA } from '../utils/currency';
import { FiActivity } from 'react-icons/fi';

export const Dashboard = ({
  solde,
  statistiques,
  recentTransactions,
}) => {
  const getReference = (t) => {
    if (t.reference) return t.reference;
    const prefix = t.type === 'recette' ? 'ASI-R' : 'ASI-D';
    const idStr = (t.id || t._id || '').toString();
    const fakeCle = idStr.length >= 5 ? idStr.substring(idStr.length - 5) : idStr;
    const code = t.comptableCode || '000';
    return `${prefix} ${fakeCle} ${code}`;
  };

  return (
    <div className="  space-y-6 ">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Tableau de bord</h2>
    

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border-2 border-transparent border-t-4 border-t-[#33a1eb] bg-gradient-to-br from-white to-blue-50 transition-all hover:-translate-y-1 hover:shadow-md relative overflow-hidden">
          <h3 className="text-xs text-gray-500 uppercase tracking-wide mb-2.5 font-semibold">
            Solde de la Caisse
          </h3>
          <div className={`text-3xl font-extrabold mb-3 leading-tight ${
            solde.solde >= 0 ? 'text-green-500' : 'text-red-500'
          }`}>
            {formatFCFA(solde.solde)}
          </div>
          <div className="flex flex-col gap-1 text-xs text-gray-500">
            <div className="flex justify-between items-center py-1.5 border-b border-gray-200 hover:px-1 transition-all">
              <span className="text-xs font-medium">Recettes totales:</span>
              <span className="font-bold text-green-500">+{formatFCFA(solde.totalRecettes)}</span>
            </div>
            <div className="flex justify-between items-center py-1.5">
              <span className="text-xs font-medium">Dépenses totales:</span>
              <span className="font-bold text-red-500">-{formatFCFA(solde.totalDepenses)}</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border-2 border-transparent border-t-4 border-t-[#309fe9] transition-all hover:-translate-y-1 hover:shadow-md">
          <h3 className="text-xs text-gray-500 uppercase tracking-wide mb-2.5 font-semibold">
            Ce mois
          </h3>
          <div className="text-2xl font-extrabold mb-3 leading-tight text-green-500">
            {formatFCFA(statistiques.soldeMois)}
          </div>
          <div className="flex flex-col gap-1 text-xs text-gray-500">
            <div className="flex justify-between py-1 border-b border-gray-200">
              <span>Recettes: {formatFCFA(statistiques.recettesMois)}</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Dépenses: {formatFCFA(statistiques.depensesMois)}</span>
            </div>
          </div>
        </div>


        <div className="bg-white p-4 rounded-lg shadow-sm border-2 border-transparent border-t-4 border-t-[#5DADE2] transition-all hover:-translate-y-1 hover:shadow-md">
          <h3 className="text-xs text-gray-500 uppercase tracking-wide mb-2.5 font-semibold">
            Cette année
          </h3>
          <div className={`text-2xl font-extrabold mb-3 leading-tight ${
            statistiques.recettesAnnee - statistiques.depensesAnnee >= 0 ? 'text-green-500' : 'text-red-500'
          }`}>
            {formatFCFA(statistiques.recettesAnnee - statistiques.depensesAnnee)}
          </div>
          <div className="flex flex-col gap-1 text-xs text-gray-500">
            <div className="flex justify-between py-1 border-b border-gray-200">
              <span>Recettes: {formatFCFA(statistiques.recettesAnnee)}</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Dépenses: {formatFCFA(statistiques.depensesAnnee)}</span>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-900">Transactions récentes</h3>
        </div>
        {recentTransactions.length === 0 ? (
          <div className="text-center py-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-50 mb-3">
              <FiActivity className="text-gray-400 text-xl" />
            </div>
            <p className="text-gray-500 text-sm">Aucune transaction récente</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead className="bg-gray-50 border-b-2 border-gray-200">
                <tr>
                  <th className="px-2 py-3 text-left font-bold text-xs text-gray-900 uppercase tracking-wide whitespace-nowrap w-20">DATE</th>
                  <th className="px-2 py-3 text-left font-bold text-xs text-gray-900 uppercase tracking-wide whitespace-nowrap w-36">RÉFÉRENCE</th>
                  <th className="px-2 py-3 text-left font-bold text-xs text-gray-900 uppercase tracking-wide min-w-[200px]">LIBELLÉ</th>
                  <th className="px-2 py-3 text-right font-bold text-xs text-gray-900 uppercase tracking-wide w-36">RECETTES</th>
                  <th className="px-2 py-3 text-right font-bold text-xs text-gray-900 uppercase tracking-wide w-36">DÉPENSES</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.map((transaction) => (
                  <tr key={transaction.id || transaction._id} className="hover:bg-gray-50">
                    <td className="px-2 py-3 font-medium text-gray-900">
                      {new Date(transaction.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: '2-digit' })}
                    </td>
                    <td className="px-2 py-3 font-mono text-xs text-gray-700">
                      {getReference(transaction)}
                    </td>
                    <td className="px-2 py-3 font-medium">
                      <span className={transaction.type === 'recette' ? 'font-semibold text-green-500 capitalize' : 'capitalize'}>
                        {transaction.libelle}
                      </span>
                    </td>
                    <td className="px-2 py-3 text-right font-medium">
                      {transaction.type === 'recette' ? (
                        <span className="text-green-500">{formatFCFA(transaction.montant)}</span>
                      ) : (
                        <span className="text-gray-400 italic">-</span>
                      )}
                    </td>
                    <td className="px-2 py-3 text-right font-medium">
                      {transaction.type === 'depense' ? (
                        <span className="text-red-500">{formatFCFA(transaction.montant)}</span>
                      ) : (
                        <span className="text-gray-400 italic">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
