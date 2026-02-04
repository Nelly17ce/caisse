import PieceJustificative from '../models/PieceJustificative.js';
import ActivityLog from '../models/ActivityLog.js';

export const getPieces = async (req, res) => {
  try {
    const { transactionId } = req.query;
    let query = {};
    
    if (transactionId) {
      query.transactionId = transactionId;
    }

    const pieces = await PieceJustificative.find(query).sort({ dateUpload: -1 });
    res.json(pieces);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createPiece = async (req, res) => {
  try {
    const piece = new PieceJustificative(req.body);
    await piece.save();

    await ActivityLog.create({
      action: 'PIECE_UPLOADED',
      details: {
        transactionId: piece.transactionId,
        nom: piece.nom,
      },
      user: req.user?.username || 'Compta',
    });

    res.status(201).json(piece);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const deletePiece = async (req, res) => {
  try {
    const piece = await PieceJustificative.findById(req.params.id);
    if (!piece) {
      return res.status(404).json({ error: 'Pièce non trouvée' });
    }

    await PieceJustificative.findByIdAndDelete(req.params.id);

    await ActivityLog.create({
      action: 'PIECE_DELETED',
      details: {
        transactionId: piece.transactionId,
        nom: piece.nom,
      },
      user: req.user?.username || 'Compta',
    });

    res.json({ message: 'Pièce supprimée' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const markSansPiece = async (req, res) => {
  try {
    const { transactionId } = req.body;
    
    const piece = await PieceJustificative.findOneAndUpdate(
      { transactionId },
      { sansPiece: true },
      { upsert: true, new: true }
    );

    await ActivityLog.create({
      action: 'PIECE_MARKED_SANS',
      details: { transactionId },
      user: req.user?.username || 'Compta',
    });

    res.json(piece);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
