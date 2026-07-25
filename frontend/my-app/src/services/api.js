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

const handleAuthReset = (error) => {
  localStorage.removeItem('dealwear_user');
  localStorage.removeItem('dealwear_user:v1');
  if (globalThis.location.pathname !== '/login') {
    globalThis.location.href = '/login';
  }
  throw error;
};

const isAuthEndpoint = (url) => {
  return url.includes('/auth/login') || url.includes('/auth/reset-password') || url.includes('/auth/verify-2fa');
};

const handleTokenRefresh = async (originalRequest) => {
  originalRequest._retry = true;
  isRefreshing = true;
  try {
    await axios.post(`${api.defaults.baseURL}/auth/refresh`, {}, { withCredentials: true });
    processQueue(null);
    return api(originalRequest);
  } catch (err) {
    processQueue(err);
    return handleAuthReset(err);
  } finally {
    isRefreshing = false;
  }
};

// Request interceptor — attach CSRF token for cross-origin environments
api.interceptors.request.use((config) => {
  const match = /(?:^| )XSRF-TOKEN=([^;]+)/.exec(document.cookie);
  if (match) {
    config.headers['X-XSRF-TOKEN'] = match[2];
  }
  return config;
});

// Response interceptor — handle 401 globally, attempt token refresh via Cookie
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status !== 401 || originalRequest._retry) {
      throw error;
    }

    if (isAuthEndpoint(originalRequest.url)) {
      throw error;
    }

    if (originalRequest.url.includes('/auth/refresh')) {
      return handleAuthReset(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then(() => api(originalRequest));
    }

    return handleTokenRefresh(originalRequest);
  },
);

export default api;
