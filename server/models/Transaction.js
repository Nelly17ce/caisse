import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  libelle: {
    type: String,
    required: true,
    trim: true,
  },
  montant: {
    type: Number,
    required: true,
    min: 0,
  },
  type: {
    type: String,
    enum: ['recette', 'depense'],
    required: true,
  },
  categorie: {
    type: String,
    required: true,
    trim: true,
  },
  date: {
    type: Date,
    required: true,
    default: Date.now,
  },
  description: {
    type: String,
    trim: true,
  },
  createdBy: {
    type: String,
    default: 'Compta',
  },
  reference: {
    type: String,
    trim: true,
  },
  comptableCode: {
    type: String,
    trim: true,
  },
  cle: {
    type: String,
    trim: true,
  },
  user: {
    type: String,
    trim: true,
  },
}, {
  timestamps: true,
});

const Transaction = mongoose.model('Transaction', transactionSchema);

export default Transaction;
