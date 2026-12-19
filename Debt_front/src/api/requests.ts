import type {
  Credentials,
  Registration,
  Summary,
  NewDebt,
  NewContact,
  PaymentInput,
  User,
  Debt,
  Session,
  Contact,
  Folder,
} from './types';
import { api } from './api';

export async function login(body: Credentials) {
  const { data } = await api.post<Session>('/auth/login', body);
  return data;
}

export async function signup(body: Registration) {
  const { data } = await api.post<Session>('/auth/register', body);
  return data;
}

export async function getSummary() {
  const { data } = await api.get<Summary>('/dashboard/summary');
  return data;
}

export async function getDebts() {
  const { data } = await api.get<Debt[]>('/debts');
  return data;
}

export async function addDebt(body: NewDebt) {
  const { data } = await api.post('/debts', body);
  return data;
}

export async function deleteDebt(id: string) {
  const { data } = await api.delete(`/debts/${id}`);
  return data;
}

export async function addPayment({ id, ...payment }: PaymentInput) {
  const { data } = await api.post(`/debts/${id}/payments`, payment);
  return data;
}

export async function getContacts() {
  const { data } = await api.get<Contact[]>('/contacts');
  return data;
}

export async function addContact(body: NewContact) {
  const { data } = await api.post<Contact>('/contacts', body);
  return data;
}

export async function deleteContact(id: string) {
  const { data } = await api.delete(`/contacts/${id}`);
  return data;
}

export async function getFolders() {
  const { data } = await api.get<Folder[]>('/folders');
  return data;
}

export async function addFolder(body: { name: string }) {
  const { data } = await api.post('/folders', body);
  return data;
}

export async function deleteFolder(id: string) {
  const { data } = await api.delete(`/folders/${id}`);
  return data;
}

export async function getUsers() {
  const { data } = await api.get<User[]>('/users');
  return data;
}

export function saveAuth(data: Session) {
  localStorage.setItem('token', data.accessToken);
  localStorage.setItem('refreshToken', data.refreshToken);
  localStorage.setItem('user', JSON.stringify(data.user));
}

export function getUser(): User | null {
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
