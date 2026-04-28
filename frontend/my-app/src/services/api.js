/**
 * Axios instance with base URL, security interceptors for JWT and automatic token refresh.
 */
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true, // Send HttpOnly cookies
  xsrfCookieName: 'XSRF-TOKEN', // CSRF token cookie name
  xsrfHeaderName: 'X-XSRF-TOKEN' // CSRF token header name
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
      
      if (originalRequest.url.includes('/auth/refresh') || originalRequest.url.includes('/auth/login')) {
         localStorage.removeItem('dealwear_user');
         window.location.href = '/login';
         return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then(() => {
            return api(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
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
        window.location.href = '/login';
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default api;
