import 'dotenv/config';
import connectDB from '../config/db.js';
// These models must be registered for populate to work
import '../models/user.model.js';
import '../models/category.model.js';
import '../models/city.model.js';
import Provider from '../models/provider.model.js';
import Booking from '../models/booking.model.js';
import Review from '../models/review.model.js';

const show = (title, data) => {
  console.log(`\n--- ${title} ---`);
  console.log(JSON.stringify(data, null, 2));
};

const run = async () => {
  await connectDB();

  // 1. WITHOUT populate: only ids
  show('Booking without populate', await Booking.findOne({ status: 'confirmed' }).lean());

  // 2. WITH populate: real data instead of ids (one level deep)
  const booking = await Booking.findOne({ status: 'confirmed' })
    .populate('customer', 'name email')
    .populate({
      path: 'provider',
      select: 'price avgRating',
      populate: [
        { path: 'user', select: 'name' },
        { path: 'category', select: 'name' },
        { path: 'city', select: 'name' },
      ],
    });
  show('Booking with populate', booking);

  // 3. review: customer and provider names
  const review = await Review.findOne()
    .populate('customer', 'name')
    .populate({ path: 'provider', populate: { path: 'user', select: 'name' } });
  show('Review with populate', review);

  process.exit(0);
};

run().catch((err) => { console.error(err); process.exit(1); });