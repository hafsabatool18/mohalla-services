import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/user.model.js';
import Category from '../models/category.model.js';
import Provider from '../models/provider.model.js';
import Booking from '../models/booking.model.js';
import Review from '../models/review.model.js';
import Complaint from '../models/complaint.model.js';
import Notification from '../models/notification.model.js';

const id = () => new mongoose.Types.ObjectId();
let passed = 0;
let failed = 0;
const ok = (label) => { passed += 1; console.log(`PASS  ${label}`); };
const bad = (label, why) => { failed += 1; console.log(`FAIL  ${label}: ${why}`); };

// theek data accept hona chahiye
const accept = async (label, doc) => {
  try { await doc.validate(); ok(label); } catch (err) { bad(label, err.message); }
};
// Wrong data must be rejected, and on this exact field
const reject = async (label, doc, field) => {
  try {
    await doc.validate();
    bad(label, 'bad data was accepted');
  } catch (err) {
    if (err.errors && err.errors[field]) ok(label);
    else bad(label, `rejected, but not on field ${field}`);
  }
};

const user = { name: 'Test User', email: 'test@example.com', password: 'secret1', phone: '03001234567' };
const provider = { user: id(), category: id(), city: id(), price: 1000, cnicNumber: '12345-1234567-1', cnicImage: 'http://x.pk/c.png' };
const booking = { customer: id(), provider: id(), problem: 'Kitchen sink is leaking badly', address: 'Street 5', preferredDate: new Date() };
const review = { booking: id(), customer: id(), provider: id(), rating: 4 };

const run = async () => {
  await accept('user: valid', new User(user));
  await reject('user: wrong role', new User({ ...user, role: 'boss' }), 'role');
  await reject('user: bad email', new User({ ...user, email: 'not-an-email' }), 'email');
  await reject('user: short password', new User({ ...user, password: '123' }), 'password');
  await reject('user: bad phone', new User({ ...user, phone: '12345' }), 'phone');
  await reject('user: missing name', new User({ ...user, name: '' }), 'name');

  await reject('category: missing name', new Category({}), 'name');

  await accept('provider: valid', new Provider(provider));
  await reject('provider: bad CNIC', new Provider({ ...provider, cnicNumber: '123' }), 'cnicNumber');
  await reject('provider: price 0', new Provider({ ...provider, price: 0 }), 'price');
  await reject('provider: bad status', new Provider({ ...provider, verificationStatus: 'maybe' }), 'verificationStatus');

  await accept('booking: valid', new Booking(booking));
  await reject('booking: bad status', new Booking({ ...booking, status: 'flying' }), 'status');
  await reject('booking: too short problem', new Booking({ ...booking, problem: 'leak' }), 'problem');

  await accept('review: valid', new Review(review));
  await reject('review: rating 7', new Review({ ...review, rating: 7 }), 'rating');
  await reject('review: rating 2.5', new Review({ ...review, rating: 2.5 }), 'rating');

  await reject('complaint: missing subject', new Complaint({ complainant: id(), description: 'Some long description' }), 'subject');
  await reject('notification: bad type', new Notification({ user: id(), message: 'Hi', type: 'sms' }), 'type');

  // From here on the database is touched
  await connectDB();
  await User.init();                                     // Make sure the unique index exists
  await User.deleteMany({ email: 'dup@example.com' });
  await User.create({ ...user, email: 'dup@example.com' });
  try {
    await User.create({ ...user, email: 'DUP@example.com' });   // Same email once lowercased
    bad('user: duplicate email', 'second user with same email was saved');
  } catch (err) {
    if (err.code === 11000) ok('user: duplicate email rejected'); else bad('user: duplicate email', err.message);
  }
  const saved = await User.findOne({ email: 'dup@example.com' }).select('+password');
  if (saved.password !== user.password && saved.password.startsWith('$2')) ok('user: password is stored hashed');
  else bad('user: password hash', 'password is not hashed');
  await User.deleteMany({ email: 'dup@example.com' });

  console.log(`${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
};

run().catch((err) => { console.error(err); process.exit(1); });
