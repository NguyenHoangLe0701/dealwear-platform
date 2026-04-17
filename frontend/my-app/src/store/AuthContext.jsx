/**
 * AuthContext — global auth state via React Context.
 */
import { createContext, useState, useEffect, useCallback } from 'react';
import * as authService from '../services/authService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Hydrate from localStorage on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('dealwear_token');
    const savedUser = localStorage.getItem('dealwear_user');
    if (savedToken && savedUser) {
      try {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('dealwear_token');
        localStorage.removeItem('dealwear_user');
      }
    }
    setLoading(false);
  }, []);

  const loginAction = useCallback(async (credentials) => {
    const res = await authService.login(credentials);
    const { token: t, user: u } = res.data;
    setToken(t);
    setUser(u);
    localStorage.setItem('dealwear_token', t);
    localStorage.setItem('dealwear_user', JSON.stringify(u));
    return u;
  }, []);

  const registerAction = useCallback(async (userData) => {
    const res = await authService.register(userData);
    const { token: t, user: u } = res.data;
    setToken(t);
    setUser(u);
    localStorage.setItem('dealwear_token', t);
    localStorage.setItem('dealwear_user', JSON.stringify(u));
    return u;
  }, []);

  const logoutAction = useCallback(() => {
    authService.logout();
    setToken(null);
    setUser(null);
  }, []);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token,
    login: loginAction,
    register: registerAction,
    logout: logoutAction,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
