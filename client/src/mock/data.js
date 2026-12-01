export const categories = [
  { _id: 'c1', name: 'Plumber', isActive: true },
  { _id: 'c2', name: 'Electrician', isActive: true },
  { _id: 'c3', name: 'Carpenter', isActive: true },
  { _id: 'c4', name: 'Painter', isActive: true },
  { _id: 'c5', name: 'AC Technician', isActive: true },
  { _id: 'c6', name: 'Cleaner', isActive: false },
];

export const cities = [
  { _id: 'ct1', name: 'Rawalpindi', isActive: true },
  { _id: 'ct2', name: 'Islamabad', isActive: true },
  { _id: 'ct3', name: 'Lahore', isActive: true },
];

export const users = [
  { _id: 'u1', name: 'Admin', email: 'admin@mohalla.pk', password: '123456', phone: '03000000000', role: 'admin', isActive: true },
  { _id: 'u2', name: 'Ayesha Khan', email: 'customer@mohalla.pk', password: '123456', phone: '03001111111', role: 'customer', isActive: true },
  { _id: 'u3', name: 'Bilal Ahmed', email: 'provider@mohalla.pk', password: '123456', phone: '03002222222', role: 'provider', isActive: true },
  { _id: 'u4', name: 'Usman Ali', email: 'usman@mohalla.pk', password: '123456', phone: '03003333333', role: 'provider', isActive: true },
  { _id: 'u5', name: 'Hina Sheikh', email: 'pending@mohalla.pk', password: '123456', phone: '03004444444', role: 'provider', isActive: true },
  { _id: 'u6', name: 'Zubair Raza', email: 'rejected@mohalla.pk', password: '123456', phone: '03005555555', role: 'provider', isActive: true },
  { _id: 'u7', name: 'Kamran Butt', email: 'kamran@mohalla.pk', password: '123456', phone: '03006666666', role: 'customer', isActive: false },
];

const pick = (list, id) => list.find((x) => x._id === id);
const named = (list, id) => ({ _id: id, name: pick(list, id).name });
const person = (id) => {
  const u = pick(users, id);
  return { _id: u._id, name: u.name, phone: u.phone };
};
const CNIC_IMG = 'https://placehold.co/400x250?text=CNIC';

export const providers = [
  { _id: 'p1', user: person('u3'), category: named(categories, 'c1'), city: named(cities, 'ct1'), price: 1500,
    description: 'Leaks, pipe fitting, geyser installation', cnicNumber: '37405-1234567-1', cnicImage: CNIC_IMG,
    verificationStatus: 'approved', avgRating: 4, reviewCount: 1 },
  { _id: 'p2', user: person('u4'), category: named(categories, 'c2'), city: named(cities, 'ct2'), price: 2000,
    description: 'House wiring, fans, UPS and lights', cnicNumber: '37405-2345678-2', cnicImage: CNIC_IMG,
    verificationStatus: 'approved', avgRating: 5, reviewCount: 1 },
  { _id: 'p3', user: person('u5'), category: named(categories, 'c4'), city: named(cities, 'ct3'), price: 1800,
    description: 'Interior and exterior painting', cnicNumber: '35202-3456789-3', cnicImage: CNIC_IMG,
    verificationStatus: 'pending', avgRating: 0, reviewCount: 0 },
  { _id: 'p4', user: person('u6'), category: named(categories, 'c3'), city: named(cities, 'ct1'), price: 2500,
    description: 'Doors, cabinets and furniture repair', cnicNumber: '37405-4567890-4', cnicImage: CNIC_IMG,
    verificationStatus: 'rejected', rejectionReason: 'CNIC image is not clear', avgRating: 0, reviewCount: 0 },
];

const flow = {
  pending: ['pending'],
  accepted: ['pending', 'accepted'],
  in_progress: ['pending', 'accepted', 'in_progress'],
  completed: ['pending', 'accepted', 'in_progress', 'completed'],
  confirmed: ['pending', 'accepted', 'in_progress', 'completed', 'confirmed'],
};
const booking = (id, prov, status, problem, address, preferredDate) => ({
  _id: id, customer: { _id: 'u2', name: 'Ayesha Khan' }, provider: prov, problem, address, preferredDate, status,
  statusHistory: flow[status].map((s, i) => ({
    status: s, changedBy: ['pending', 'confirmed'].includes(s) ? 'u2' : prov.user._id, at: `2026-11-2${i}T10:00:00Z`,
  })),
});

export const bookings = [
  booking('b1', providers[0], 'pending', 'Kitchen sink pipe leaking', 'Satellite Town, Rawalpindi', '2026-12-10T10:00:00Z'),
  booking('b2', providers[1], 'accepted', 'Bedroom fan not working', 'F-8, Islamabad', '2026-12-09T15:00:00Z'),
  booking('b3', providers[0], 'in_progress', 'Geyser installation', 'Bahria Town, Rawalpindi', '2026-12-05T11:00:00Z'),
  booking('b4', providers[0], 'completed', 'Bathroom tap replacement', 'Saddar, Rawalpindi', '2026-12-02T12:00:00Z'),
  booking('b5', providers[0], 'confirmed', 'Drain cleaning', 'Chaklala, Rawalpindi', '2026-11-25T09:00:00Z'),
  booking('b6', providers[1], 'confirmed', 'Wiring repair', 'G-10, Islamabad', '2026-11-22T14:00:00Z'),
  booking('b7', providers[0], 'confirmed', 'Pipe leakage under basin', 'Commercial Market, Rawalpindi', '2026-11-20T10:00:00Z'),
];

export const reviews = [
  { _id: 'r1', booking: 'b6', customer: { _id: 'u2', name: 'Ayesha Khan' }, provider: 'p2', rating: 5,
    comment: 'Very professional and on time', createdAt: '2026-11-26T12:00:00Z' },
  { _id: 'r2', booking: 'b7', customer: { _id: 'u2', name: 'Ayesha Khan' }, provider: 'p1', rating: 4,
    comment: 'Fixed the leak quickly', createdAt: '2026-11-27T10:00:00Z' },
];

export const complaints = [
  { _id: 'cp1', complainant: { _id: 'u2', name: 'Ayesha Khan' }, booking: 'b4', against: { _id: 'u3', name: 'Bilal Ahmed' },
    subject: 'Provider arrived late', description: 'The provider reached two hours after the agreed time.',
    status: 'open', resolutionNote: '', createdAt: '2026-11-27T09:00:00Z' },
];

export const notifications = [
  { _id: 'n1', user: 'u3', message: 'New booking request from Ayesha Khan', type: 'booking', link: '/bookings/b1', isRead: false, createdAt: '2026-11-28T09:00:00Z' },
  { _id: 'n2', user: 'u2', message: 'Your booking has been accepted', type: 'booking', link: '/bookings/b2', isRead: false, createdAt: '2026-11-28T08:00:00Z' },
  { _id: 'n3', user: 'u1', message: 'New provider Hina Sheikh is waiting for verification', type: 'verification', link: '/admin/providers', isRead: false, createdAt: '2026-11-27T18:00:00Z' },
  { _id: 'n4', user: 'u2', message: 'Your job is completed. Please confirm', type: 'booking', link: '/bookings/b4', isRead: true, createdAt: '2026-11-26T18:00:00Z' },
];