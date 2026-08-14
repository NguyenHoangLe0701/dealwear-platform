/**
 * OAuth2RedirectHandler — Handles redirect after successful Google OAuth2 login.
 *
 * Flow (Production — HttpOnly Cookie):
 * - After Google OAuth2 login, auth-service sets HttpOnly cookies
 *   (dealwear_access_token, dealwear_refresh_token) and redirects here.
 * - This component calls /auth/me. The browser automatically attaches
 *   the HttpOnly cookies to the request via Gateway (same domain).
 * - No token is ever exposed in the URL. Secure by design.
 */
import { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import api from '../../services/api';

export default function OAuth2RedirectHandler() {
  const navigate = useNavigate();
  const location = useLocation();
  const { handleOAuth2Login, setGlobalLoading } = useAuth();
  const [error, setError] = useState(() => {
    return new URLSearchParams(location.search).get('error') || '';
  });
  const isFetching = useRef(false);

  // Auto-redirect to login on error after 3 seconds
  useEffect(() => {
    if (error) {
      const timeoutId = setTimeout(() => navigate('/login'), 3000);
      return () => clearTimeout(timeoutId);
    }
  }, [error, navigate]);

  useEffect(() => {
    if (error || isFetching.current) return;
    isFetching.current = true;

    // SECURITY: Clear any residual query params from URL to prevent exposure in browser history
    if (location.search) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    setGlobalLoading(true);

    // Call /auth/me — browser automatically sends HttpOnly cookies.
    // No need to read token from URL anymore.
    api.get('/auth/me')
      .then(res => {
        const userObj = res.data?.data;
        if (!userObj) throw new Error('Dữ liệu người dùng không hợp lệ');

        handleOAuth2Login(userObj);

        if (userObj.role === 'ROLE_ADMIN') {
          navigate('/admin/dashboard', { replace: true });
        } else {
          navigate('/', { replace: true });
        }
      })
      .catch(e => {
        console.error('[OAuth2] Failed to fetch user after Google login:', e);
        setError('Không thể lấy thông tin người dùng. Vui lòng đăng nhập lại.');
      })
      .finally(() => {
        setGlobalLoading(false);
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-surface-950 animate-fade-in">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-error-500/10 text-error-500 mb-4">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-surface-100 mb-2">Đăng nhập thất bại</h2>
          <p className="text-surface-400">{error}</p>
          <p className="text-sm text-surface-500 mt-4">Đang chuyển hướng về trang đăng nhập...</p>
        </div>
      </div>
    );
  }

  // While loading, render nothing — LoadingOverlay from AuthContext covers everything
  return null;
}

