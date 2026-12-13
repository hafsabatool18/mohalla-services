import Review from '../models/review.model.js';
import Complaint from '../models/complaint.model.js';
import Notification from '../models/notification.model.js';

export default async function seedTrust({ users, bilal, usman, bookings }) {
  const completed = bookings[3];
  const usmanJob = bookings[5];
  const bilalJob = bookings[6];

  await Review.create([
    { booking: usmanJob._id, customer: users.ayesha._id, provider: usman._id, rating: 5, comment: 'Very professional and on time' },
    { booking: bilalJob._id, customer: users.ayesha._id, provider: bilal._id, rating: 4, comment: 'Fixed the leak quickly' },
  ]);

  // Fix the provider's average rating and review count
  for (const p of [bilal, usman]) {
    const rs = await Review.find({ provider: p._id });
    p.reviewCount = rs.length;
    p.avgRating = rs.length ? Math.round((rs.reduce((s, r) => s + r.rating, 0) / rs.length) * 10) / 10 : 0;
    await p.save();
  }

  await Complaint.create({
    complainant: users.ayesha._id,
    booking: completed._id,
    against: users.bilalU._id,
    subject: 'Provider arrived late',
    description: 'The provider reached two hours after the agreed time.',
  });

  await Notification.create([
    { user: users.bilalU._id, message: 'New booking request from Ayesha Khan', type: 'booking', link: `/bookings/${bookings[0]._id}` },
    { user: users.ayesha._id, message: 'Your booking has been accepted', type: 'booking', link: `/bookings/${bookings[1]._id}` },
    { user: users.admin._id, message: 'New provider Hina Sheikh is waiting for verification', type: 'verification', link: '/admin/providers' },
    { user: users.ayesha._id, message: 'Your job is completed. Please confirm', type: 'booking', link: `/bookings/${completed._id}`, isRead: true },
  ]);

  return {};
}