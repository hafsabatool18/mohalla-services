import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const notificationSchema = new mongoose.Schema({
  user: { type: ObjectId, ref: 'User', required: true },
  message: { type: String, required: [true, 'Message is required'], trim: true, maxlength: [200, 'Message is too long'] },
  type: { type: String, enum: { values: ['booking', 'verification'], message: 'Invalid notification type' } },
  link: { type: String, trim: true },
  isRead: { type: Boolean, default: false },
}, { timestamps: true });

notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });   // Fast unread count for the bell

export default mongoose.model('Notification', notificationSchema);