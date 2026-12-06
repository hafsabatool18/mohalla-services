
import mongoose from 'mongoose';

const citySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'City name is required'],
    trim: true,
    minlength: [2, 'Name is too short'],
    maxlength: [40, 'Name is too long'],
  },

  isActive: {
    type: Boolean,
    default: true
  },

}, { timestamps: true });

// Case-insensitive unique name
citySchema.index(
  { name: 1 },
  {
    unique: true,
    collation: { locale: 'en', strength: 2 }
  }
);

export default mongoose.model('City', citySchema);
