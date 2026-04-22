/**
 * Auth service — Authentication API integration
 * Handles standard JWT authentication and provides generic endpoints for OAuth2
 */

import api from './api';

// Configured base backend URL from env or fallback
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

/**
 * Standard Email/Password Login
 * POST /auth/login (Currently mocked for UI demo purposes)
 */
export const login = async (credentials) => {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 800));

  // Hardcode admin logic
  if (credentials.email === 'admin@dealwear.vn' && credentials.password === '123456') {
    return {
      data: {
        token: 'mock-jwt-token-owner',
        refreshToken: 'mock-refresh-token-owner',
        user: {
          id: 1,
          name: 'Owner DealWear',
          email: 'admin@dealwear.vn',
          role: 'OWNER',
          avatar: null,
        },
      },
    };
  }

  // Any other login attempts error out for demo
  throw {
    response: {
      data: {
        message: 'Tài khoản demo bắt buộc là admin@dealwear.vn / 123456'
      }
    }
  };
};

/**
 * Standard Registration
 * POST /auth/register
 */
export const register = async (userData) => {
  return await api.post('/auth/register', userData);
};

/**
 * Logout — notify backend if required, then clear tokens locally
 * POST /auth/logout
 */
export const logout = async () => {
  try {
    // Optionally call backend to invalidate token if your backend requires it
    // await api.post('/auth/logout');
  } catch (error) {
    console.error('Logout failed on backend:', error);
  } finally {
    // Clear local storage
    localStorage.removeItem('dealwear_token');
    localStorage.removeItem('dealwear_refresh_token');
    localStorage.removeItem('dealwear_user');
  }
};

/**
 * Fetch Current User Profile
 * GET /users/me
 */
export const getCurrentUser = async () => {
  return await api.get('/users/me');
};

/**
 * OAuth2 Constants
 * These URLs are used to redirect the user to the Spring Boot OAuth2 Login endpoints
 */
export const OAUTH2_REDIRECT_URI = import.meta.env.VITE_OAUTH2_REDIRECT_URI || 'http://localhost:3000/oauth2/redirect';
export const GOOGLE_AUTH_URL = API_BASE_URL.replace('/api', '') + '/oauth2/authorize/google?redirect_uri=' + OAUTH2_REDIRECT_URI;
export const FACEBOOK_AUTH_URL = API_BASE_URL.replace('/api', '') + '/oauth2/authorize/facebook?redirect_uri=' + OAUTH2_REDIRECT_URI;
