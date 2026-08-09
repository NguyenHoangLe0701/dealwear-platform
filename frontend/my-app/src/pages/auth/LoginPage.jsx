/**
 * LoginPage — email/password login form and OAuth2 integration.
 */
import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import useAuth from '../../hooks/useAuth';
import { validateEmail, validatePassword } from '../../utils/validators';
import { GOOGLE_AUTH_URL, FACEBOOK_AUTH_URL } from '../../services/authService';
import ReCAPTCHA from 'react-google-recaptcha';

const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

export default function LoginPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [mfaInfo, setMfaInfo] = useState(null);
  const [mfaCode, setMfaCode] = useState('');
  const { login, verifyMfa, isAuthenticated, user, setGlobalLoading } = useAuth();

  const [form, setForm] = useState({ email: '', password: '', rememberMe: false });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [captchaValue, setCaptchaValue] = useState(null);
  const recaptchaRef = useRef();

  // Auto-redirect if already logged in
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'ROLE_ADMIN') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    const params = new URLSearchParams(globalThis.location.search);
    const errorParam = params.get('error');
    let timer;
    if (errorParam) {
      timer = setTimeout(() => setServerError(decodeURIComponent(errorParam)), 0);
      globalThis.history.replaceState({}, document.title, globalThis.location.pathname);
    }
    return () => timer && clearTimeout(timer);
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) {
      setErrors((p) => ({ ...p, [name]: '' }));
    }
    setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {
      email: validateEmail(form.email),
      password: validatePassword(form.password),
    };
    setErrors(newErrors);
    if (Object.values(newErrors).some(Boolean)) return;

    if (!captchaValue) {
      setServerError('Vui lòng xác nhận bạn không phải là người máy');
      return;
    }

    setLoading(true);
    try {
      const u = await login({ ...form, captchaToken: captchaValue });
      if (u?.requiresMfa) {
        setMfaInfo(u);
        setStep(2);
      } else if (u?.role === 'ROLE_ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      setServerError(err.response?.data?.message || 'Đăng nhập thất bại. Email hoặc mật khẩu không chính xác.');
      if (recaptchaRef.current) recaptchaRef.current.reset();
      setCaptchaValue(null);
    }
      setLoading(false);
    
  };

  const handleVerifyMfa = async (e) => {
    e.preventDefault();
    if (mfaCode?.length !== 6) {
      setServerError('Mã xác thực phải gồm 6 chữ số');
      return;
    }

    setLoading(true);
    try {
      const u = await verifyMfa({
        tempToken: mfaInfo.tempToken,
        code: mfaCode,
        rememberMe: form.rememberMe,
      });
      if (u.role === 'ROLE_ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      setServerError(err.response?.data?.message || 'Mã xác thực không hợp lệ hoặc đã hết hạn.');
    }
      setLoading(false);
    
  };

  if (step === 2) {
    return (
      <div className="animate-fade-in">
        <h2 className="text-2xl font-bold text-surface-100 mb-2">Xác thực 2 bước</h2>
        <p className="text-surface-400 mb-8">
          {mfaInfo?.mfaType === 'EMAIL' 
            ? 'Vui lòng kiểm tra email và nhập mã xác thực gồm 6 chữ số để tiếp tục.' 
            : 'Vui lòng mở ứng dụng Google Authenticator và nhập mã xác thực gồm 6 chữ số để tiếp tục.'}
        </p>

        {serverError && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-danger-500/10 border border-danger-500/20 text-sm text-danger-400 font-medium">
            {serverError}
          </div>
        )}

        <form onSubmit={handleVerifyMfa} className="space-y-5">
          <Input
            id="mfa-code"
            name="mfaCode"
            label="Mã xác thực"
            type="text"
            placeholder="Ví dụ: 123456"
            maxLength={6}
            value={mfaCode}
            onChange={(e) => setMfaCode(e.target.value)}
            autoComplete="one-time-code"
          />

          <Button type="submit" loading={loading} className="w-full" size="lg">
            Xác thực
          </Button>

          <Button type="button" variant="ghost" onClick={() => { setStep(1); setServerError(''); setMfaCode(''); }} className="w-full mt-2" size="sm">
            Quay lại đăng nhập
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <h2 className="text-2xl font-bold text-surface-100 mb-2">Đăng nhập DealWear</h2>
      <p className="text-surface-400 mb-8">
        Đăng nhập vào hệ thống quản lý hoặc tài khoản Affiliate của bạn.
      </p>

      {serverError && (
        <div className="mb-6 px-4 py-3 rounded-xl bg-danger-500/10 border border-danger-500/20 text-sm text-danger-400 font-medium">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          id="login-email"
          name="email"
          label="Email"
          type="email"
          placeholder="admin@dealwear.vn"
          icon={Mail}
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          autoComplete="email"
        />

        <Input
          id="login-password"
          name="password"
          label="Mật khẩu"
          type="password"
          placeholder="Nhập mật khẩu"
          icon={Lock}
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="current-password"
        />

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="rememberMe"
              checked={form.rememberMe}
              onChange={handleChange}
              className="w-4 h-4 rounded border-surface-600 bg-surface-800 text-brand-500 focus:ring-brand-500/50 transition cursor-pointer"
            />
            <span className="text-sm text-surface-400">Ghi nhớ đăng nhập</span>
          </label>
          <Link to="/forgot-password" className="text-sm text-surface-100 hover:underline transition-all font-medium">
            Quên mật khẩu?
          </Link>
        </div>

        {RECAPTCHA_SITE_KEY && (
          <div className="flex justify-center mb-4">
            <ReCAPTCHA
              ref={recaptchaRef}
              sitekey={RECAPTCHA_SITE_KEY}
              onChange={(value) => setCaptchaValue(value)}
              onExpired={() => setCaptchaValue(null)}
              theme="dark"
            />
          </div>
        )}

        <Button type="submit" loading={loading} className="w-full" size="lg">
          Đăng nhập hệ thống
        </Button>
      </form>

      {/* Divider */}
      <div className="my-8 flex items-center gap-4">
        <div className="flex-1 border-t border-surface-700" />
        <span className="text-xs text-surface-500 uppercase font-medium tracking-wider">hoặc đăng nhập với</span>
        <div className="flex-1 border-t border-surface-700" />
      </div>

      {/* Social login */}
      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="outline"
          size="md"
          type="button"
          onClick={() => { 
            setGlobalLoading(true);
            globalThis.location.href = GOOGLE_AUTH_URL; 
          }}
          className="hover:bg-surface-800 transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Google
        </Button>
        <Button
          variant="outline"
          size="md"
          type="button"
          onClick={() => { 
            setGlobalLoading(true);
            globalThis.location.href = FACEBOOK_AUTH_URL; 
          }}
          className="hover:bg-surface-800 transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="#1877F2">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
          </svg>
          Facebook
        </Button>
      </div>

      <p className="mt-8 text-center text-sm text-surface-400">
        Chưa có tài khoản?{' '}
        <Link to="/register" className="text-surface-100 hover:underline font-medium transition-all">
          Đăng ký ngay
        </Link>
      </p>
    </div>
  );
}
