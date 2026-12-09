import mongoose from 'mongoose';
import Review from '../models/review.model.js';
import Provider from '../models/provider.model.js';

export default async function recalculateRating(providerId) {
  const [stats] = await Review.aggregate([
    { $match: { provider: new mongoose.Types.ObjectId(providerId) } },
    { $group: { _id: '$provider', count: { $sum: 1 }, avg: { $avg: '$rating' } } },
  ]);
  await Provider.findByIdAndUpdate(providerId, {
    reviewCount: stats ? stats.count : 0,
    avgRating: stats ? Math.round(stats.avg * 10) / 10 : 0,
  });
}