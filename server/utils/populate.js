// populate ke liye ye models registered hone chahiye
import '../models/user.model.js';
import '../models/category.model.js';
import '../models/city.model.js';
import '../models/provider.model.js';

// customer ka naam, provider ki tafseel (CNIC ke baghair)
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