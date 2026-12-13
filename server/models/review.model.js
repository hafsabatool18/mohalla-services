import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const reviewSchema = new mongoose.Schema({
  booking: { type: ObjectId, ref: 'Booking', required: true, unique: true },   // ek booking, ek review
  customer: { type: ObjectId, ref: 'User', required: true },
  provider: { type: ObjectId, ref: 'Provider', required: true },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be 1 to 5'],
    max: [5, 'Rating must be 1 to 5'],
    validate: { validator: Number.isInteger, message: 'Rating must be a whole number' },
  },
  comment: { type: String, trim: true, maxlength: [500, 'Comment is too long'], default: '' },
}, { timestamps: true });

reviewSchema.index({ provider: 1, createdAt: -1 });   // Newest reviews of a provider first

export default mongoose.model('Review', reviewSchema);