import express from 'express';
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  emptyDatabase,
} from '../controllers/userController.js';
import { authenticateAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateAdmin, getUsers);
router.post('/', authenticateAdmin, createUser);
router.put('/:id', authenticateAdmin, updateUser);
router.delete('/:id', authenticateAdmin, deleteUser);
router.post('/empty-database', authenticateAdmin, emptyDatabase);

export default router;
