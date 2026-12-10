import Notification from '../models/notification.model.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { ok, okMessage } from '../utils/respond.js';

export const getNotifications = asyncHandler(async (req, res) => {
  const notes = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
  ok(res, notes);
});

// bell ka badge: frontend ye har 30 second mein poochta hai
export const getUnreadCount = asyncHandler(async (req, res) => {
  const count = await Notification.countDocuments({ user: req.user._id, isRead: false });
  ok(res, { count });
});

export const markRead = asyncHandler(async (req, res) => {
  const note = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id }, // sirf apni notification
    { isRead: true },
    { returnDocument: 'after' }
  );
  if (!note) throw new AppError('Notification not found', 404);
  ok(res, note);
});

export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  okMessage(res, 'All notifications marked as read');
});