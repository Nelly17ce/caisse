import { activityLogService } from './activityLogService';

const PIECES_KEY = 'compta_pieces_justificatives';
const SANS_PIECES_KEY = 'compta_sans_pieces_justificatives';

export const pieceService = {
  getAllPieces: () => {
    const pieces = localStorage.getItem(PIECES_KEY);
    return pieces ? JSON.parse(pieces) : {};
  },

  saveAllPieces: (pieces) => {
    localStorage.setItem(PIECES_KEY, JSON.stringify(pieces));
  },

  getPiecesByTransaction: (transactionId) => {
    return pieceService.getAllPieces()[transactionId] || [];
  },

  addPiece: (transactionId, piece) => {
    const pieces = pieceService.getAllPieces();
    if (!pieces[transactionId]) pieces[transactionId] = [];
    pieces[transactionId].push(piece);
    pieceService.saveAllPieces(pieces);
    activityLogService.addLog('PIECE_UPLOADED', { nom: piece.nom, transactionId, taille: piece.taille });
  },

  deletePiece: (transactionId, pieceId) => {
    const pieces = pieceService.getAllPieces();
    if (pieces[transactionId]) {
      const piece = pieces[transactionId].find(p => p.id === pieceId);
      pieces[transactionId] = pieces[transactionId].filter(p => p.id !== pieceId);
      pieceService.saveAllPieces(pieces);
      if (piece) activityLogService.addLog('PIECE_DELETED', { nom: piece.nom, transactionId });
    }
  },

  deletePiecesByTransaction: (transactionId) => {
    const pieces = pieceService.getAllPieces();
    delete pieces[transactionId];
    pieceService.saveAllPieces(pieces);
  },

  fileToBase64: (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  }),

  createPiece: (file, transactionId) => ({
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    transactionId,
    nom: file.name,
    type: file.type,
    taille: file.size,
    dateUpload: new Date().toISOString()
  }),

  markAsSansPiece: (transactionId) => {
    const list = pieceService.getSansPieces();
    if (!list.includes(transactionId)) {
      list.push(transactionId);
      localStorage.setItem(SANS_PIECES_KEY, JSON.stringify(list));
      activityLogService.addLog('PIECE_MARKED_SANS', { transactionId });
    }
  },

  unmarkAsSansPiece: (transactionId) => {
    const list = pieceService.getSansPieces().filter(id => id !== transactionId);
    localStorage.setItem(SANS_PIECES_KEY, JSON.stringify(list));
  },

  getSansPieces: () => {
    const list = localStorage.getItem(SANS_PIECES_KEY);
    return list ? JSON.parse(list) : [];
  },

  isSansPiece: (transactionId) => {
    return pieceService.getSansPieces().includes(transactionId);
  }
};