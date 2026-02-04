import { piecesJustificativesService } from './piecesJustificativesService';
import { activityLogService } from './activityLogService';

const TRANSACTIONS_KEY = 'compta_transactions';
const CATEGORIES_KEY = 'compta_categories';

export const storageService = {
  // Transactions
  getTransactions: () => {
    const data = localStorage.getItem(TRANSACTIONS_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveTransactions: (transactions) => {
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
  },

  addTransaction: (transaction) => {
    const transactions = storageService.getTransactions();
    transactions.push(transaction);
    storageService.saveTransactions(transactions);
    activityLogService.addLog(activityLogService.ACTIONS.TRANSACTION_CREATED, {
      libelle: transaction.libelle,
      montant: transaction.montant,
      type: transaction.type,
      categorie: transaction.categorie,
      reference: transaction.reference,
    });
  },

  updateTransaction: (id, updatedTransaction) => {
    const transactions = storageService.getTransactions();
    const index = transactions.findIndex(t => t.id === id);
    if (index !== -1) {
      const oldTransaction = transactions[index];
      transactions[index] = { ...transactions[index], ...updatedTransaction };
      storageService.saveTransactions(transactions);
      activityLogService.addLog(activityLogService.ACTIONS.TRANSACTION_UPDATED, {
        libelle: updatedTransaction.libelle || oldTransaction.libelle,
        montant: updatedTransaction.montant || oldTransaction.montant,
        type: updatedTransaction.type || oldTransaction.type,
        reference: updatedTransaction.reference || oldTransaction.reference,
      });
    }
  },

  deleteTransaction: (id) => {
    const transactions = storageService.getTransactions();
    const transaction = transactions.find(t => t.id === id);
    const filtered = transactions.filter(t => t.id !== id);
    storageService.saveTransactions(filtered);
    
    // Supprimer aussi les pièces justificatives associées
    piecesJustificativesService.deletePiecesByTransaction(id);
    
    if (transaction) {
      activityLogService.addLog(activityLogService.ACTIONS.TRANSACTION_DELETED, {
        libelle: transaction.libelle,
        montant: transaction.montant,
        type: transaction.type,
      });
    }
  },

  // Catégories essentielles par défaut (uniquement dépenses avec couleurs bleues)
  getDefaultCategories: () => {
    return [
      { id: '1', nom: ' Fournitures', type: 'depense', couleur: '#5DADE2' },
      { id: '2', nom: 'Loyer ', type: 'depense', couleur: '#3498DB' },
      { id: '3', nom: 'Services', type: 'depense', couleur: '#2980B9' },
      { id: '4', nom: 'Transport / Carburant', type: 'depense', couleur: '#1F618D' },
      { id: '5', nom: 'Alimentation / Restauration', type: 'depense', couleur: '#85C1E9' },
      { id: '6', nom: 'Santé ', type: 'depense', couleur: '#AED6F1' },
      { id: '7', nom: ' Formation', type: 'depense', couleur: '#5499C7' },
      { id: '8', nom: 'Communication ', type: 'depense', couleur: '#2874A6' },
      { id: '9', nom: 'Électricité / Eau / Gaz', type: 'depense', couleur: '#1B4F72' },
      { id: '10', nom: 'Assurance', type: 'depense', couleur: '#154360' },
      { id: '11', nom: 'Entretien / Réparation', type: 'depense', couleur: '#85C1E9' },
      { id: '12', nom: 'Frais bancaires', type: 'depense', couleur: '#AED6F1' },
      { id: '13', nom: 'Impôts / Taxes', type: 'depense', couleur: '#5499C7' },
      { id: '14', nom: 'Marketing / Publicité', type: 'depense', couleur: '#2874A6' },
      { id: '15', nom: 'Salaire / Personnel', type: 'depense', couleur: '#1B4F72' },
      { id: '16', nom: 'Autres dépenses', type: 'depense', couleur: '#154360' },
    ];
  },

  // Catégories
  getCategories: () => {
    const data = localStorage.getItem(CATEGORIES_KEY);
    const defaultCategories = storageService.getDefaultCategories();

    const normalizeNom = (nom) =>
      String(nom ?? '')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ');

    const mergeWithDefaults = (existing) => {
      // Garder uniquement des catégories de dépenses et forcer une couleur bleue (via defaults quand possible)
      const byId = new Map();
      const byNom = new Map();

      for (const c of existing) {
        if (!c || typeof c !== 'object') continue;
        if (c.type !== 'depense') continue;

        const cleaned = {
          id: String(c.id ?? ''),
          nom: String(c.nom ?? '').trim(),
          type: 'depense',
          couleur: String(c.couleur ?? '') || '#5DADE2',
        };
        if (!cleaned.id || !cleaned.nom) continue;

        byId.set(cleaned.id, cleaned);
        byNom.set(normalizeNom(cleaned.nom), cleaned);
      }

      // Ajouter les catégories par défaut manquantes + synchroniser couleur/id connus
      for (const def of defaultCategories) {
        const existingById = byId.get(def.id);
        if (existingById) {
          // Forcer type + couleur bleu (celle du default)
          existingById.type = 'depense';
          existingById.couleur = def.couleur;
          continue;
        }

        const keyNom = normalizeNom(def.nom);
        const existingByNom = byNom.get(keyNom);
        if (existingByNom) {
          // Si même nom mais id différent, on garde l'existant mais on force la couleur du default
          existingByNom.type = 'depense';
          existingByNom.couleur = def.couleur;
          continue;
        }

        byId.set(def.id, { ...def });
        byNom.set(keyNom, byId.get(def.id));
      }

      const merged = Array.from(byId.values()).sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
      return merged;
    };

    if (data) {
      try {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const merged = mergeWithDefaults(parsed);
          storageService.saveCategories(merged);
          return merged;
        }
      } catch {
        // ignore -> fallback defaults
      }
    }

    // Initialiser avec les catégories essentielles par défaut
    storageService.saveCategories(defaultCategories);
    return defaultCategories;
  },

  saveCategories: (categories) => {
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
    // Note: Les mises à jour de catégories individuelles sont gérées dans CategorieManager
  },

  addCategorie: (categorie) => {
    const categories = storageService.getCategories();
    categories.push(categorie);
    storageService.saveCategories(categories);
    activityLogService.addLog(activityLogService.ACTIONS.CATEGORIE_CREATED, {
      nom: categorie.nom,
      couleur: categorie.couleur,
    });
  },

  deleteCategorie: (id) => {
    const categories = storageService.getCategories();
    const categorie = categories.find(c => c.id === id);
    const filtered = categories.filter(c => c.id !== id);
    storageService.saveCategories(filtered);
    if (categorie) {
      activityLogService.addLog(activityLogService.ACTIONS.CATEGORIE_DELETED, {
        nom: categorie.nom,
      });
    }
  },
};
