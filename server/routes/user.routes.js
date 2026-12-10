import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { getUsers, toggleUserStatus } from '../controllers/user.controller.js';

const router = Router();

router.use(protect, authorize('admin')); // is file ke saare routes sirf admin ke
router.get('/', getUsers);
router.patch('/:id/status', toggleUserStatus);

export default router;
