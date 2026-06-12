/**
 * Axios instance with base URL, security interceptors for JWT and automatic token refresh.
 */
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true, // Send HttpOnly cookies
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve();
    }
  });
  failedQueue = [];
};

// Response interceptor — handle 401 globally, attempt token refresh via Cookie
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      
      // If the 401 is from login or reset-password, just reject immediately without refreshing
      if (originalRequest.url.includes('/auth/login') || originalRequest.url.includes('/auth/reset-password') || originalRequest.url.includes('/auth/verify-2fa')) {
         throw error;
      }

      if (originalRequest.url.includes('/auth/refresh')) {
         localStorage.removeItem('dealwear_user');
         globalThis.location.href = '/login';
         throw error;
      }

      if (isRefreshing) {
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then(() => {
            return api(originalRequest);
          })
          .catch((err) => {
            throw err;
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Call refresh endpoint. Cookies are sent automatically!
        await axios.post(`${api.defaults.baseURL}/auth/refresh`, {}, { withCredentials: true });

        processQueue(null);
        return api(originalRequest);

      } catch (err) {
        processQueue(err);
        localStorage.removeItem('dealwear_user');
        globalThis.location.href = '/login';
        throw err;
      } finally {
        isRefreshing = false;
      }
    }

    throw error;
  },
);

export default api;
