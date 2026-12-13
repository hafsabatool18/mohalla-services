import Review from '../models/review.model.js';
import Booking from '../models/booking.model.js';
import Provider from '../models/provider.model.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import notify from '../utils/notify.js';
import recalculateRating from '../utils/rating.js';
import { ok, okMessage } from '../utils/respond.js';

export const createReview = asyncHandler(async (req, res) => {
  const { bookingId, rating, comment } = req.body;
  if (typeof bookingId !== 'string') throw new AppError('Booking not found', 404);

  const booking = await Booking.findById(bookingId);
  if (!booking) throw new AppError('Booking not found', 404);
  if (String(booking.customer) !== String(req.user._id)) throw new AppError('This is not your booking', 403);
  if (booking.status !== 'confirmed') throw new AppError('You can review only after confirming the job', 400);
  if (await Review.exists({ booking: booking._id })) throw new AppError('You have already reviewed this booking', 409);

  const stars = Number(rating);
  if (rating === undefined || rating === '' || Number.isNaN(stars)) throw new AppError('Rating is required', 400);

  const review = await Review.create({
    booking: booking._id,
    customer: req.user._id,
    provider: booking.provider,
    rating: stars, // The model enforces a whole number from 1 to 5
    comment,
  });
  await recalculateRating(booking.provider);

  const provider = await Provider.findById(booking.provider).select('user');
  await notify(provider.user, `${req.user.name} gave you ${stars} stars`, 'booking', `/bookings/${booking._id}`);
  ok(res, await review.populate('customer', 'name'), 201);
});

export const getProviderReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ provider: req.params.providerId })
    .sort({ createdAt: -1 })
    .populate('customer', 'name');
  ok(res, reviews);
});

// Review of this booking, or data null if there is none (the front end shows the form when it is null)
export const getBookingReview = asyncHandler(async (req, res) => {
  const review = await Review.findOne({ booking: req.params.bookingId }).populate('customer', 'name');
  ok(res, review);
});

// Admin: the front end needs the provider as { _id, name }
export const getAllReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find()
    .sort({ createdAt: -1 })
    .populate('customer', 'name')
    .populate({ path: 'provider', select: 'user', populate: { path: 'user', select: 'name' } });
  const data = reviews.map((r) => {
    const item = r.toObject();
    item.provider = { _id: item.provider?._id, name: item.provider?.user?.name };
    return item;
  });
  ok(res, data);
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new AppError('Review not found', 404);
  await review.deleteOne();
  await recalculateRating(review.provider);
  okMessage(res, 'Review deleted');
});