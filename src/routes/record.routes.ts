import { Router } from 'express';
import {
  getRecords,
  getRecordById,
  createRecord,
  updateRecord,
  deleteRecord
} from '../controllers/record.controller';
import { authenticate, requireRole } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  createRecordSchema,
  updateRecordSchema,
  getRecordsQuerySchema
} from '../schemas/record.schema';

const router = Router();

// Everyone authenticated can view
router.use(authenticate);

// List and get by ID are allowed for Admin and Analyst
router.get('/', requireRole(['Admin', 'Analyst']), validate(getRecordsQuerySchema), getRecords);
router.get('/:id', requireRole(['Admin', 'Analyst']), getRecordById);

// Create, Update, Delete are only for Admin
router.post('/', requireRole(['Admin']), validate(createRecordSchema), createRecord);
router.patch('/:id', requireRole(['Admin']), validate(updateRecordSchema), updateRecord);
router.delete('/:id', requireRole(['Admin']), deleteRecord);

export default router;
