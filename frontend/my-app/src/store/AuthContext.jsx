/**
 * AuthContext — global auth state via React Context.
 */
import { createContext, useState, useEffect, useCallback } from 'react';
import * as authService from '../services/authService';
import api from '../services/api';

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
        // Ensure Axios interceptor has token if hydration happens fast
        api.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
      } catch {
        localStorage.removeItem('dealwear_token');
        localStorage.removeItem('dealwear_user');
      }
    }
    setLoading(false);
  }, []);

  const loginAction = useCallback(async (credentials) => {
    const res = await authService.login(credentials);
    const { token: t, refreshToken: rt, user: u } = res.data.data; // Adapts to realistic backend resp
    
    setToken(t);
    setUser(u);
    localStorage.setItem('dealwear_token', t);
    if (rt) localStorage.setItem('dealwear_refresh_token', rt);
    localStorage.setItem('dealwear_user', JSON.stringify(u));
    
    return u;
  }, []);

  const registerAction = useCallback(async (userData) => {
    const res = await authService.register(userData);
    const { token: t, refreshToken: rt, user: u } = res.data.data;
    
    setToken(t);
    setUser(u);
    localStorage.setItem('dealwear_token', t);
    if (rt) localStorage.setItem('dealwear_refresh_token', rt);
    localStorage.setItem('dealwear_user', JSON.stringify(u));
    
    return u;
  }, []);

  const logoutAction = useCallback(async () => {
    await authService.logout();
    setToken(null);
    setUser(null);
  }, []);
  
  const handleOAuth2LoginAction = useCallback((t, rt, u) => {
    setToken(t);
    setUser(u);
    localStorage.setItem('dealwear_token', t);
    if (rt) localStorage.setItem('dealwear_refresh_token', rt);
    localStorage.setItem('dealwear_user', JSON.stringify(u));
  }, []);

  const updateProfileAction = useCallback(async (profileData) => {
    const res = await authService.updateProfile(profileData);
    const updatedUser = res.data.data;
    setUser(updatedUser);
    localStorage.setItem('dealwear_user', JSON.stringify(updatedUser));
    return updatedUser;
  }, []);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token,
    login: loginAction,
    register: registerAction,
    logout: logoutAction,
    handleOAuth2Login: handleOAuth2LoginAction,
    updateProfile: updateProfileAction,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
