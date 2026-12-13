import Booking from '../models/booking.model.js';
import Provider from '../models/provider.model.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import notify from '../utils/notify.js';
import { ok } from '../utils/respond.js';
import { BOOKING_POPULATE } from '../utils/populate.js';
import { STATUSES, canTransition } from '../utils/booking.status.js';

const loadBooking = (id) => Booking.findById(id).populate(BOOKING_POPULATE);
const sameId = (a, b) => String(a) === String(b);
const statusFilter = (status) => (STATUSES.includes(status) ? { status } : {});

// Message sent to the other person when the status changes
const MESSAGES = {
  accepted: () => 'Your booking has been accepted',
  rejected: () => 'Your booking was rejected',
  in_progress: () => 'The provider has started your job',
  completed: () => 'Your job is completed. Please confirm',
  confirmed: (name) => `${name} confirmed the job`,
  cancelled: (name) => `${name} cancelled the booking`,
};

export const createBooking = asyncHandler(async (req, res) => {
  const { providerId, problem, address, preferredDate } = req.body;
  if (typeof providerId !== 'string') throw new AppError('Provider not found', 404);

  // Only an approved provider with an active user can be booked
  const provider = await Provider.findOne({ _id: providerId, verificationStatus: 'approved' }).populate('user', 'isActive');
  if (!provider || !provider.user?.isActive) throw new AppError('Provider not found', 404);

  const date = new Date(preferredDate);
  if (!preferredDate || Number.isNaN(date.getTime())) throw new AppError('Preferred date is required', 400);
  if (date < new Date()) throw new AppError('Please choose a future date', 400);

  const booking = await Booking.create({
    customer: req.user._id,
    provider: provider._id,
    problem,
    address,
    preferredDate: date,
    statusHistory: [{ status: 'pending', changedBy: req.user._id }],
  });
  await notify(provider.user._id, `New booking request from ${req.user.name}`, 'booking', `/bookings/${booking._id}`);
  ok(res, await loadBooking(booking._id), 201);
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ customer: req.user._id, ...statusFilter(req.query.status) })
    .sort({ preferredDate: -1 })
    .populate(BOOKING_POPULATE);
  ok(res, bookings);
});

export const getProviderBookings = asyncHandler(async (req, res) => {
  const provider = await Provider.findOne({ user: req.user._id }).select('_id');
  if (!provider) return ok(res, []);
  const bookings = await Booking.find({ provider: provider._id, ...statusFilter(req.query.status) })
    .sort({ preferredDate: -1 })
    .populate(BOOKING_POPULATE);
  ok(res, bookings);
});

export const getBookingById = asyncHandler(async (req, res) => {
  const booking = await loadBooking(req.params.id);
  if (!booking) throw new AppError('Booking not found', 404);

  const isCustomer = sameId(booking.customer._id, req.user._id);
  const isProvider = sameId(booking.provider.user._id, req.user._id);
  if (!isCustomer && !isProvider && req.user.role !== 'admin') throw new AppError('This is not your booking', 403);

  const data = booking.toObject();
  // The customer sees the provider's phone only after the provider accepts
  if (isCustomer && ['pending', 'rejected', 'cancelled'].includes(booking.status)) delete data.provider.user.phone;
  ok(res, data);
});

export const updateBookingStatus = asyncHandler(async (req, res) => {
  const { status, reason } = req.body;
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new AppError('Booking not found', 404);

  const provider = await Provider.findById(booking.provider).select('user');
  let actor = null;
  if (sameId(booking.customer, req.user._id)) actor = 'customer';
  else if (sameId(provider.user, req.user._id)) actor = 'provider';
  if (!actor) throw new AppError('This is not your booking', 403);

  if (!canTransition(booking.status, status, actor)) {
    throw new AppError(`Cannot change booking from ${booking.status} to ${status}`, 400);
  }

  const changes = { status };
  if (reason) changes.cancelReason = String(reason).trim().slice(0, 300);

  // The old status is part of the filter: if someone changed it meanwhile, nothing is updated
  const updated = await Booking.findOneAndUpdate(
    { _id: booking._id, status: booking.status },
    { $set: changes, $push: { statusHistory: { status, changedBy: req.user._id } } },
    { returnDocument: 'after', runValidators: true }
  );
  if (!updated) throw new AppError('Booking was just updated, please refresh', 409);

  const otherUser = actor === 'customer' ? provider.user : booking.customer;
  await notify(otherUser, MESSAGES[status](req.user.name), 'booking', `/bookings/${booking._id}`);
  ok(res, await loadBooking(booking._id));
});

// Admin: filters are status, city (id), from and to (dates)
export const getAllBookings = asyncHandler(async (req, res) => {
  const { status, city, from, to } = req.query;
  const filter = { ...statusFilter(status) };

  if (typeof city === 'string' && city) {
    filter.provider = { $in: await Provider.distinct('_id', { city }) };
  }
  const range = {};
  const fromDate = from ? new Date(from) : null;
  const toDate = to ? new Date(`${to}T23:59:59`) : null;
  if (fromDate && !Number.isNaN(fromDate.getTime())) range.$gte = fromDate;
  if (toDate && !Number.isNaN(toDate.getTime())) range.$lte = toDate;
  if (Object.keys(range).length) filter.preferredDate = range;

  const bookings = await Booking.find(filter).sort({ preferredDate: -1 }).populate(BOOKING_POPULATE);
  ok(res, bookings);
});