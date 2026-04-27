/**
 * Auth service — Authentication API integration
 * Handles standard JWT authentication and provides generic endpoints for OAuth2
 */

import api from './api';

// Configured base backend URL from env or fallback
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
const AUTH_SERVICE_BASE_URL = import.meta.env.VITE_AUTH_SERVICE_URL || 'http://localhost:8082/api';

/**
 * Standard Email/Password Login
 * POST /auth/login
 */
export const login = async (credentials) => {
  return await api.post('/auth/login', credentials);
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
 * GET /auth/me
 */
export const getCurrentUser = async () => {
  return await api.get('/auth/me');
};

/**
 * Update Current User Profile
 * PUT /auth/profile
 */
export const updateProfile = async (profileData) => {
  return await api.put('/auth/profile', profileData);
};

/**
 * OAuth2 Constants
 * These URLs are used to redirect the user to the Spring Boot OAuth2 Login endpoints
 */
export const OAUTH2_REDIRECT_URI = import.meta.env.VITE_OAUTH2_REDIRECT_URI || 'http://localhost:5173/oauth2/redirect';
export const GOOGLE_AUTH_URL = AUTH_SERVICE_BASE_URL + '/oauth2/authorization/google?redirect_uri=' + encodeURIComponent(OAUTH2_REDIRECT_URI);
export const FACEBOOK_AUTH_URL = AUTH_SERVICE_BASE_URL + '/oauth2/authorization/facebook?redirect_uri=' + encodeURIComponent(OAUTH2_REDIRECT_URI);
