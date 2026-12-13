import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Category name is required'],
    trim: true,
    minlength: [2, 'Name is too short'],
    maxlength: [40, 'Name is too long'],
  },
  isActive: { type: Boolean, default: true },   // Deactivate instead of deleting (soft delete)
}, { timestamps: true });

// Plumber and plumber count as the same name
categorySchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });

export default mongoose.model('Category', categorySchema);