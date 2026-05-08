/**
 * AuthContext — global auth state via React Context.
 */
/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';
import * as authService from '../services/authService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('dealwear_user');
    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch {
        localStorage.removeItem('dealwear_user');
        return null;
      }
    }
    return null;
  });
  const [loading] = useState(false); // No longer loading since we hydrate synchronously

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

  const value = useMemo(() => ({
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
  }), [user, loading, loginAction, registerAction, logoutAction, handleOAuth2LoginAction, updateProfileAction, forgotPasswordAction, resetPasswordAction]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
