import express from 'express';
import { adminLogin, userLogin, logout } from '../controllers/authController.js';
import { authenticateUser } from '../middleware/auth.js';

const router = express.Router();

router.post('/admin/login', adminLogin);
router.post('/login', userLogin);
router.post('/logout', authenticateUser, logout);

export default router;
