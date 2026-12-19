import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({ baseURL });

const withToken = (config, token) =>
  token
    ? Object.assign(config, { headers: config.headers.set('Authorization', 'Bearer ' + token) })
    : config;
api.interceptors.request.use((config) => withToken(config, localStorage.getItem('token')));
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    throw err;
  },
);
export const apiErrorMessage = (error) =>
  axios.isAxiosError(error) && error.response?.data?.error
    ? error.response.data.error
    : error.message;
