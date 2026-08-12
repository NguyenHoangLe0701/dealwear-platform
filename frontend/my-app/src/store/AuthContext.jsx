/**
 * AuthContext — global auth state via React Context.
 */
/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useCallback, useMemo, useEffect } from 'react';
import PropTypes from 'prop-types';
import * as authService from '../services/authService';
import api from '../services/api';
import LoadingOverlay from '../components/common/LoadingOverlay';

export const AuthContext = createContext(null);

const AUTH_KEY = 'dealwear_user';

/** Normalize user object — ensure role has ROLE_ prefix for frontend guards */
function normalizeUser(u) {
  if (!u) return u;
  const role = u.role || '';
  return { ...u, role: role.startsWith('ROLE_') ? role : `ROLE_${role}` };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    localStorage.removeItem('dealwear_user:v1');
    const savedUser = localStorage.getItem(AUTH_KEY);
    if (savedUser) {
      try {
        return normalizeUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem(AUTH_KEY);
        return null;
      }
    }
    return null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyUser = async () => {
      const savedUser = localStorage.getItem(AUTH_KEY);
      if (savedUser) {
        try {
          // Verify with backend
          const res = await api.get('/users/profile');
          const serverUser = normalizeUser(res.data.data);
          setUser(serverUser);
          localStorage.setItem(AUTH_KEY, JSON.stringify(serverUser));
        } catch (e) {
          console.warn('Auth verification failed', e);
          setUser(null);
          localStorage.removeItem(AUTH_KEY);
        }
      }
      setLoading(false);
    };
    verifyUser();
  }, []);

  const loginAction = useCallback(async (credentials) => {
    setLoading(true);
    try {
      const res = await authService.login(credentials);
      
      if (res.data.data.requiresMfa) {
        setTimeout(() => setLoading(false), 500);
        return {
          requiresMfa: true,
          mfaType: res.data.data.mfaType,
          tempToken: res.data.data.tempToken
        };
      }

      const u = normalizeUser(res.data.data.user);
      
      setUser(u);
      localStorage.setItem(AUTH_KEY, JSON.stringify(u));
      
      setTimeout(() => setLoading(false), 500);
      return u;
    } catch (e) {
      setTimeout(() => setLoading(false), 500);
      throw e;
    }
  }, []);

  const registerAction = useCallback(async (userData) => {
    setLoading(true);
    try {
      const res = await authService.register(userData);
      const u = normalizeUser(res.data.data.user);
      
      setUser(u);
      localStorage.setItem(AUTH_KEY, JSON.stringify(u));
      
      setTimeout(() => setLoading(false), 500);
      return u;
    } catch (e) {
      setTimeout(() => setLoading(false), 500);
      throw e;
    }
  }, []);

  const logoutAction = useCallback(async () => {
    setLoading(true);
    try {
      await authService.logout();
      setUser(null);
      localStorage.removeItem(AUTH_KEY);
      setTimeout(() => setLoading(false), 500);
    } catch (e) {
      console.error(e);
      setUser(null);
      localStorage.removeItem(AUTH_KEY);
      setTimeout(() => setLoading(false), 500);
    }
  }, []);
  
  const handleOAuth2LoginAction = useCallback((u) => {
    const normalized = normalizeUser(u);
    setUser(normalized);
    localStorage.setItem(AUTH_KEY, JSON.stringify(u));
  }, []);

  const updateProfileAction = useCallback(async (profileData) => {
    const res = await authService.updateProfile(profileData);
    const updatedUser = normalizeUser(res.data.data);
    setUser(updatedUser);
    localStorage.setItem(AUTH_KEY, JSON.stringify(updatedUser));
    return updatedUser;
  }, []);

  const forgotPasswordAction = useCallback(async (data) => {
    return await authService.forgotPassword(data);
  }, []);

  const resetPasswordAction = useCallback(async (data) => {
    return await authService.resetPassword(data);
  }, []);

  const updateUserLocal = useCallback((updates) => {
    if (!user) return;
    const newUser = { ...user, ...updates };
    setUser(newUser);
    localStorage.setItem(AUTH_KEY, JSON.stringify(newUser));
  }, [user]);

  const verifyMfaAction = useCallback(async (data) => {
    setLoading(true);
    try {
      const res = await authService.verifyMfa(data);
      const u = normalizeUser(res.data.data.user);
      
      setUser(u);
      localStorage.setItem(AUTH_KEY, JSON.stringify(u));
      
      setTimeout(() => setLoading(false), 500);
      return u;
    } catch (e) {
      setTimeout(() => setLoading(false), 500);
      throw e;
    }
  }, []);

  // Ping backend periodically to keep online status
  useEffect(() => {
    if (!user) return;
    const ping = async () => {
      try {
        await api.post('/users/ping');
      } catch (err) {
        console.warn('User ping status check:', err?.message || err);
      }
    };
    ping();
    const interval = setInterval(ping, 60000); // Ping every 1 minute
    
    // Listen for unauthorized events from api interceptor
    const handleUnauthorized = () => {
      setUser(null);
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, [user]);

  const value = useMemo(() => ({
    user,
    loading,
    setGlobalLoading: setLoading,
    isAuthenticated: !!user,
    login: loginAction,
    verifyMfa: verifyMfaAction,
    register: registerAction,
    logout: logoutAction,
    handleOAuth2Login: handleOAuth2LoginAction,
    updateProfile: updateProfileAction,
    updateUserLocal,
    forgotPassword: forgotPasswordAction,
    resetPassword: resetPasswordAction
  }), [
    user, loading, loginAction, verifyMfaAction, registerAction, logoutAction,
    handleOAuth2LoginAction, updateProfileAction, updateUserLocal,
    forgotPasswordAction, resetPasswordAction
  ]);

  return (
    <AuthContext.Provider value={value}>
      {loading && <LoadingOverlay />}
      {children}
    </AuthContext.Provider>
  );
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
