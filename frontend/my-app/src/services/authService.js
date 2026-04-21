/**
 * Auth service — login, register, logout API calls.
 * Currently stubbed with mock for local development.
 */

/* eslint-disable no-unused-vars */
import api from './api';

/**
 * Mock login — always succeeds with demo credentials.
 * Replace body with: return api.post('/auth/login', credentials);
 */
export const login = async (credentials) => {
  // Simulate API delay
  await new Promise((r) => setTimeout(r, 800));

  if (
    credentials.email === 'admin@dealwear.vn' &&
    credentials.password === '123456'
  ) {
    return {
      data: {
        token: 'mock-jwt-token-owner',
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

  // Accept any email/password for demo
  return {
    data: {
      token: 'mock-jwt-token-abc',
      user: {
        id: 2,
        name: credentials.email.split('@')[0] || 'Demo User',
        email: credentials.email,
        role: 'OWNER', // By default test as OWNER
        avatar: null,
      },
    },
  };
};

/**
 * Mock register
 */
export const register = async (userData) => {
  await new Promise((r) => setTimeout(r, 800));
  return {
    data: {
      token: 'mock-jwt-token-new',
      user: {
        id: Date.now(),
        name: userData.name,
        email: userData.email,
        role: 'affiliate',
        avatar: null,
      },
    },
  };
};

/**
 * Logout — clear tokens
 */
export const logout = () => {
  localStorage.removeItem('dealwear_token');
  localStorage.removeItem('dealwear_user');
};
