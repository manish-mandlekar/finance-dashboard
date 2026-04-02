import { Router } from 'express';
import { getSummary } from '../controllers/dashboard.controller';
import { authenticate, requireRole } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { dashboardSummarySchema } from '../schemas/dashboard.schema';

const router = Router();

router.use(authenticate);
// Viewers, Analysts, and Admins can see the dashboard summary
router.get(
  '/summary',
  requireRole(['Viewer', 'Analyst', 'Admin']),
  validate(dashboardSummarySchema),
  getSummary
);

export default router;
