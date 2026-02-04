import express from 'express';
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from '../controllers/transactionController.js';
import { authenticateUser } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateUser, getTransactions);
router.post('/', authenticateUser, createTransaction);
router.put('/:id', authenticateUser, updateTransaction);
router.delete('/:id', authenticateUser, deleteTransaction);

export default router;
