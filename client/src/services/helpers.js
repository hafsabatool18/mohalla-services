import { users } from '../mock/data';

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

// asli API jaisa 300ms intezar, taake loading state bhi test ho
export const delay = (data) => new Promise((resolve) => setTimeout(() => resolve(data), 300));

// asli API jaisa error shape: err.response.data.message
export const fail = (message) => Promise.reject({ response: { data: { message } } });

export const mockUserId = () => localStorage.getItem('token')?.replace('mock-', '');
export const mockUser = () => users.find((u) => u._id === mockUserId());
export const uid = () => Math.random().toString(36).slice(2, 10);