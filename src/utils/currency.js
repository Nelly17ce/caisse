/**
 * Formate un montant en FCFA
 * @param {number} amount - Le montant à formater
 * @returns {string} Le montant formaté avec le symbole FCFA
 */
export const formatFCFA = (amount) => {
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount) + ' FCFA';
};
