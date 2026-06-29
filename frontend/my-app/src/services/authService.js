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

export const register = async (userData) => {
  return await api.post('/auth/register', userData);
};

/**
 * Send OTP Verification Email
 * POST /auth/send-otp?email=...
 */
export const sendOtp = async (email, type = '') => {
  let url = `/auth/send-otp?email=${encodeURIComponent(email)}`;
  if (type) {
    url += `&type=${encodeURIComponent(type)}`;
  }
  return await api.post(url);
};

/**
 * Logout — notify backend if required, then clear tokens locally
 * POST /auth/logout
 */
export const logout = async () => {
  try {
    // Call backend to invalidate HttpOnly cookies
    await api.post('/auth/logout');
  } catch (error) {
    console.error('Logout failed on backend:', error);
  } finally {
    // Clear local storage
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
 * Forgot Password
 * POST /auth/forgot-password
 */
export const forgotPassword = async (data) => {
  return await api.post('/auth/forgot-password', data);
};

/**
 * Reset Password
 * POST /auth/reset-password
 */
export const resetPassword = async (data) => {
  return await api.post('/auth/reset-password', data);
};

export const getSessions = () => api.get('/auth/sessions');

export const revokeSession = (sessionId) => api.delete(`/auth/sessions/${sessionId}`);

export const verifyMfa = (data) => api.post('/auth/verify-2fa', data);
export const setupMfaApp = () => api.post('/auth/mfa/setup-app');
export const setupMfaEmail = () => api.post('/auth/mfa/setup-email');
export const enableMfa = (data) => api.post('/auth/mfa/enable', data);
export const disableMfa = () => api.post('/auth/mfa/disable');

/**
 * OAuth2 Constants
 * These URLs are used to redirect the user to the Spring Boot OAuth2 Login endpoints
 */
export const OAUTH2_REDIRECT_URI = import.meta.env.VITE_OAUTH2_REDIRECT_URI || 'http://localhost:5173/oauth2/redirect';
const OAUTH2_BASE_URL = API_BASE_URL.replace(/\/v1$/, '');
export const GOOGLE_AUTH_URL = OAUTH2_BASE_URL + '/oauth2/authorization/google?redirect_uri=' + encodeURIComponent(OAUTH2_REDIRECT_URI);
export const FACEBOOK_AUTH_URL = OAUTH2_BASE_URL + '/oauth2/authorization/facebook?redirect_uri=' + encodeURIComponent(OAUTH2_REDIRECT_URI);
