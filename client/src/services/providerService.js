import api from './api';
import * as mock from '../mock/data';
import { USE_MOCK, delay, fail, mockUserId, uid } from './helpers';

// public API provider ka CNIC aur phone nahi dikhati
const pub = ({ cnicNumber, cnicImage, user, ...p }) => ({ ...p, user: { _id: user._id, name: user.name } });
const userActive = (p) => mock.users.find((u) => u._id === p.user._id)?.isActive;
const visible = (p) => p.verificationStatus === 'approved' && userActive(p);
const myProvider = () => mock.providers.find((p) => p.user._id === mockUserId());

export const getProviders = async (params = {}) => {
  if (USE_MOCK) {
    let list = mock.providers.filter(visible);
    if (params.category) list = list.filter((p) => p.category._id === params.category);
    if (params.city) list = list.filter((p) => p.city._id === params.city);
    if (params.search) {
      const s = params.search.toLowerCase();
      list = list.filter((p) => `${p.user.name} ${p.description}`.toLowerCase().includes(s));
    }
    const sorts = { price_low: (a, b) => a.price - b.price, price_high: (a, b) => b.price - a.price };
    list = [...list].sort(sorts[params.sort] || ((a, b) => b.avgRating - a.avgRating));
    const page = Number(params.page) || 1;
    const limit = 9;
    return delay({ providers: list.slice((page - 1) * limit, page * limit).map(pub), total: list.length, page });
  }
  return (await api.get('/providers', { params })).data.data;
};

export const getProviderById = async (id) => {
  if (USE_MOCK) {
    const p = mock.providers.find((x) => x._id === id);
    return p && visible(p) ? delay(pub(p)) : fail('Provider not found');
  }
  return (await api.get(`/providers/${id}`)).data.data;
};

export const getCategories = async (all = false) =>
  USE_MOCK
    ? delay(all ? mock.categories : mock.categories.filter((c) => c.isActive))
    : (await api.get('/categories', { params: all ? { all: true } : {} })).data.data;

export const getCities = async (all = false) =>
  USE_MOCK
    ? delay(all ? mock.cities : mock.cities.filter((c) => c.isActive))
    : (await api.get('/cities', { params: all ? { all: true } : {} })).data.data;

export const registerProvider = async (fd) => {
  if (USE_MOCK) {
    const f = (k) => fd.get(k);
    if (mock.users.some((u) => u.email === f('email').toLowerCase())) return fail('Email already registered');
    const user = { _id: `u${uid()}`, name: f('name'), email: f('email').toLowerCase(), password: f('password'),
      phone: f('phone'), role: 'provider', isActive: true };
    mock.users.push(user);
    mock.providers.push({
      _id: `p${uid()}`, user: { _id: user._id, name: user.name, phone: user.phone },
      category: mock.categories.find((c) => c._id === f('category')), city: mock.cities.find((c) => c._id === f('city')),
      price: Number(f('price')), description: f('description'), cnicNumber: f('cnicNumber'),
      cnicImage: 'https://placehold.co/400x250?text=CNIC', verificationStatus: 'pending', avgRating: 0, reviewCount: 0,
    });
    const { password, ...safe } = user;
    return delay({ token: `mock-${user._id}`, user: safe });
  }
  return (await api.post('/providers/register', fd)).data.data;   // axios FormData ko khud multipart bana deta hai
};

export const getMyProfile = async () => {
  if (USE_MOCK) {
    const p = myProvider();
    return p ? delay(p) : fail('Provider profile not found');
  }
  return (await api.get('/providers/me')).data.data;
};

export const updateMyProfile = async (body) => {
  if (USE_MOCK) {
    const p = myProvider();
    Object.assign(p, {
      price: Number(body.price), description: body.description,
      category: mock.categories.find((c) => c._id === body.category) || p.category,
      city: mock.cities.find((c) => c._id === body.city) || p.city,
    });
    return delay(p);
  }
  return (await api.put('/providers/me', body)).data.data;
};

export const resubmitProfile = async (fd) => {
  if (USE_MOCK) {
    const p = myProvider();
    p.verificationStatus = 'pending';
    p.rejectionReason = undefined;
    return delay(p);
  }
  return (await api.put('/providers/me/resubmit', fd)).data.data;
};

// admin
export const getProvidersForAdmin = async (status = 'pending') =>
  USE_MOCK
    ? delay(mock.providers.filter((p) => p.verificationStatus === status))
    : (await api.get('/providers/admin/list', { params: { status } })).data.data;

export const approveProvider = async (id) => {
  if (USE_MOCK) {
    const p = mock.providers.find((x) => x._id === id);
    p.verificationStatus = 'approved';
    p.rejectionReason = undefined;
    return delay(p);
  }
  return (await api.patch(`/providers/${id}/approve`)).data.data;
};

export const rejectProvider = async (id, reason) => {
  if (USE_MOCK) {
    const p = mock.providers.find((x) => x._id === id);
    p.verificationStatus = 'rejected';
    p.rejectionReason = reason;
    return delay(p);
  }
  return (await api.patch(`/providers/${id}/reject`, { reason })).data.data;
};

// categories aur cities ek jaise hain: add karna aur active/inactive (delete nahi, taake purana data na toote)
const makeNamed = (path, store) => ({
  create: async (name) => {
    if (USE_MOCK) {
      if (store.some((x) => x.name.toLowerCase() === name.toLowerCase())) return fail('name already exists');
      const item = { _id: uid(), name, isActive: true };
      store.push(item);
      return delay(item);
    }
    return (await api.post(`/${path}`, { name })).data.data;
  },
  toggle: async (id) => {
    if (USE_MOCK) {
      const item = store.find((x) => x._id === id);
      item.isActive = !item.isActive;
      return delay(item);
    }
    return (await api.patch(`/${path}/${id}/status`)).data.data;
  },
});
export const categoryApi = makeNamed('categories', mock.categories);
export const cityApi = makeNamed('cities', mock.cities);