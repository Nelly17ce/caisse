import mongoose from 'mongoose';

const pieceJustificativeSchema = new mongoose.Schema({
  transactionId: {
    type: String,
    required: true,
  },
  nom: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    required: true,
  },
  taille: {
    type: Number,
    required: true,
  },
  data: {
    type: String, // Base64 encoded file
    required: true,
  },
  dateUpload: {
    type: Date,
    default: Date.now,
  },
  sansPiece: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

const PieceJustificative = mongoose.model('PieceJustificative', pieceJustificativeSchema);

export default PieceJustificative;
