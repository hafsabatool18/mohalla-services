import { Router } from 'express';
import { protect, authorize, optionalAuth } from '../middleware/auth.js';
import Category from '../models/category.model.js';
import { makeNamedController } from '../controllers/named.controller.js';

const { list, create, toggle } = makeNamedController(Category, 'Category');
const router = Router();

router.get('/', optionalAuth, list);
router.post('/', protect, authorize('admin'), create);
router.patch('/:id/status', protect, authorize('admin'), toggle);

export default router;