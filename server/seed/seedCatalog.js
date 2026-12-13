import Category from '../models/category.model.js';
import City from '../models/city.model.js';
import Provider from '../models/provider.model.js';

const CNIC_IMG = 'https://placehold.co/400x250?text=CNIC';

export default async function seedCatalog({ users }) {
  const cats = await Category.insertMany([
    { name: 'Plumber' }, { name: 'Electrician' }, { name: 'Carpenter' }, { name: 'Painter' },
    { name: 'AC Technician' }, { name: 'Cleaner', isActive: false },
  ]);
  const cities = await City.insertMany([{ name: 'Rawalpindi' }, { name: 'Islamabad' }, { name: 'Lahore' }]);

  // Small helpers to get an id from a name
  const cat = (name) => cats.find((c) => c.name === name)._id;
  const city = (name) => cities.find((c) => c.name === name)._id;

  const [bilal, usman, hina, zubair] = await Provider.create([
    { user: users.bilalU._id, category: cat('Plumber'), city: city('Rawalpindi'), price: 1500,
      description: 'Leaks, pipe fitting, geyser installation', cnicNumber: '37405-1234567-1',
      cnicImage: CNIC_IMG, verificationStatus: 'approved' },
    { user: users.usmanU._id, category: cat('Electrician'), city: city('Islamabad'), price: 2000,
      description: 'House wiring, fans, UPS and lights', cnicNumber: '37405-2345678-2',
      cnicImage: CNIC_IMG, verificationStatus: 'approved' },
    { user: users.hinaU._id, category: cat('Painter'), city: city('Lahore'), price: 1800,
      description: 'Interior and exterior painting', cnicNumber: '35202-3456789-3',
      cnicImage: CNIC_IMG, verificationStatus: 'pending' },
    { user: users.zubairU._id, category: cat('Carpenter'), city: city('Rawalpindi'), price: 2500,
      description: 'Doors, cabinets and furniture repair', cnicNumber: '37405-4567890-4',
      cnicImage: CNIC_IMG, verificationStatus: 'rejected', rejectionReason: 'CNIC image is not clear' },
  ]);

  // The other seed files need these (bookings need providers, trust data needs categories, etc.)
  return { cat, city, bilal, usman, hina, zubair };
}