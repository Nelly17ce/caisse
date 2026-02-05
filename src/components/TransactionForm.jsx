import React, { useState, useEffect, useRef } from 'react';
import { storageService } from '../services/storageService';

const generateRandomKey = () => {
  return Math.random().toString(36).substring(2, 7).toLowerCase();
};

export const TransactionForm = ({
  transaction,
  onSave,
  onCancel,
  userCode,
  fixedType,
  userName,
}) => {
  const [type, setType] = useState(fixedType || 'recette');
  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [categorie, setCategorie] = useState('');
  const [description, setDescription] = useState('');
  const [nomEntreprise, setNomEntreprise] = useState('');
  const [cle, setCle] = useState(() => transaction?.cle || generateRandomKey());
  const [categories, setCategories] = useState([]);
  const isFirstRender = useRef(true);

  useEffect(() => {
    const loadCats = async () => {
      const cats = await storageService.getCategories();
      setCategories(cats.filter(c => c.type === 'depense'));
    };
    loadCats();
  }, []);

  useEffect(() => {
    if (type === 'depense' && categories.length > 0 && !categorie) {
      setCategorie(categories[0].id);
    }
  }, [type, categories, categorie]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (transaction) {
      setType(transaction.type);
      setLibelle(transaction.libelle);
      setMontant(transaction.montant.toString());
      setDate(transaction.date);
      setCategorie(transaction.categorie);
      setDescription(transaction.description || '');
      setNomEntreprise(transaction.nomEntreprise || '');
      if (transaction.cle) {
        setCle(transaction.cle);
      }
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!montant) {
        alert("Le montant est requis");
        return;
      }
      if (type === 'depense' && !libelle) {
        alert("Le libellé est requis pour une dépense");
        return;
      }

      // Chargement de secours des catégories si la liste est vide
      let availableCategories = categories;
      if (availableCategories.length === 0) {
        const cats = await storageService.getCategories();
        availableCategories = cats.filter(c => c.type === 'depense');
        setCategories(availableCategories);
      }

      const prefix = type === 'recette' ? 'ASI-R' : 'ASI-D';
      const codeComptable = userCode && userCode !== '000' ? userCode : '001';
      const reference = `${prefix} ${cle.trim().toLowerCase()} ${codeComptable}`;

      const transactionId = transaction ? (transaction.id || transaction._id) : Date.now().toString();
      
      // Sélectionner une catégorie par défaut si aucune n'est choisie (pour Recette et Dépense)
      let finalCategorie = categorie;
      if (!finalCategorie) {
        finalCategorie = availableCategories.length > 0 ? availableCategories[0].id : 'Autre';
      }

      const transactionData = {
        id: transactionId,
        type,
        libelle: (type === 'recette' && !libelle) ? 'recette' : libelle,
        montant: parseFloat(montant),
        date,
        categorie: finalCategorie,
        description: description || undefined,
        nomEntreprise: nomEntreprise || undefined,
        cle: cle.trim().toLowerCase(),
        reference,
        comptableCode: codeComptable,
        user: userName || transaction?.user || 'Inconnu',
      };

      if (transaction) {
        await storageService.updateTransaction(transactionId, transactionData);
      } else {
        await storageService.addTransaction(transactionData);
      }

      onSave();
    } catch (error) {
      console.error("Erreur lors de l'enregistrement:", error);
      alert("Une erreur est survenue lors de l'enregistrement. Veuillez vérifier la console pour plus de détails.");
    }
  };

  const prefix = type === 'recette' ? 'ASI-R' : 'ASI-D';
  const codeComptable = userCode || '000';
  const previewReference = `${prefix} ${cle} ${codeComptable}`;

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
        <label className="font-medium text-gray-900 text-sm">Référence</label>
        <input type="text" value={previewReference} disabled className="px-3 py-3 border border-gray-200 rounded-lg text-base bg-gray-50 text-gray-500 font-mono" />
      </div>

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
          <label className="font-medium text-gray-900 text-sm">Description </label>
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
