/**
 * OAuth2RedirectHandler — Captures token from URL after successful OAuth2 login on backend.
 */
import { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { Loader2 } from 'lucide-react';
import { getCurrentUser } from '../../services/authService';

export default function OAuth2RedirectHandler() {
  const navigate = useNavigate();
  const location = useLocation();
  const { handleOAuth2Login } = useAuth();
  const [error, setError] = useState('');
  const isFetching = useRef(false);

  useEffect(() => {
    // Parse URL query parameters
    const params = new URLSearchParams(location.search);
    const urlError = params.get('error');

    let timeoutId;

    if (urlError) {
      setError(urlError);
      timeoutId = setTimeout(() => navigate('/login'), 3000);
      return () => clearTimeout(timeoutId);
    }

    // Prevent duplicate calls in React 18 Strict Mode
    if (isFetching.current) return;
    isFetching.current = true;

    // Since we are using HttpOnly cookies, the token is automatically sent.
    // We just need to call getCurrentUser() to verify if the login was successful.
    getCurrentUser()
      .then(res => {
        const userObj = res.data.data.user;
        handleOAuth2Login(userObj);
        if (userObj.role === 'ROLE_ADMIN') {
          navigate('/admin/dashboard', { replace: true });
        } else {
          navigate('/', { replace: true });
        }
      })
      .catch(e => {
        console.error('Failed to fetch user data after OAuth2 login:', e);
        setError('Không thể lấy thông tin người dùng. Vui lòng đăng nhập lại.');
        timeoutId = setTimeout(() => navigate('/login'), 3000);
      });

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [location.search, navigate, handleOAuth2Login]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] animate-fade-in">
      {error ? (
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-danger-500/10 text-danger-500 mb-4">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-surface-100 mb-2">Đăng nhập thất bại</h2>
          <p className="text-surface-400">{error}</p>
          <p className="text-sm text-surface-500 mt-4">Đang chuyển hướng về trang đăng nhập...</p>
        </div>
      ) : (
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-brand-500 animate-spin mx-auto mb-4" />
          <h2 className="text-xl font-bold text-surface-100 mb-2">Đang xác thực thông tin...</h2>
          <p className="text-surface-400">Vui lòng đợi trong giây lát</p>
        </div>
      )}
    </div>
  );
}
