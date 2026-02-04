import Transaction from '../models/Transaction.js';
import ActivityLog from '../models/ActivityLog.js';

export const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find().sort({ date: -1 });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createTransaction = async (req, res) => {
  try {
    const transaction = new Transaction({
      ...req.body,
      createdBy: req.user?.username || 'Compta',
    });
    await transaction.save();

    await ActivityLog.create({
      action: 'TRANSACTION_CREATED',
      details: {
        libelle: transaction.libelle,
        montant: transaction.montant,
        type: transaction.type,
        categorie: transaction.categorie,
      },
      user: req.user?.username || 'Compta',
    });

    res.status(201).json(transaction);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const updateTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction non trouvée' });
    }

    await ActivityLog.create({
      action: 'TRANSACTION_UPDATED',
      details: {
        libelle: transaction.libelle,
        montant: transaction.montant,
        type: transaction.type,
      },
      user: req.user?.username || 'Compta',
    });

    res.json(transaction);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction non trouvée' });
    }

    await Transaction.findByIdAndDelete(req.params.id);

    await ActivityLog.create({
      action: 'TRANSACTION_DELETED',
      details: {
        libelle: transaction.libelle,
        montant: transaction.montant,
      },
      user: req.user?.username || 'Compta',
    });

    res.json({ message: 'Transaction supprimée' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
