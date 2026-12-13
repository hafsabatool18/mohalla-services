import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { getUsers, toggleUserStatus } from '../controllers/user.controller.js';

const router = Router();

router.use(protect, authorize('admin')); // Every route in this file is admin only
router.get('/', getUsers);
router.patch('/:id/status', toggleUserStatus);

export default router;
