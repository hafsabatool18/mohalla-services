import Booking from '../models/booking.model.js';

const flow = {
  pending: ['pending'],
  accepted: ['pending', 'accepted'],
  in_progress: ['pending', 'accepted', 'in_progress'],
  completed: ['pending', 'accepted', 'in_progress', 'completed'],
  confirmed: ['pending', 'accepted', 'in_progress', 'completed', 'confirmed'],
};
const hoursAgo = (h) => new Date(Date.now() - h * 3600 * 1000);
const days = (d) => new Date(Date.now() + d * 86400000);

export default async function seedBookings({ users, bilal, usman }) {
  const make = (provider, providerUser, status, problem, address, preferredDate) => {
    const steps = flow[status];
    return Booking.create({
      customer: users.ayesha._id,
      provider: provider._id,
      problem,
      address,
      preferredDate,
      status,
      statusHistory: steps.map((s, i) => ({
        status: s,
        changedBy: s === 'pending' || s === 'confirmed' ? users.ayesha._id : providerUser._id,
        at: hoursAgo((steps.length - i) * 6),
      })),
    });
  };

  const b1 = await make(bilal, users.bilalU, 'pending', 'Kitchen sink pipe leaking', 'Satellite Town, Rawalpindi', days(7));
  const b2 = await make(usman, users.usmanU, 'accepted', 'Bedroom fan not working', 'F-8, Islamabad', days(6));
  const b3 = await make(bilal, users.bilalU, 'in_progress', 'Geyser installation', 'Bahria Town, Rawalpindi', days(3));
  const b4 = await make(bilal, users.bilalU, 'completed', 'Bathroom tap replacement', 'Saddar, Rawalpindi', days(-1));
  const b5 = await make(bilal, users.bilalU, 'confirmed', 'Drain cleaning', 'Chaklala, Rawalpindi', days(-5));
  const b6 = await make(usman, users.usmanU, 'confirmed', 'Wiring repair', 'G-10, Islamabad', days(-8));
  const b7 = await make(bilal, users.bilalU, 'confirmed', 'Pipe leakage under basin', 'Commercial Market, Rawalpindi', days(-10));

  // Member 4 ki seedTrust in bookings ko is tarteeb (index) se leti hai:
  // [0] pending, [1] accepted, [2] in_progress, [3] completed (shikayat),
  // [4] confirmed bina review ke, [5] confirmed (Usman ka review), [6] confirmed (Bilal ka review)
  return [b1, b2, b3, b4, b5, b6, b7];
}