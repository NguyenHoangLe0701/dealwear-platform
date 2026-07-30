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

  useEffect(() => {
    if (error) {
      const timeoutId = setTimeout(() => navigate('/login'), 3000);
      return () => clearTimeout(timeoutId);
    }
  }, [error, navigate]);

  useEffect(() => {
    let isMounted = true;
    const currentTimeout = { id: null };
    
    if (!error && !isFetching.current) {
      isFetching.current = true;

      // Show loading overlay immediately (before API call)
      setGlobalLoading(true);

      getCurrentUser()
        .then(res => {
          if (!isMounted) return;
          
          const userObj = res.data.data;
          handleOAuth2Login(userObj);

          // Navigate first while overlay is still visible → no blank flash
          if (userObj.role === 'ROLE_ADMIN') {
            navigate('/admin/dashboard', { replace: true });
          } else {
            navigate('/', { replace: true });
          }

          // Small delay lets the destination page render under the overlay,
          // then we fade it out — feels like one seamless transition.
          currentTimeout.id = setTimeout(() => {
            if (isMounted) setGlobalLoading(false);
          }, 350);
        })
        .catch(e => {
          if (!isMounted) return;
          console.error('Failed to fetch user data after OAuth2 login:', e);
          setGlobalLoading(false);
          setError('Không thể lấy thông tin người dùng. Vui lòng đăng nhập lại.');
        });
    }

    return () => {
      isMounted = false;
      if (currentTimeout.id) clearTimeout(currentTimeout.id);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchStr]);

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
