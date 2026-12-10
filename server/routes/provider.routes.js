import { Router } from 'express';
import { authLimiter } from '../middleware/rateLimit.js';
import { upload } from '../middleware/upload.js';
import { getProviders, getProviderById, registerProvider } from '../controllers/provider.controller.js';

const router = Router();

router.get('/', getProviders);
router.post('/register', authLimiter, upload.single('cnicImage'), registerProvider); // naam frontend ke fd.append('cnicImage', ...) se match
// PR 3: /me, /me/resubmit, /admin/list, approve, reject yahan aayenge (/:id se pehle)
router.get('/:id', getProviderById);

export default router;