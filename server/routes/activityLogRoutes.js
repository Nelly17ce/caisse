import express from 'express';
import {
  getLogs,
  clearLogs,
} from '../controllers/activityLogController.js';
import { authenticateAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateAdmin, getLogs);
router.delete('/', authenticateAdmin, clearLogs);

export default router;
