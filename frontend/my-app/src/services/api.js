/**
 * Axios instance with base URL, security interceptors for JWT and automatic token refresh.
 */
import axios from 'axios';
import { getCsrfToken } from '../utils/csrf';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true, // Send HttpOnly cookies
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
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
  
  const currentPath = globalThis.location.pathname;
  const protectedRoutes = ['/admin', '/profile', '/saved', '/affiliate'];
  const isProtected = protectedRoutes.some(route => currentPath.startsWith(route));
  
  if (isProtected && currentPath !== '/login') {
    globalThis.location.href = '/login';
  } else {
    // Dispatch event to gracefully clear React state without a hard reload on public pages
    window.dispatchEvent(new Event('auth:unauthorized'));
  }
  
  throw error;
};

const isAuthEndpoint = (url) => {
  return url.includes('/auth/login') || url.includes('/auth/reset-password') || url.includes('/auth/verify-2fa');
};

const attachCsrfHeader = (config) => {
  const method = (config.method || 'get').toLowerCase();
  if (!['post', 'put', 'patch', 'delete'].includes(method)) {
    return config;
  }
  const token = getCsrfToken();
  if (token) {
    config.headers['X-XSRF-TOKEN'] = token;
  }
  return config;
};

const handleTokenRefresh = async (originalRequest) => {
  originalRequest._retry = true;
  isRefreshing = true;
  try {
    await api.post('/auth/refresh', {}, { timeout: 5000 });
    processQueue(null);
    return api(originalRequest);
  } catch (err) {
    processQueue(err);
    return handleAuthReset(err);
  } finally {
    isRefreshing = false;
  }
};

api.interceptors.request.use(attachCsrfHeader);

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
      if (failedQueue.length >= 100) {
        return Promise.reject(new Error("Refresh token queue limit exceeded"));
      }
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then(() => api(originalRequest));
    }

    return handleTokenRefresh(originalRequest);
  },
);

export default api;
