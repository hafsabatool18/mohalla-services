import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const complaintSchema = new mongoose.Schema({
  complainant: { type: ObjectId, ref: 'User', required: true },
  booking: { type: ObjectId, ref: 'Booking' },        // optional
  against: { type: ObjectId, ref: 'User' },           // optional
  subject: { type: String, required: [true, 'Subject is required'], trim: true, maxlength: [100, 'Subject is too long'] },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    minlength: [10, 'Please describe the problem (at least 10 characters)'],
    maxlength: [1000, 'Description is too long'],
  },
  status: {
    type: String,
    enum: { values: ['open', 'in_progress', 'resolved'], message: 'Invalid complaint status' },
    default: 'open',
  },
  resolutionNote: {
    type: String,
    trim: true,
    default: '',
    // resolved karne ke liye note zaroori
    required: [function () { return this.status === 'resolved'; }, 'A resolution note is required to resolve a complaint'],
  },
}, { timestamps: true });

complaintSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Complaint', complaintSchema);