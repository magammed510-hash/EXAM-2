import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = 'Bearer ' + token;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const token = localStorage.getItem('token');
    const request = err.config;
    if (
      err.response?.status === 401 &&
      token &&
      request?.headers.Authorization === 'Bearer ' + token &&
      !request.url.startsWith('/auth/')
    ) {
      window.dispatchEvent(new Event('session-expired'));
    }
    throw err;
  },
);

export function apiErrorMessage(error: unknown) {
  if (axios.isAxiosError(error) && typeof error.response?.data?.error === 'string')
    return error.response.data.error;
  if (error instanceof Error) return error.message;
  return 'Request failed';
}
