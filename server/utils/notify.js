import Notification from '../models/notification.model.js';

export default async function notify(userId, message, type, link) {
  try {
    await Notification.create({ user: userId, message, type, link });
  } catch (err) {
    console.error('Notification failed:', err.message);
  }
}