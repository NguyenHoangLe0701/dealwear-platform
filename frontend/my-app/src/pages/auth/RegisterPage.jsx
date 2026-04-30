/**
 * RegisterPage — name, email, phone, password, confirm password.
 */
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Phone } from 'lucide-react';
import { Button, Input } from '../../components/ui';
import useAuth from '../../hooks/useAuth';
import {
  validateEmail,
  validatePassword,
  validateConfirmPassword,
  validateRequired,
  validatePhone,
} from '../../utils/validators';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, isAuthenticated, user } = useAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [serverError, setServerError] = useState('');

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    setErrors((p) => ({ ...p, [name]: '' }));
    setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {
      name: validateRequired(form.name, 'Họ tên'),
      email: validateEmail(form.email),
      phone: validatePhone(form.phone),
      password: validatePassword(form.password),
      confirmPassword: validateConfirmPassword(form.password, form.confirmPassword),
    };
    setErrors(newErrors);
    if (Object.values(newErrors).some(Boolean)) return;

    if (!agreed) {
      setServerError('Vui lòng đồng ý với điều khoản sử dụng');
      return;
    }

    setLoading(true);
    try {
      const u = await register(form);
      if (u.role === 'ROLE_ADMIN') {
        navigate('/admin/users');
      } else {
        navigate('/');
      }
    } catch (err) {
      const serverMsg = typeof err.response?.data === 'string' 
        ? err.response.data 
        : err.response?.data?.message;
      setServerError(serverMsg || 'Đăng ký thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <h2 className="text-2xl font-bold text-surface-100 mb-2">Tạo tài khoản mới</h2>
      <p className="text-surface-400 mb-8">Bắt đầu kiếm hoa hồng từ Shopee ngay hôm nay</p>

      {serverError && (
        <div className="mb-6 px-4 py-3 rounded-xl bg-danger-500/10 border border-danger-500/20 text-sm text-danger-400">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="register-name"
          name="name"
          label="Họ và tên"
          placeholder="Nguyễn Văn A"
          icon={User}
          value={form.name}
          onChange={handleChange}
          error={errors.name}
          autoComplete="name"
        />

        <Input
          id="register-email"
          name="email"
          label="Email"
          type="email"
          placeholder="email@example.com"
          icon={Mail}
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          autoComplete="email"
        />

        <Input
          id="register-phone"
          name="phone"
          label="Số điện thoại"
          placeholder="0901234567"
          icon={Phone}
          value={form.phone}
          onChange={handleChange}
          error={errors.phone}
          autoComplete="tel"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="register-password"
            name="password"
            label="Mật khẩu"
            type="password"
            placeholder="Ít nhất 6 ký tự"
            icon={Lock}
            value={form.password}
            onChange={handleChange}
            error={errors.password}
            autoComplete="new-password"
          />
          <Input
            id="register-confirm"
            name="confirmPassword"
            label="Xác nhận mật khẩu"
            type="password"
            placeholder="Nhập lại mật khẩu"
            icon={Lock}
            value={form.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            autoComplete="new-password"
          />
        </div>

        <label className="flex items-start gap-3 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="w-4 h-4 mt-0.5 rounded border-surface-600 bg-surface-800 text-brand-500 focus:ring-brand-500/50"
          />
          <span className="text-sm text-surface-400 leading-relaxed">
            Tôi đồng ý với{' '}
            <a href="#" className="text-brand-400 hover:text-brand-300">Điều khoản sử dụng</a>
            {' '}và{' '}
            <a href="#" className="text-brand-400 hover:text-brand-300">Chính sách bảo mật</a>
          </span>
        </label>

        <Button type="submit" loading={loading} className="w-full" size="lg">
          Đăng ký tài khoản
        </Button>
      </form>

      {/* Divider */}
      <div className="my-8 flex items-center gap-4">
        <div className="flex-1 border-t border-surface-700" />
        <span className="text-xs text-surface-500 uppercase font-medium tracking-wider">hoặc đăng ký với</span>
        <div className="flex-1 border-t border-surface-700" />
      </div>

      {/* Social login */}
      <div className="grid grid-cols-2 gap-3">
        <Button 
          variant="outline" 
          size="md" 
          type="button"
          onClick={() => { window.location.href = 'http://localhost:8082/api/oauth2/authorization/google'; }}
          className="hover:bg-surface-800 transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Google
        </Button>
        <Button 
          variant="outline" 
          size="md"
          type="button"
          onClick={() => { window.location.href = 'http://localhost:8082/api/oauth2/authorization/facebook'; }}
          className="hover:bg-surface-800 transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="#1877F2">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
          </svg>
          Facebook
        </Button>
      </div>

      <p className="mt-8 text-center text-sm text-surface-400">
        Đã có tài khoản?{' '}
        <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">
          Đăng nhập
        </Link>
      </p>
    </div>
  );
}
