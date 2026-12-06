import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name is too short'],
    maxlength: [60, 'Name is too long'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[^@ ]+@[^@ ]+[.][^@ ]+$/, 'Please enter a valid email'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false,
  },
  phone: {
    type: String,
    required: [true, 'Phone is required'],
    match: [/^03[0-9]{9}$/, 'Phone must be like 03001234567'],
  },
  role: {
    type: String,
    enum: { values: ['customer', 'provider', 'admin'], message: 'Invalid role' },
    default: 'customer',
  },
  isActive: { type: Boolean, default: true },
  resetToken: { type: String, select: false },
  resetTokenExpiry: { type: Date, select: false },
}, { timestamps: true });

// save se pehle password hash karo (sirf tab jab password badla ho)
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// login ke waqt: entered password ka hash se muqabla
userSchema.methods.matchPassword = function (entered) {
  return bcrypt.compare(entered, this.password);
};

// response mein kabhi password ya reset token nahi jayega
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.resetToken;
    delete ret.resetTokenExpiry;
    return ret;
  },
});

export default mongoose.model('User', userSchema);

