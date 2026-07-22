/**
 * OAuth2RedirectHandler — Captures token from URL after successful OAuth2 login on backend.
 */
import { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { getCurrentUser } from '../../services/authService';

export default function OAuth2RedirectHandler() {
  const navigate = useNavigate();
  const location = useLocation();
  const { handleOAuth2Login, setGlobalLoading } = useAuth();
  const [error, setError] = useState(() => {
    return new URLSearchParams(location.search).get('error') || '';
  });
  const isFetching = useRef(false);
  const searchStr = location.search;

  const [status, setStatus] = useState('idle');

  useEffect(() => {
    let timeoutId;
    if (error) {
      timeoutId = setTimeout(() => navigate('/login'), 3000);
    } else {
      if (isFetching.current) return;
      isFetching.current = true;
      setGlobalLoading(true);

      getCurrentUser()
        .then(res => {
          const userObj = res.data.data;
          handleOAuth2Login(userObj);
          if (userObj.role === 'ROLE_ADMIN') {
            navigate('/admin/dashboard', { replace: true });
          } else {
            navigate('/', { replace: true });
          }
          setStatus('success');
        })
        .catch(e => {
          console.error('Failed to fetch user data after OAuth2 login:', e);
          setError('Không thể lấy thông tin người dùng. Vui lòng đăng nhập lại.');
          setStatus('error');
        });
    }
    return () => clearTimeout(timeoutId);
  }, [searchStr, navigate, handleOAuth2Login, setGlobalLoading, error]);

  useEffect(() => {
    let timeoutId;
    if (status === 'success') {
      timeoutId = setTimeout(() => setGlobalLoading(false), 500);
    } else if (status === 'error') {
      setGlobalLoading(false);
      timeoutId = setTimeout(() => navigate('/login'), 3000);
    }
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [status, setGlobalLoading, navigate]);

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
      ) : null}
    </div>
  );
}
