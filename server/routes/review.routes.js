import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  createReview,
  getProviderReviews,
  getBookingReview,
  getAllReviews,
  deleteReview,
} from '../controllers/review.controller.js';

const router = Router();

router.post('/', protect, authorize('customer'), createReview);
router.get('/provider/:providerId', getProviderReviews); // Public: anyone can see reviews on the provider page
router.get('/booking/:bookingId', protect, getBookingReview);
router.get('/admin/all', protect, authorize('admin'), getAllReviews);
router.delete('/:id', protect, authorize('admin'), deleteReview);

export default router;