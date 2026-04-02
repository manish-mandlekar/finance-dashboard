import { Router } from 'express';
import { getUsers, getUserById, createUser, updateUser } from '../controllers/user.controller';
import { authenticate, requireRole } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createUserSchema, updateUserSchema } from '../schemas/user.schema';

const router = Router();

// Only admin can manage users
router.use(authenticate);
router.use(requireRole(['Admin']));

router.get('/', getUsers);
router.get('/:id', getUserById);
router.post('/', validate(createUserSchema), createUser);
router.patch('/:id', validate(updateUserSchema), updateUser);

export default router;
