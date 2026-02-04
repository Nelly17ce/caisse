import React, { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';

const generateRandomKey = () => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

export const TransactionForm = ({
  transaction,
  onSave,
  onCancel,
  userCode,
  fixedType,
}) => {
  const [type, setType] = useState(fixedType || 'recette');
  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [categorie, setCategorie] = useState('');
  const [description, setDescription] = useState('');
  const [categories, setCategories] = useState([]);
  const [nomEntreprise, setNomEntreprise] = useState('');
  const [cle, setCle] = useState('');

  useEffect(() => {
    const cats = storageService.getCategories();
    const depenseCategories = cats.filter(c => c.type === 'depense');
    setCategories(depenseCategories);
  }, []);

  useEffect(() => {
    if (type === 'depense' && categories.length > 0 && !categorie) {
      setCategorie(categories[0].id);
    } else if (type === 'recette') {
      setCategorie('');
    }
  }, [type, categories, categorie]);

  useEffect(() => {
    if (transaction) {
      setType(transaction.type);
      setLibelle(transaction.libelle);
      setMontant(transaction.montant.toString());
      setDate(transaction.date);
      setCategorie(transaction.categorie);
      setDescription(transaction.description || '');
      setNomEntreprise(transaction.nomEntreprise || '');
      setCle(transaction.cle || generateRandomKey());
    } else {
      setType(fixedType || 'recette');
      setLibelle('');
      setMontant('');
      setDate(new Date().toISOString().split('T')[0]);
      setCategorie('');
      setDescription('');
      setNomEntreprise('');
      setCle(generateRandomKey());
    }
  }, [transaction, fixedType]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!montant) return;
    if (type === 'depense' && (!libelle || !categorie)) return;

    const prefix = type === 'recette' ? 'ASI-R' : 'ASI-D';
    const codeComptable = userCode || '000';
    const reference = `${prefix}-${cle.trim()}-${codeComptable}`;

    const transactionData = {
      id: transaction?.id || Date.now().toString(),
      type,
      libelle: (type === 'recette' && !libelle) ? 'Client divers' : libelle,
      montant: parseFloat(montant),
      date,
      categorie: type === 'recette' ? '' : categorie,
      description: description || undefined,
      nomEntreprise: nomEntreprise || undefined,
      cle: cle.trim(),
      reference,
      comptableCode: codeComptable,
    };

    if (transaction) {
      storageService.updateTransaction(transaction.id, transactionData);
    } else {
      storageService.addTransaction(transactionData);
    }

    onSave();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {!fixedType && (
        <div className="flex flex-col gap-2">
          <label className="font-medium text-gray-900 text-sm">Type</label>
          <div className="flex gap-2">
            <button
              type="button"
              className={`flex-1 px-3 py-3 border-2 rounded-lg font-medium transition-all ${
                type === 'recette'
                  ? 'bg-[#309fe9] text-white border-[#309fe9]'
                  : 'bg-white text-gray-900 border-gray-200'
              }`}
              onClick={() => setType('recette')}
            >
              Recette
            </button>
            <button
              type="button"
              className={`flex-1 px-3 py-3 border-2 rounded-lg font-medium transition-all ${
                type === 'depense'
                  ? 'bg-[#309fe9] text-white border-[#309fe9]'
                  : 'bg-white text-gray-900 border-gray-200'
              }`}
              onClick={() => setType('depense')}
            >
              Dépense
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <label className="font-medium text-gray-900 text-sm">
          {type === 'recette' ? 'Nom du client' : 'Libellé de la dépense'}
        </label>
        <input
          type="text"
          value={libelle}
          onChange={(e) => setLibelle(e.target.value)}
          required={type === 'depense'}
          placeholder={type === 'recette' ? 'Ex: Jean' : 'Ex: Achat de matériel'}
          className="px-3 py-3 border border-gray-200 rounded-lg text-base transition-colors focus:outline-none focus:border-blue-500"
        />
      </div>

     

      <div className="flex flex-col gap-2">
        <label className="font-medium text-gray-900 text-sm">Montant (FCFA)</label>
        <input
          type="number"
          step="1"
          value={montant}
          onChange={(e) => setMontant(e.target.value)}
          required
          min="0"
          placeholder="0"
          className="px-3 py-3 border border-gray-200 rounded-lg text-base transition-colors focus:outline-none focus:border-blue-500"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="font-medium text-gray-900 text-sm">Date</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
          className="px-3 py-3 border border-gray-200 rounded-lg text-base transition-colors focus:outline-none focus:border-blue-500"
        />
      </div>

      {type === 'depense' && (
        <div className="flex flex-col gap-2">
          <label className="font-medium text-gray-900 text-sm">Catégorie</label>
          <select
            value={categorie}
            onChange={(e) => setCategorie(e.target.value)}
            required
            className="px-3 py-3 border border-gray-200 rounded-lg text-base transition-colors focus:outline-none focus:border-blue-500"
          >
            <option value="">Sélectionner une catégorie</option>
            {categories.length > 0 ? (
              categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nom}
                </option>
              ))
            ) : (
              <option value="" disabled>Aucune catégorie disponible</option>
            )}
          </select>
          {categories.length === 0 && (
            <p className="text-red-500 text-sm mt-2">
              Aucune catégorie trouvée. Veuillez vérifier le stockage.
            </p>
          )}
        </div>
      )}

      {type === 'depense' && (
        <div className="flex flex-col gap-2">
          <label className="font-medium text-gray-900 text-sm">Description (optionnel)</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} placeholder="Notes supplémentaires" className="px-3 py-3 border border-gray-200 rounded-lg text-base transition-colors focus:outline-none focus:border-blue-500" />
        </div>
      )}
      
      <div className="flex gap-3 mt-2">
        <button type="submit" className="px-6 py-3 bg-[#309fe9] text-white rounded-lg font-medium transition-all hover:bg-blue-300 text-sm inline-flex items-center justify-center">
          {transaction ? 'Modifier' : 'Ajouter'}
        </button>
        <button type="button" className="px-6 py-3 bg-gray-200 text-gray-900 rounded-lg font-medium transition-all hover:bg-gray-300 text-sm" onClick={onCancel}>
          Annuler
        </button>
      </div>
    </form>
  );
};
