import type { Tokens } from './types';
import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    Object.assign(config, { sessionUser: localStorage.getItem('user') });
    config.headers.Authorization = 'Bearer ' + token;
  }
  return config;
});

let refreshing: Promise<void> | undefined;

async function refreshSession(refreshToken: string) {
  const { data } = await axios.post<Tokens>(
    '/auth/refresh',
    { refreshToken },
    { baseURL, timeout: 10000 },
  );
  if (localStorage.getItem('refreshToken') !== refreshToken) throw new Error('Session changed');
  localStorage.setItem('token', data.accessToken);
  localStorage.setItem('refreshToken', data.refreshToken);
}

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const request = err.config;
    const token = localStorage.getItem('token');
    const refreshToken = localStorage.getItem('refreshToken');
    if (err.response?.status !== 401 || !request || !token || request.url.startsWith('/auth/'))
      throw err;
    if (request.headers.Authorization !== 'Bearer ' + token) {
      // A parallel request may have already refreshed this session.
      if (request.sessionUser !== localStorage.getItem('user') || request.retried) throw err;
      request.retried = true;
      return api.request(request);
    }
    try {
      if (!refreshToken || request.retried) throw err;
      refreshing ??= refreshSession(refreshToken).finally(() => {
        refreshing = undefined;
      });
      await refreshing;
    } catch (error) {
      if (
        axios.isAxiosError(error) &&
        [400, 401, 403].includes(error.response?.status) &&
        localStorage.getItem('token') === token
      ) {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.assign('/login');
      }
      throw error;
    }
    request.retried = true;
    return api.request(request);
  },
);

export function apiErrorMessage(error: unknown) {
  if (axios.isAxiosError(error) && typeof error.response?.data?.error === 'string')
    return error.response.data.error;
  if (error instanceof Error) return error.message;
  return 'Request failed';
}
