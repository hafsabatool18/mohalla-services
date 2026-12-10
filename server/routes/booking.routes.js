import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  createBooking,
  getMyBookings,
  getProviderBookings,
  getBookingById,
  updateBookingStatus,
  getAllBookings,
} from '../controllers/booking.controller.js';

const router = Router();

router.use(protect); // is file ke saare routes ke liye login zaroori
router.post('/', authorize('customer'), createBooking);
router.get('/my', authorize('customer'), getMyBookings);
router.get('/provider', authorize('provider'), getProviderBookings);
router.get('/admin/all', authorize('admin'), getAllBookings);
router.get('/:id', getBookingById);
router.patch('/:id/status', updateBookingStatus);

export default router;