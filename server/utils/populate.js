// These models must be registered for populate to work
import '../models/user.model.js';
import '../models/category.model.js';
import '../models/city.model.js';
import '../models/provider.model.js';

// Customer name and provider details (without CNIC)
export const BOOKING_POPULATE = [
  { path: 'customer', select: 'name' },
  {
    path: 'provider',
    select: '-cnicNumber -cnicImage',
    populate: [
      { path: 'user', select: 'name phone' },
      { path: 'category', select: 'name' },
      { path: 'city', select: 'name' },
    ],
  },
];