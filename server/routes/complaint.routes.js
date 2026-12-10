import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  updateComplaint,
} from '../controllers/complaint.controller.js';

const router = Router();

router.use(protect);
router.post('/', authorize('customer', 'provider'), createComplaint);
router.get('/my', getMyComplaints);
router.get('/', authorize('admin'), getAllComplaints);
router.patch('/:id', authorize('admin'), updateComplaint);

export default router;