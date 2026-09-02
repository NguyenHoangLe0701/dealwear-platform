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
  // isInitializing: true trong lần mount đầu tiên khi verifyUser() chưa xong.
  // InitialLoader đọc state này để quyết định khi nào tắt màn hình splash.
  const [isInitializing, setIsInitializing] = useState(true);

  // loading: chỉ dùng cho OAuth2 redirect (setGlobalLoading) — không dùng cho login/logout/register.
  // Mỗi page tự quản lý UI loading state của chính nó.
  const [loading, setLoading] = useState(false);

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
      setIsInitializing(false); // Thông báo cho InitialLoader kết thúc
    };
    verifyUser();
  }, []);

  // loginAction không quản lý loading — LoginPage tự dùng local isSubmitting state.
  // Không có setTimeout nhân tạo — Promise lifecycle điều khiển trạng thái.
  const loginAction = useCallback(async (credentials) => {
    const res = await authService.login(credentials);

    if (res.data.data.requiresMfa) {
      return {
        requiresMfa: true,
        mfaType: res.data.data.mfaType,
        tempToken: res.data.data.tempToken
      };
    }

    const u = normalizeUser(res.data.data.user);
    setUser(u);
    localStorage.setItem(AUTH_KEY, JSON.stringify(u));
    return u;
  }, []);

  // registerAction không quản lý loading — RegisterPage tự dùng local loading state.
  const registerAction = useCallback(async (userData) => {
    const res = await authService.register(userData);
    const u = normalizeUser(res.data.data.user);
    setUser(u);
    localStorage.setItem(AUTH_KEY, JSON.stringify(u));
    return u;
  }, []);

  // logoutAction dùng finally() để đảm bảo cleanup luôn xảy ra, không cần loading overlay.
  // Logout là thao tác local (xóa token) — không cần block toàn màn hình.
  const logoutAction = useCallback(() => {
    return authService.logout()
      .catch((e) => {
        console.error('[Auth] Logout API error (non-critical):', e);
      })
      .finally(() => {
        setUser(null);
        localStorage.removeItem(AUTH_KEY);
      });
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

  // verifyMfaAction không quản lý loading — LoginPage tự dùng local loading state.
  const verifyMfaAction = useCallback(async (data) => {
    const res = await authService.verifyMfa(data);
    const u = normalizeUser(res.data.data.user);
    setUser(u);
    localStorage.setItem(AUTH_KEY, JSON.stringify(u));
    return u;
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
    isInitializing, // Dành cho InitialLoader — đọc để biết khi nào tắt splash screen
    setGlobalLoading: setLoading, // Chỉ dùng cho OAuth2RedirectHandler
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
    user, loading, isInitializing, loginAction, verifyMfaAction, registerAction, logoutAction,
    handleOAuth2LoginAction, updateProfileAction, updateUserLocal,
    forgotPasswordAction, resetPasswordAction
  ]);

  return (
    <AuthContext.Provider value={value}>
      {/* LoadingOverlay chỉ hiện khi setGlobalLoading(true) — tức là chỉ trong OAuth2 redirect flow.
          isInitializing được xử lý bởi InitialLoader ở App.jsx, KHÔNG phải ở đây.
          Điều này ngăn fullscreen overlay che khuất animation của trang sau khi login/logout. */}
      {loading && <LoadingOverlay />}
      {children}
    </AuthContext.Provider>
  );
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
