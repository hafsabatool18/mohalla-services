import Complaint from '../models/complaint.model.js';
import Booking from '../models/booking.model.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { ok } from '../utils/respond.js';

const POPULATE = [
  { path: 'complainant', select: 'name' },
  { path: 'against', select: 'name' },
];
const STATUSES = ['open', 'in_progress', 'resolved'];

export const createComplaint = asyncHandler(async (req, res) => {
  const { bookingId, subject, description } = req.body;
  let booking = null;
  let against = null;

  if (bookingId) {
    if (typeof bookingId !== 'string') throw new AppError('Booking not found', 404);
    booking = await Booking.findById(bookingId).populate('provider', 'user');
    if (!booking) throw new AppError('Booking not found', 404);

    const me = String(req.user._id);
    const customerId = String(booking.customer);
    const providerUserId = String(booking.provider.user);
    if (me !== customerId && me !== providerUserId) throw new AppError('This is not your booking', 403);
    against = me === customerId ? providerUserId : customerId; // doosra fareeq
  }

  const complaint = await Complaint.create({
    complainant: req.user._id,
    booking: booking?._id,
    against,
    subject,
    description,
  });
  ok(res, await complaint.populate(POPULATE), 201);
});

export const getMyComplaints = asyncHandler(async (req, res) => {
  const complaints = await Complaint.find({ complainant: req.user._id })
    .sort({ createdAt: -1 })
    .populate(POPULATE);
  ok(res, complaints);
});

export const getAllComplaints = asyncHandler(async (req, res) => {
  const filter = STATUSES.includes(req.query.status) ? { status: req.query.status } : {};
  const complaints = await Complaint.find(filter).sort({ createdAt: -1 }).populate(POPULATE);
  ok(res, complaints);
});

export const updateComplaint = asyncHandler(async (req, res) => {
  const { status, resolutionNote } = req.body;
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) throw new AppError('Complaint not found', 404);

  if (status !== undefined) {
    if (!STATUSES.includes(status)) throw new AppError('Invalid complaint status', 400);
    complaint.status = status;
  }
  if (typeof resolutionNote === 'string') complaint.resolutionNote = resolutionNote;

  await complaint.save(); // The model enforces the resolution note rule when the status is resolved
  ok(res, await complaint.populate(POPULATE));
});