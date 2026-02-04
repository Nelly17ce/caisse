import { activityLogService } from './activityLogService';

const PIECES_KEY = 'compta_pieces_justificatives';
const SANS_PIECE_KEY = 'compta_sans_pieces_justificatives';

export const piecesJustificativesService = {
  // Obtenir toutes les pièces justificatives
  getAllPieces: () => {
    const data = localStorage.getItem(PIECES_KEY);
    return data ? JSON.parse(data) : {};
  },

  // Sauvegarder toutes les pièces justificatives
  saveAllPieces: (pieces) => {
    localStorage.setItem(PIECES_KEY, JSON.stringify(pieces));
  },

  // Obtenir les pièces justificatives d'une transaction
  getPiecesByTransaction: (transactionId) => {
    const allPieces = piecesJustificativesService.getAllPieces();
    return allPieces[transactionId] || [];
  },

  // Ajouter une pièce justificative à une transaction
  addPiece: (transactionId, piece) => {
    const allPieces = piecesJustificativesService.getAllPieces();
    if (!allPieces[transactionId]) {
      allPieces[transactionId] = [];
    }
    allPieces[transactionId].push(piece);
    piecesJustificativesService.saveAllPieces(allPieces);
    activityLogService.addLog(activityLogService.ACTIONS.PIECE_UPLOADED, {
      nom: piece.nom,
      transactionId,
      taille: piece.taille,
    });
  },

  // Supprimer une pièce justificative
  deletePiece: (transactionId, pieceId) => {
    const allPieces = piecesJustificativesService.getAllPieces();
    if (allPieces[transactionId]) {
      const piece = allPieces[transactionId].find(p => p.id === pieceId);
      allPieces[transactionId] = allPieces[transactionId].filter(p => p.id !== pieceId);
      piecesJustificativesService.saveAllPieces(allPieces);
      if (piece) {
        activityLogService.addLog(activityLogService.ACTIONS.PIECE_DELETED, {
          nom: piece.nom,
          transactionId,
        });
      }
    }
  },

  // Supprimer toutes les pièces d'une transaction (lors de la suppression de la transaction)
  deletePiecesByTransaction: (transactionId) => {
    const allPieces = piecesJustificativesService.getAllPieces();
    delete allPieces[transactionId];
    piecesJustificativesService.saveAllPieces(allPieces);
  },

  // Convertir un fichier en base64
  fileToBase64: (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result;
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  },

  // Créer un objet pièce justificative
  createPiece: (file, transactionId) => {
    return {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      transactionId,
      nom: file.name,
      type: file.type,
      taille: file.size,
      dateUpload: new Date().toISOString(),
    };
  },

  // Marquer une transaction comme "sans pièce justificative"
  markAsSansPiece: (transactionId) => {
    const sansPieces = piecesJustificativesService.getSansPieces();
    if (!sansPieces.includes(transactionId)) {
      sansPieces.push(transactionId);
      localStorage.setItem(SANS_PIECE_KEY, JSON.stringify(sansPieces));
      activityLogService.addLog(activityLogService.ACTIONS.PIECE_MARKED_SANS, {
        transactionId,
      });
    }
  },

  // Retirer le marquage "sans pièce justificative"
  unmarkAsSansPiece: (transactionId) => {
    const sansPieces = piecesJustificativesService.getSansPieces();
    const filtered = sansPieces.filter(id => id !== transactionId);
    localStorage.setItem(SANS_PIECE_KEY, JSON.stringify(filtered));
  },

  // Obtenir toutes les transactions marquées comme "sans pièce justificative"
  getSansPieces: () => {
    const data = localStorage.getItem(SANS_PIECE_KEY);
    return data ? JSON.parse(data) : [];
  },

  // Vérifier si une transaction est marquée comme "sans pièce justificative"
  isSansPiece: (transactionId) => {
    const sansPieces = piecesJustificativesService.getSansPieces();
    return sansPieces.includes(transactionId);
  },
};
