import api from './api';
import * as mock from '../mock/data';
import { USE_MOCK, delay, fail, mockUser, mockUserId, uid } from './helpers';

// provider ki average rating dobara nikalna
const recalc = (providerId) => {
  const p = mock.providers.find((x) => x._id === providerId);
  const mine = mock.reviews.filter((r) => r.provider === providerId);
  p.reviewCount = mine.length;
  p.avgRating = mine.length ? Math.round((mine.reduce((s, r) => s + r.rating, 0) / mine.length) * 10) / 10 : 0;
};
const myNotes = () => mock.notifications.filter((n) => n.user === mockUserId());
const newest = (list) => [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

// ---------- notifications ----------
export const getNotifications = async () =>
  USE_MOCK ? delay(newest(myNotes())) : (await api.get('/notifications')).data.data;

export const getUnreadCount = async () =>
  USE_MOCK ? delay(myNotes().filter((n) => !n.isRead).length) : (await api.get('/notifications/unread-count')).data.data.count;

export const markRead = async (id) => {
  if (USE_MOCK) {
    const n = mock.notifications.find((x) => x._id === id);
    if (n) n.isRead = true;
    return delay(n);
  }
  return (await api.patch(`/notifications/${id}/read`)).data.data;
};

export const markAllRead = async () => {
  if (USE_MOCK) {
    myNotes().forEach((n) => { n.isRead = true; });
    return delay(true);
  }
  return (await api.patch('/notifications/read-all')).data;
};

// ---------- reviews ----------
export const createReview = async ({ bookingId, rating, comment }) => {
  if (USE_MOCK) {
    const b = mock.bookings.find((x) => x._id === bookingId);
    if (!b) return fail('Booking not found');
    if (b.customer._id !== mockUserId()) return fail('This is not your booking');
    if (b.status !== 'confirmed') return fail('You can review only after confirming the job');
    if (mock.reviews.some((r) => r.booking === bookingId)) return fail('You have already reviewed this booking');
    const u = mockUser();
    const review = { _id: `r${uid()}`, booking: bookingId, customer: { _id: u._id, name: u.name },
      provider: b.provider._id, rating: Number(rating), comment, createdAt: new Date().toISOString() };
    mock.reviews.push(review);
    recalc(b.provider._id);
    return delay(review);
  }
  return (await api.post('/reviews', { bookingId, rating, comment })).data.data;
};

export const getProviderReviews = async (providerId) =>
  USE_MOCK
    ? delay(newest(mock.reviews.filter((r) => r.provider === providerId)))
    : (await api.get(`/reviews/provider/${providerId}`)).data.data;

// is booking ka review (nahi hai to null)
export const getBookingReview = async (bookingId) =>
  USE_MOCK
    ? delay(mock.reviews.find((r) => r.booking === bookingId) || null)
    : api.get(`/reviews/booking/${bookingId}`).then((r) => r.data.data).catch(() => null);

// admin
export const getAllReviews = async () => {
  if (USE_MOCK) {
    return delay(newest(mock.reviews).map((r) => {
      const p = mock.providers.find((x) => x._id === r.provider);
      return { ...r, provider: { _id: p._id, name: p.user.name } };
    }));
  }
  return (await api.get('/reviews/admin/all')).data.data;
};

export const deleteReview = async (id) => {
  if (USE_MOCK) {
    const i = mock.reviews.findIndex((r) => r._id === id);
    const [gone] = mock.reviews.splice(i, 1);
    recalc(gone.provider);
    return delay(true);
  }
  return (await api.delete(`/reviews/${id}`)).data;
};

// ---------- complaints ----------
export const createComplaint = async ({ bookingId, subject, description }) => {
  if (USE_MOCK) {
    const u = mockUser();
    const b = bookingId ? mock.bookings.find((x) => x._id === bookingId) : null;
    let against = null;
    if (b) against = u._id === b.customer._id ? { _id: b.provider.user._id, name: b.provider.user.name } : { _id: b.customer._id, name: b.customer.name };
    const c = { _id: `cp${uid()}`, complainant: { _id: u._id, name: u.name }, booking: b?._id, against,
      subject, description, status: 'open', resolutionNote: '', createdAt: new Date().toISOString() };
    mock.complaints.push(c);
    return delay(c);
  }
  return (await api.post('/complaints', { bookingId, subject, description })).data.data;
};

export const getMyComplaints = async () =>
  USE_MOCK
    ? delay(newest(mock.complaints.filter((c) => c.complainant._id === mockUserId())))
    : (await api.get('/complaints/my')).data.data;

export const getAllComplaints = async (status = '') =>
  USE_MOCK
    ? delay(newest(status ? mock.complaints.filter((c) => c.status === status) : mock.complaints))
    : (await api.get('/complaints', { params: status ? { status } : {} })).data.data;

export const updateComplaint = async (id, { status, resolutionNote }) => {
  if (USE_MOCK) {
    const c = mock.complaints.find((x) => x._id === id);
    Object.assign(c, { status, resolutionNote });
    return delay(c);
  }
  return (await api.patch(`/complaints/${id}`, { status, resolutionNote })).data.data;
};

// ---------- admin dashboard ----------
export const getStats = async () => {
  if (USE_MOCK) {
    const bookingsByStatus = {};
    mock.bookings.forEach((b) => { bookingsByStatus[b.status] = (bookingsByStatus[b.status] || 0) + 1; });
    return delay({
      totalCustomers: mock.users.filter((u) => u.role === 'customer').length,
      totalProviders: mock.providers.length,
      pendingVerifications: mock.providers.filter((p) => p.verificationStatus === 'pending').length,
      openComplaints: mock.complaints.filter((c) => c.status !== 'resolved').length,
      totalReviews: mock.reviews.length,
      bookingsByStatus,
      recentBookings: [...mock.bookings].slice(-5).reverse(),
    });
  }
  return (await api.get('/admin/stats')).data.data;
};