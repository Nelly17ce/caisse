import { transactionsAPI, categoriesAPI } from './api';

export const storageService = {
  // Transactions
  getTransactions: async () => {
    try {
      return await transactionsAPI.getAll();
    } catch (error) {
      console.error("Erreur lors du chargement des transactions:", error);
      return [];
    }
  },

  addTransaction: async (transaction) => {
    return await transactionsAPI.create(transaction);
  },

  updateTransaction: async (id, updatedTransaction) => {
    return await transactionsAPI.update(id, updatedTransaction);
  },

  deleteTransaction: async (id) => {
    return await transactionsAPI.delete(id);
  },

  // Catégories
  getCategories: async () => {
    try {
      return await categoriesAPI.getAll();
    } catch (error) {
      console.error("Erreur lors du chargement des catégories:", error);
      return [];
    }
  },

  addCategorie: async (categorie) => {
    return await categoriesAPI.create(categorie);
  },

  deleteCategorie: async (id) => {
    return await categoriesAPI.delete(id);
  },

  // Méthodes conservées pour compatibilité mais vides
  saveCategories: () => {},
  saveTransactions: () => {},
  getDefaultCategories: () => [],
};
