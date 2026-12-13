import mongoose from 'mongoose';
import { STATUSES } from '../utils/booking.status.js';

const { ObjectId } = mongoose.Schema.Types;

// Record of every change: the new status, who changed it, and when
const historySchema = new mongoose.Schema({
  status: { type: String, enum: STATUSES, required: true },
  changedBy: { type: ObjectId, ref: 'User', required: true },
  at: { type: Date, default: Date.now },
}, { _id: false });

const bookingSchema = new mongoose.Schema({
  customer: { type: ObjectId, ref: 'User', required: true },
  provider: { type: ObjectId, ref: 'Provider', required: true },
  problem: {
    type: String,
    required: [true, 'Problem details are required'],
    trim: true,
    minlength: [10, 'Please describe the problem (at least 10 characters)'],
    maxlength: [1000, 'Problem description is too long'],
  },
  address: { type: String, required: [true, 'Address is required'], trim: true, maxlength: [200, 'Address is too long'] },
  preferredDate: { type: Date, required: [true, 'Preferred date is required'] },
  status: { type: String, enum: { values: STATUSES, message: 'Invalid booking status' }, default: 'pending' },
  cancelReason: { type: String, trim: true, maxlength: [300, 'Reason is too long'] },
  statusHistory: [historySchema],
}, { timestamps: true });

bookingSchema.index({ customer: 1, preferredDate: -1 });   // My bookings
bookingSchema.index({ provider: 1, status: 1 });       // Provider dashboard

export default mongoose.model('Booking', bookingSchema);