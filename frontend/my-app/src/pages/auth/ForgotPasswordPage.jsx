/**
 * ForgotPasswordPage — input email + captcha to receive reset link
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft } from 'lucide-react';
import { Button, Input } from '../../components/ui';
import useAuth from '../../hooks/useAuth';
import { validateEmail } from '../../utils/validators';
import ReCAPTCHA from 'react-google-recaptcha';

const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

export default function ForgotPasswordPage() {
  const { forgotPassword } = useAuth();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [captchaValue, setCaptchaValue] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMessage('');

    const emailError = validateEmail(email);
    if (emailError) {
      setError(emailError);
      return;
    }

    if (!captchaValue) {
      setServerError('Vui lòng xác nhận bạn không phải là người máy');
      return;
    }

    setLoading(true);
    try {
      const res = await forgotPassword({ email, captchaToken: captchaValue });
      navigate('/reset-password', { state: { message: res.data?.data || 'Nếu email tồn tại trong hệ thống, mã OTP khôi phục mật khẩu sẽ được gửi đến bạn.' } });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <Link to="/login" className="inline-flex items-center text-sm text-surface-400 hover:text-brand-400 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Quay lại đăng nhập
      </Link>

      <h2 className="text-2xl font-bold text-surface-100 mb-2">Quên mật khẩu?</h2>
      <p className="text-surface-400 mb-8">
        Đừng lo, chỉ cần nhập email của bạn và chúng tôi sẽ gửi mã OTP để đặt lại mật khẩu.
      </p>

      {successMessage && (
        <div className="mb-6 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-sm text-emerald-400 font-medium leading-relaxed">
          {successMessage}
        </div>
      )}

      {serverError && (
        <div className="mb-6 px-4 py-3 rounded-xl bg-danger-500/10 border border-danger-500/20 text-sm text-danger-400 font-medium">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          id="forgot-email"
          name="email"
          label="Email"
          type="email"
          placeholder="email@example.com"
          icon={Mail}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError('');
          }}
          error={error}
          autoComplete="email"
        />

        <div className="flex justify-center">
          <ReCAPTCHA
            sitekey={RECAPTCHA_SITE_KEY}
            onChange={(value) => setCaptchaValue(value)}
            onExpired={() => setCaptchaValue(null)}
            theme="dark"
          />
        </div>

        <Button type="submit" loading={loading} className="w-full" size="lg">
          Gửi mã OTP khôi phục
        </Button>
      </form>
    </div>
  );
}
