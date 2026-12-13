import User from '../models/user.model.js';
import Provider from '../models/provider.model.js';
import Booking from '../models/booking.model.js';
import Complaint from '../models/complaint.model.js';
import Review from '../models/review.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import { ok } from '../utils/respond.js';
import { BOOKING_POPULATE } from '../utils/populate.js';

export const getStats = asyncHandler(async (req, res) => {
  const [totalCustomers, totalProviders, pendingVerifications, openComplaints, totalReviews, byStatus, recentBookings] =
    await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Provider.countDocuments(),
      Provider.countDocuments({ verificationStatus: 'pending' }),
      Complaint.countDocuments({ status: { $ne: 'resolved' } }),
      Review.countDocuments(),
      Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Booking.find().sort({ createdAt: -1 }).limit(5).populate(BOOKING_POPULATE),
    ]);

  // Turn [{ _id: 'pending', count: 1 }, ...] into { pending: 1, ... }
  const bookingsByStatus = Object.fromEntries(byStatus.map((s) => [s._id, s.count]));
  ok(res, { totalCustomers, totalProviders, pendingVerifications, openComplaints, totalReviews, bookingsByStatus, recentBookings });
});