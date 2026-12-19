import { api } from './api';

export const login = (body) => api.post('/auth/login', body).then(({ data }) => data);

export const signup = (body) => api.post('/auth/register', body).then(({ data }) => data);

export const getSummary = () => api.get('/dashboard/summary').then(({ data }) => data);

export const getDebts = () => api.get('/debts').then(({ data }) => data);

export const addDebt = (body) => api.post('/debts', body).then(({ data }) => data);

export const deleteDebt = (id) => api.delete(`/debts/${id}`).then(({ data }) => data);

export const addPayment = ({ id, ...payment }) => api.post(`/debts/${id}/payments`, payment).then(({ data }) => data);

export const getContacts = () => api.get('/contacts').then(({ data }) => data);

export const addContact = (body) => api.post('/contacts', body).then(({ data }) => data);

export const deleteContact = (id) => api.delete(`/contacts/${id}`).then(({ data }) => data);

export const getFolders = () => api.get('/folders').then(({ data }) => data);

export const addFolder = (body) => api.post('/folders', body).then(({ data }) => data);

export const deleteFolder = (id) => api.delete(`/folders/${id}`).then(({ data }) => data);

export const getUsers = () => api.get('/users').then(({ data }) => data);

export function saveAuth(data) {
  localStorage.setItem('token', data.accessToken);
  localStorage.setItem('refreshToken', data.refreshToken);
  localStorage.setItem('user', JSON.stringify(data.user));
}

export const getUser = () => JSON.parse(localStorage.getItem('user'));

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
}

export const money = (value) => Number(value).toLocaleString('ru-RU');
