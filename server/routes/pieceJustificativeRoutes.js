import express from 'express';
import {
  getPieces,
  createPiece,
  deletePiece,
  markSansPiece,
} from '../controllers/pieceJustificativeController.js';
import { authenticateUser } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateUser, getPieces);
router.post('/', authenticateUser, createPiece);
router.delete('/:id', authenticateUser, deletePiece);
router.post('/sans-piece', authenticateUser, markSansPiece);

export default router;
