import api from './api';
import * as mock from '../mock/data';
import { USE_MOCK, delay, fail, mockUserId } from './helpers';

export const getUsers = async (params = {}) => {
  if (USE_MOCK) {
    let list = mock.users.map(({ password, ...u }) => u);
    if (params.role) list = list.filter((u) => u.role === params.role);
    if (params.search) {
      const s = params.search.toLowerCase();
      list = list.filter((u) => u.name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s));
    }
    return delay({ users: list, total: list.length, page: 1 });
  }
  return (await api.get('/users', { params })).data.data;
};

export const toggleUserStatus = async (id) => {
  if (USE_MOCK) {
    if (id === mockUserId()) return fail('You cannot deactivate your own account');
    const u = mock.users.find((x) => x._id === id);
    u.isActive = !u.isActive;
    return delay({ ...u, password: undefined });
  }
  return (await api.patch(`/users/${id}/status`)).data.data;
};