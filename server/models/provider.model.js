import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const providerSchema = new mongoose.Schema({
  user: { type: ObjectId, ref: 'User', required: true, unique: true },
  category: { type: ObjectId, ref: 'Category', required: [true, 'Choose a service'] },
  city: { type: ObjectId, ref: 'City', required: [true, 'Choose a city'] },
  price: { type: Number, required: [true, 'Price is required'], min: [1, 'Price must be at least 1'] },
  description: { type: String, trim: true, maxlength: [500, 'Description is too long'], default: '' },
  cnicNumber: {
    type: String,
    required: [true, 'CNIC number is required'],
    match: [/^[0-9]{5}-[0-9]{7}-[0-9]$/, 'CNIC format: 12345-1234567-1'],
  },
  cnicImage: { type: String, required: [true, 'CNIC image is required'] },   // Cloudinary ka URL (Module 3)
  verificationStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  rejectionReason: { type: String, trim: true },
  avgRating: { type: Number, default: 0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0, min: 0 },
}, { timestamps: true });

// Search aksar category + city + approved par hoti hai, is liye in teeno par index
providerSchema.index({ category: 1, city: 1, verificationStatus: 1 });
export default mongoose.model('Provider', providerSchema);