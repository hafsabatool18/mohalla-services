import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/user.model.js';
import Category from '../models/category.model.js';
import City from '../models/city.model.js';
import Provider from '../models/provider.model.js';
import Booking from '../models/booking.model.js';
import Review from '../models/review.model.js';
import Complaint from '../models/complaint.model.js';
import Notification from '../models/notification.model.js';
import seedUsers from './seedUsers.js';
import seedCatalog from './seedCatalog.js';
import seedBookings from './seedBookings.js';
import seedTrust from './seedTrust.js';

const models = [User, Category, City, Provider, Booking, Review, Complaint, Notification];

const run = async () => {
  await connectDB();

  // Prevent running the seed on the shared database by mistake
  if (mongoose.connection.name === 'mohalla' && !process.argv.includes('--shared')) {
    console.log('This is the shared database. Run: node seed/seed.js --shared');
    process.exit(1);
  }

  await Promise.all(models.map((M) => M.deleteMany({})));
  console.log('Old data cleared');

  const users = await seedUsers();
  const catalog = await seedCatalog({ users });
  const bookings = await seedBookings({ users, ...catalog });
  await seedTrust({ users, ...catalog, bookings });

  const counts = await Promise.all(models.map(async (M) => `${M.modelName}: ${await M.countDocuments()}`));
  console.log(counts.join(', '));
  console.log('Seed complete');
  process.exit(0);
};

run().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});