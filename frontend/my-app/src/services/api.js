/**
 * Axios instance with base URL, security interceptors for JWT and automatic token refresh.
 */
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

let isRefreshing = false;
let failedQueue = [];

// Helper to accumulate failed requests while refreshing
const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Request interceptor — attach JWT access token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('dealwear_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor — handle 401 globally, attempt token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Wait! Check if it's a 401 error and wasn't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      
      // Prevent infinite loops if the refresh token route itself returns 401
      if (originalRequest.url.includes('/auth/refresh')) {
         localStorage.removeItem('dealwear_token');
         localStorage.removeItem('dealwear_refresh_token');
         localStorage.removeItem('dealwear_user');
         window.location.href = '/login';
         return Promise.reject(error);
      }

      if (isRefreshing) {
        // If already refreshing, wait in the queue
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem('dealwear_refresh_token');
        if (!refreshToken) throw new Error('No refresh token available');

        // Note: Change to your actual refresh token endpoint
        const res = await axios.post(`${api.defaults.baseURL}/auth/refresh`, {
          refreshToken: refreshToken,
        });

        const newToken = res.data.token;
        const newRefreshToken = res.data.refreshToken;
        
        localStorage.setItem('dealwear_token', newToken);
        if (newRefreshToken) localStorage.setItem('dealwear_refresh_token', newRefreshToken);

        api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
        originalRequest.headers.Authorization = `Bearer ${newToken}`;

        processQueue(null, newToken);
        return api(originalRequest);

      } catch (err) {
        processQueue(err, null);
        // Clean session on refresh failure
        localStorage.removeItem('dealwear_token');
        localStorage.removeItem('dealwear_refresh_token');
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
