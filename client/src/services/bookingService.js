import api from './api';
import * as mock from '../mock/data';
import { USE_MOCK, delay, fail, mockUser, mockUserId, uid } from './helpers';
import { canTransition } from '../utils/bookingStatus';

const myProvider = () => mock.providers.find((p) => p.user._id === mockUserId());
const byStatus = (list, status) => (status ? list.filter((b) => b.status === status) : list);
const newest = (list) => [...list].sort((a, b) => new Date(b.preferredDate) - new Date(a.preferredDate));

export const createBooking = async (body) => {
  if (USE_MOCK) {
    const provider = mock.providers.find((p) => p._id === body.providerId && p.verificationStatus === 'approved');
    if (!provider) return fail('Provider not found');
    if (new Date(body.preferredDate) < new Date()) return fail('Please choose a future date');
    const u = mockUser();
    const b = {
      _id: `b${uid()}`, customer: { _id: u._id, name: u.name }, provider, problem: body.problem, address: body.address,
      preferredDate: body.preferredDate, status: 'pending',
      statusHistory: [{ status: 'pending', changedBy: u._id, at: new Date().toISOString() }],
    };
    mock.bookings.push(b);
    return delay(b);
  }
  return (await api.post('/bookings', body)).data.data;
};

export const getMyBookings = async (status = '') => {
  if (USE_MOCK) {
    return delay(newest(byStatus(mock.bookings.filter((b) => b.customer._id === mockUserId()), status)));
  }
  return (await api.get('/bookings/my', { params: status ? { status } : {} })).data.data;
};

export const getProviderBookings = async (status = '') => {
  if (USE_MOCK) {
    const p = myProvider();
    return delay(newest(byStatus(mock.bookings.filter((b) => b.provider._id === p?._id), status)));
  }
  return (await api.get('/bookings/provider', { params: status ? { status } : {} })).data.data;
};

export const getBookingById = async (id) => {
  if (USE_MOCK) {
    const b = mock.bookings.find((x) => x._id === id);
    if (!b) return fail('Booking not found');
    const u = mockUser();
    const isCustomer = b.customer._id === u._id;
    const isProvider = b.provider.user._id === u._id;
    if (!isCustomer && !isProvider && u.role !== 'admin') return fail('This is not your booking');
    const copy = structuredClone(b);
    // Show the provider's phone number to the customer after acceptance.
    if (isCustomer && ['pending', 'rejected', 'cancelled'].includes(b.status)) delete copy.provider.user.phone;
    return delay(copy);
  }
  return (await api.get(`/bookings/${id}`)).data.data;
};

export const updateBookingStatus = async (id, status, reason = '') => {
  if (USE_MOCK) {
    const b = mock.bookings.find((x) => x._id === id);
    if (!b) return fail('Booking not found');
    const u = mockUser();
    const actor = b.customer._id === u._id ? 'customer' : b.provider.user._id === u._id ? 'provider' : null;
    if (!actor) return fail('This is not your booking');
    if (!canTransition(b.status, status, actor)) return fail(`Cannot change booking from ${b.status} to ${status}`);
    b.status = status;
    if (reason) b.cancelReason = reason;
    b.statusHistory.push({ status, changedBy: u._id, at: new Date().toISOString() });
    return delay(b);
  }
  return (await api.patch(`/bookings/${id}/status`, { status, reason })).data.data;
};

// Admin filters include status, city ID, and a date range.
export const getAllBookings = async (params = {}) => {
  if (USE_MOCK) {
    let list = mock.bookings;
    if (params.status) list = list.filter((b) => b.status === params.status);
    if (params.city) list = list.filter((b) => b.provider.city._id === params.city);
    if (params.from) list = list.filter((b) => new Date(b.preferredDate) >= new Date(params.from));
    if (params.to) list = list.filter((b) => new Date(b.preferredDate) <= new Date(`${params.to}T23:59:59`));
    return delay(newest(list));
  }
  return (await api.get('/bookings/admin/all', { params })).data.data;
};
