/**
 * RegisterPage — name, email, phone, password, confirm password.
 */
import { useState } from 'react';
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
  const { register } = useAuth();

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
      await register(form);
      navigate('/admin/users');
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

      <p className="mt-8 text-center text-sm text-surface-400">
        Đã có tài khoản?{' '}
        <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">
          Đăng nhập
        </Link>
      </p>
    </div>
  );
}
