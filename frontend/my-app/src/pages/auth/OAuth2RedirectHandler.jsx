/**
 * OAuth2RedirectHandler — Handles redirect after successful Google OAuth2 login.
 *
 * Root Cause of Loading Hang:
 * - After Google redirects back, auth-service sets HttpOnly cookies on port 8082.
 * - When frontend calls /auth/me via API Gateway (port 8080), the browser does NOT
 *   send those cookies (cross-port = different origin for cookie purposes).
 * - This causes 401 → refresh loop → dispatch auth:unauthorized → loading never clears.
 *
 * Fix:
 * - Backend now appends ?token=<jwt> to the redirect URL (OAuth2SuccessHandler).
 * - This component reads the token directly from URL and passes it as Authorization header.
 * - This completely bypasses the cookie cross-port issue.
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

    const searchParams = new URLSearchParams(location.search);
    const tokenFromUrl = searchParams.get('token') || searchParams.get('access_token');

    if (!tokenFromUrl) {
      setError('Không nhận được token xác thực. Vui lòng thử lại.');
      return;
    }

    // SECURITY: Clear token from URL to prevent exposure in browser history
    window.history.replaceState({}, document.title, window.location.pathname);


    setGlobalLoading(true);

    // Use token from URL directly in Authorization header to bypass cross-port cookie issue
    api.get('/auth/me', {
      headers: { Authorization: `Bearer ${tokenFromUrl}` },
    })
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
