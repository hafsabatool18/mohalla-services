import api from './api';
import * as mock from '../mock/data';
import { USE_MOCK, delay, fail, mockUser, uid } from './helpers';

const safe = ({ password, ...u }) => u; // Never return the password.

export const loginUser = async (email, password, config) => {
  if (USE_MOCK) {
    const u = mock.users.find((x) => x.email === email.toLowerCase() && x.password === password);
    if (!u) return fail('Invalid email or password');
    if (!u.isActive) return fail('Your account has been deactivated');
    return delay({ token: `mock-${u._id}`, user: safe(u) });
  }
  return (await api.post('/auth/login', { email, password }, config)).data.data;
};

export const registerUser = async (form) => {
  if (USE_MOCK) {
    if (mock.users.some((x) => x.email === form.email.toLowerCase())) return fail('Email already registered');
    const u = { _id: `u${uid()}`, name: form.name, email: form.email.toLowerCase(), password: form.password,
      phone: form.phone, role: 'customer', isActive: true };
    mock.users.push(u);
    return delay({ token: `mock-${u._id}`, user: safe(u) });
  }
  return (await api.post('/auth/register', form)).data.data;
};

export const getMe = async () => {
  if (USE_MOCK) {
    const u = mockUser();
    return u ? delay(safe(u)) : fail('Please login first');
  }
  return (await api.get('/auth/me')).data.data;
};

export const updateProfile = async (body) => {
  if (USE_MOCK) {
    const u = mockUser();
    Object.assign(u, { name: body.name, phone: body.phone });
    return delay(safe(u));
  }
  return (await api.put('/auth/profile', body)).data.data;
};

export const forgotPassword = async (email) =>
  USE_MOCK
    ? delay({ message: 'If this email exists, a reset link has been sent' })
    : (await api.post('/auth/forgot-password', { email })).data;

export const resetPassword = async (token, password) =>
  USE_MOCK
    ? delay({ message: 'Password updated, please login' })
    : (await api.post(`/auth/reset-password/${token}`, { password })).data;
