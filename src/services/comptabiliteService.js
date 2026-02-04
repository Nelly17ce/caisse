import { storageService } from './storageService';
import { startOfMonth, startOfYear, isWithinInterval } from 'date-fns';

export const comptabiliteService = {
  // Calcul du solde
  calculerSolde: (transactions) => {
    const totalRecettes = transactions
      .filter(t => t.type === 'recette')
      .reduce((sum, t) => sum + t.montant, 0);

    const totalDepenses = transactions
      .filter(t => t.type === 'depense')
      .reduce((sum, t) => sum + t.montant, 0);

    return {
      totalRecettes,
      totalDepenses,
      solde: totalRecettes - totalDepenses,
    };
  },

  // Statistiques du mois
  getStatistiquesMois: (transactions) => {
    const maintenant = new Date();
    const debutMois = startOfMonth(maintenant);
    const finMois = new Date(maintenant.getFullYear(), maintenant.getMonth() + 1, 0);

    const transactionsMois = transactions.filter(t => {
      const dateTransaction = new Date(t.date);
      return isWithinInterval(dateTransaction, { start: debutMois, end: finMois });
    });

    const recettesMois = transactionsMois
      .filter(t => t.type === 'recette')
      .reduce((sum, t) => sum + t.montant, 0);

    const depensesMois = transactionsMois
      .filter(t => t.type === 'depense')
      .reduce((sum, t) => sum + t.montant, 0);

    const debutAnnee = startOfYear(maintenant);
    const finAnnee = new Date(maintenant.getFullYear(), 11, 31);

    const transactionsAnnee = transactions.filter(t => {
      const dateTransaction = new Date(t.date);
      return isWithinInterval(dateTransaction, { start: debutAnnee, end: finAnnee });
    });

    const recettesAnnee = transactionsAnnee
      .filter(t => t.type === 'recette')
      .reduce((sum, t) => sum + t.montant, 0);

    const depensesAnnee = transactionsAnnee
      .filter(t => t.type === 'depense')
      .reduce((sum, t) => sum + t.montant, 0);

    return {
      recettesMois,
      depensesMois,
      soldeMois: recettesMois - depensesMois,
      recettesAnnee,
      depensesAnnee,
    };
  },

  filtrerTransactions: (
    transactions,
    type,
    categorie,
    dateDebut,
    dateFin
  ) => {
    let filtered = [...transactions];

    if (type) {
      filtered = filtered.filter(t => t.type === type);
    }

    if (categorie) {
      filtered = filtered.filter(t => t.categorie === categorie);
    }

    if (dateDebut) {
      filtered = filtered.filter(t => t.date >= dateDebut);
    }

    if (dateFin) {
      filtered = filtered.filter(t => t.date <= dateFin);
    }

    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  // Obtenir toutes les transactions
  getAllTransactions: () => {
    return storageService.getTransactions();
  },

  // Obtenir toutes les catégories
  getAllCategories: () => {
    return storageService.getCategories();
  },
};
