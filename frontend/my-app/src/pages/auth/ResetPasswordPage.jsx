/**
 * ResetPasswordPage — input OTP and new password
 */
import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Lock, Key, CheckCircle } from 'lucide-react';
import { Button, Input } from '../../components/ui';
import useAuth from '../../hooks/useAuth';
import { validatePassword, validateConfirmPassword } from '../../utils/validators';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { resetPassword } = useAuth();
  
  const [form, setForm] = useState({ token: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [infoMessage] = useState(location.state?.message || '');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    setServerError('');
    
    // Clear field specific error
    setErrors((prev) => {
      const newErrors = { ...prev, [name]: '' };
      if (name === 'newPassword' && form.confirmPassword) {
        newErrors.confirmPassword = validateConfirmPassword(value, form.confirmPassword);
      }
      return newErrors;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let newErrors = {};
    if (form.token?.length !== 6) {
      newErrors.token = 'Vui lòng nhập mã OTP 6 số';
    }

    const passError = validatePassword(form.newPassword);
    const confirmError = validateConfirmPassword(form.newPassword, form.confirmPassword);
    
    if (passError) newErrors.newPassword = passError;
    if (confirmError) newErrors.confirmPassword = confirmError;

    setErrors((prev) => ({ ...prev, ...newErrors }));
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);
    try {
      await resetPassword({ token: form.token, newPassword: form.newPassword });
      setSuccess(true);
    } catch (err) {
      setServerError(err.response?.data?.message || 'Có lỗi xảy ra, mã OTP có thể đã hết hạn hoặc không đúng.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="animate-fade-in text-center py-8">
        <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-8 h-8 text-emerald-500" />
        </div>
        <h2 className="text-2xl font-bold text-surface-100 mb-4">Đổi mật khẩu thành công!</h2>
        <p className="text-surface-400 mb-8">
          Mật khẩu của bạn đã được cập nhật an toàn. Vui lòng đăng nhập lại với mật khẩu mới.
        </p>
        <Button onClick={() => navigate('/login')} className="w-full" size="lg">
          Chuyển đến trang Đăng nhập
        </Button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <h2 className="text-2xl font-bold text-surface-100 mb-2">Đặt lại mật khẩu</h2>
      <p className="text-surface-400 mb-8">
        Vui lòng nhập mã OTP và tạo mật khẩu mới an toàn cho tài khoản của bạn.
      </p>

      {infoMessage && !serverError && (
        <div className="mb-6 px-4 py-3 rounded-xl bg-brand-500/10 border border-brand-500/20 text-sm text-brand-400 font-medium leading-relaxed">
          {infoMessage}
        </div>
      )}

      {serverError && (
        <div className="mb-6 px-4 py-3 rounded-xl bg-danger-500/10 border border-danger-500/20 text-sm text-danger-400 font-medium">
          {serverError}
          <div className="mt-2">
            <Link to="/forgot-password" className="text-brand-400 hover:text-brand-300 underline">
              Gửi lại yêu cầu khôi phục mật khẩu
            </Link>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          id="reset-token"
          name="token"
          label="Mã OTP"
          type="text"
          placeholder="Nhập mã OTP 6 số"
          icon={Key}
          value={form.token}
          onChange={handleChange}
          error={errors.token}
          autoComplete="off"
          maxLength={6}
        />

        <Input
          id="reset-password"
          name="newPassword"
          label="Mật khẩu mới"
          type="password"
          placeholder="Ít nhất 8 ký tự, 1 in hoa, 1 ký tự đặc biệt"
          icon={Lock}
          value={form.newPassword}
          onChange={handleChange}
          error={errors.newPassword}
        />

        <Input
          id="reset-confirm"
          name="confirmPassword"
          label="Xác nhận mật khẩu mới"
          type="password"
          placeholder="Nhập lại mật khẩu"
          icon={Lock}
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
        />

        <Button type="submit" loading={loading} className="w-full" size="lg">
          Cập nhật mật khẩu
        </Button>
      </form>
    </div>
  );
}
