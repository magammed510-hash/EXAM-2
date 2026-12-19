import { api } from './api';

export async function login(body) {
  const { data } = await api.post('/auth/login', body);
  return data;
}

export async function signup(body) {
  const { data } = await api.post('/auth/register', body);
  return data;
}

export async function getSummary() {
  const { data } = await api.get('/dashboard/summary');
  return data;
}

export async function getDebts() {
  const { data } = await api.get('/debts');
  return data;
}

export async function addDebt(body) {
  const { data } = await api.post('/debts', body);
  return data;
}

export async function deleteDebt(id) {
  const { data } = await api.delete(`/debts/${id}`);
  return data;
}

export async function addPayment({ id, ...payment }) {
  const { data } = await api.post(`/debts/${id}/payments`, payment);
  return data;
}

export async function getContacts() {
  const { data } = await api.get('/contacts');
  return data;
}

export async function addContact(body) {
  const { data } = await api.post('/contacts', body);
  return data;
}

export async function deleteContact(id) {
  const { data } = await api.delete(`/contacts/${id}`);
  return data;
}

export async function getFolders() {
  const { data } = await api.get('/folders');
  return data;
}

export async function addFolder(body) {
  const { data } = await api.post('/folders', body);
  return data;
}

export async function deleteFolder(id) {
  const { data } = await api.delete(`/folders/${id}`);
  return data;
}

export async function getUsers() {
  const { data } = await api.get('/users');
  return data;
}

export function saveAuth(data) {
  localStorage.setItem('token', data.accessToken);
  localStorage.setItem('refreshToken', data.refreshToken);
  localStorage.setItem('user', JSON.stringify(data.user));
}

export function getUser() {
  return JSON.parse(localStorage.getItem('user'));
}

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
}

export function money(value) {
  return Number(value).toLocaleString('ru-RU');
}
