import { Router } from 'express';
import { getDbStateLabel } from '../config/db.js';
import authRoutes from './auth.routes.js';
import boardRoutes from './board.routes.js';
import taskRoutes from './task.routes.js';
import commentRoutes from './comment.routes.js';
import analyticsRoutes from './analytics.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    status: 'ok',
    service: 'taskflow-api',
    database: getDbStateLabel(),
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/boards', boardRoutes);
router.use('/tasks', taskRoutes);
router.use('/comments', commentRoutes);
router.use('/analytics', analyticsRoutes);

export default router;
