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
    const savedUser = localStorage.getItem('dealwear_user');
    // Since tokens are HttpOnly cookies now, we just rely on local user state to hydrate UI.
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
        // We no longer set Authorization header here. api.js handles withCredentials.
      } catch {
        localStorage.removeItem('dealwear_user');
      }
    }
    setLoading(false);
  }, []);

  const loginAction = useCallback(async (credentials) => {
    const res = await authService.login(credentials);
    const u = res.data.data.user;
    
    setUser(u);
    localStorage.setItem('dealwear_user', JSON.stringify(u));
    
    return u;
  }, []);

  const registerAction = useCallback(async (userData) => {
    const res = await authService.register(userData);
    const u = res.data.data.user;
    
    setUser(u);
    localStorage.setItem('dealwear_user', JSON.stringify(u));
    
    return u;
  }, []);

  const logoutAction = useCallback(async () => {
    await authService.logout();
    setUser(null);
    localStorage.removeItem('dealwear_user');
  }, []);
  
  const handleOAuth2LoginAction = useCallback((u) => {
    setUser(u);
    localStorage.setItem('dealwear_user', JSON.stringify(u));
  }, []);

  const updateProfileAction = useCallback(async (profileData) => {
    const res = await authService.updateProfile(profileData);
    const updatedUser = res.data.data;
    setUser(updatedUser);
    localStorage.setItem('dealwear_user', JSON.stringify(updatedUser));
    return updatedUser;
  }, []);

  const forgotPasswordAction = useCallback(async (data) => {
    return await authService.forgotPassword(data);
  }, []);

  const resetPasswordAction = useCallback(async (data) => {
    return await authService.resetPassword(data);
  }, []);

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    login: loginAction,
    register: registerAction,
    logout: logoutAction,
    handleOAuth2Login: handleOAuth2LoginAction,
    updateProfile: updateProfileAction,
    forgotPassword: forgotPasswordAction,
    resetPassword: resetPasswordAction,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
