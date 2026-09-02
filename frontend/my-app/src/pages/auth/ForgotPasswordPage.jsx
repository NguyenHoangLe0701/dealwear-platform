/**
 * ForgotPasswordPage — Email → OTP Verify → New Password
 */
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, Lock } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import OtpInput from '../../components/ui/OtpInput';
import { validateEmail, validatePassword, validateConfirmPassword } from '../../utils/validators';
import { forgotPassword as apiForgotPassword, resetPassword as apiResetPassword } from '../../services/authService';
import api from '../../services/api';
import ReCAPTCHA from 'react-google-recaptcha';

const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

export default function ForgotPasswordPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
  const [email, setEmail] = useState('');
  const [form, setForm] = useState({ token: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [captchaValue, setCaptchaValue] = useState(null);
  const [countdown, setCountdown] = useState(0);

  // Countdown timer for Resend OTP
  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMessage('');

    const emailError = validateEmail(email);
    if (emailError) {
      setErrors({ email: emailError });
      return;
    }

    if (!captchaValue) {
      setServerError('Vui lòng xác nhận bạn không phải là người máy');
      return;
    }

    setLoading(true);
    apiForgotPassword({ email, captchaToken: captchaValue })
      .then(() => {
        setStep(2);
        setCountdown(60);
        setSuccessMessage('Mã OTP đã được gửi tới email của bạn.');
      })
      .catch((err) => {
        setServerError(err.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại sau.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleResendOtp = () => {
    if (countdown > 0) return;
    setServerError('');
    setSuccessMessage('');
    setLoading(true);
    apiForgotPassword({ email, captchaToken: captchaValue })
      .then(() => {
        setCountdown(60);
        setSuccessMessage('Mã OTP mới đã được gửi tới email của bạn.');
        setForm((p) => ({ ...p, token: '' }));
        setErrors((p) => ({ ...p, token: '' }));
      })
      .catch((err) => {
        setServerError(err.response?.data?.message || 'Không thể gửi lại mã. Vui lòng thử lại.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  /**
   * Bước 2: Gọi API /auth/verify-reset-otp để xác thực OTP thật sự.
   * Backend chỉ KIỂM TRA mã, không xóa — OTP vẫn còn cho resetPassword.
   * Không lộ thông tin: server chỉ trả OK hoặc lỗi chung.
   */
  const handleVerifyOtpStep = (e) => {
    e.preventDefault();
    setServerError('');

    if (!/^\d{6}$/.test(form.token)) {
      setErrors({ token: 'Vui lòng nhập mã OTP 6 số' });
      return;
    }

    setLoading(true);
    api.post('/auth/verify-reset-otp', { email, token: form.token })
      .then(() => {
        setSuccessMessage('');
        setStep(3);
      })
      .catch((err) => {
        console.error('OTP Verification failed:', err);
        setServerError('Mã OTP không đúng hoặc đã hết hạn. Vui lòng thử lại.');
        setErrors({ token: 'Mã OTP không chính xác' });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleResetSubmit = (e) => {
    e.preventDefault();
    setServerError('');

    const newErrors = {};
    const passError = validatePassword(form.newPassword);
    const confirmError = validateConfirmPassword(form.newPassword, form.confirmPassword);
    if (passError) newErrors.newPassword = passError;
    if (confirmError) newErrors.confirmPassword = confirmError;

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);
    apiResetPassword({ email, token: form.token, newPassword: form.newPassword })
      .then(() => {
        setSuccessMessage('Mật khẩu đã được đổi thành công! Đang chuyển hướng đăng nhập...');
        setTimeout(() => navigate('/login'), 2000);
      })
      .catch((err) => {
        const msg = err.response?.data?.message || 'Mã OTP không đúng hoặc đã hết hạn.';
        setServerError(msg);
        if (msg.toLowerCase().includes('otp') || msg.toLowerCase().includes('token')) {
          setStep(2);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    setErrors((p) => ({ ...p, [name]: '' }));
  };

  const renderContent = () => {
    if (step === 1) {
      return {
        title: 'Quên mật khẩu?',
        description: 'Đừng lo, chỉ cần nhập email của bạn và chúng tôi sẽ gửi mã OTP để đặt lại mật khẩu.'
      };
    }
    if (step === 2) {
      return {
        title: 'Xác thực OTP',
        description: `Vui lòng nhập mã OTP 6 chữ số đã được gửi tới ${email}.`
      };
    }
    return {
      title: 'Đặt lại mật khẩu',
      description: 'Nhập mật khẩu mới cho tài khoản của bạn.'
    };
  };

  const { title, description } = renderContent();

  return (
    <div className="animate-fade-in">
      <Link to="/login" className="inline-flex items-center text-sm text-surface-400 hover:text-brand-400 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Quay lại đăng nhập
      </Link>

      <h2 className="text-2xl font-bold text-surface-100 mb-2">
        {title}
      </h2>
      <p className="text-surface-400 mb-8">
        {description}
      </p>

      {successMessage && (
        <div className="mb-6 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-sm text-emerald-400 font-medium text-center">
          {successMessage}
        </div>
      )}

      {serverError && (
        <div className="mb-6 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400 font-medium text-center">
          {serverError}
        </div>
      )}

      {/* ── Bước 1: Nhập email ── */}
      {step === 1 && (
        <form onSubmit={handleRequestReset} className="space-y-5">
          <Input
            id="forgot-email"
            name="email"
            label="Email"
            type="email"
            placeholder="email@example.com"
            icon={Mail}
            value={email}
            onChange={(e) => { setEmail(e.target.value); setErrors({}); }}
            error={errors.email}
            autoComplete="email"
          />

          <div className="flex justify-center mb-4">
            <ReCAPTCHA
              sitekey={RECAPTCHA_SITE_KEY}
              onChange={(v) => setCaptchaValue(v)}
              onExpired={() => setCaptchaValue(null)}
              theme="dark"
            />
          </div>

          <Button type="submit" loading={loading} className="w-full" size="lg">
            Gửi mã OTP khôi phục
          </Button>
        </form>
      )}

      {/* ── Bước 2: Nhập OTP ── */}
      {step === 2 && (
        <form onSubmit={handleVerifyOtpStep} className="space-y-6">
          <div className="mb-2">
            <p className="block text-sm font-medium text-surface-300 mb-4 text-center">
              Mã xác thực (6 chữ số)
            </p>
            <OtpInput
              value={form.token}
              onChange={(val) => {
                setForm((p) => ({ ...p, token: val }));
                setErrors((p) => ({ ...p, token: '' }));
                setServerError('');
              }}
              error={errors.token}
            />
          </div>

          <div className="flex flex-col gap-3">
            <Button type="submit" loading={loading} className="w-full" size="lg">
              Xác nhận mã OTP
            </Button>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep(1)}
                className="flex-1"
                disabled={loading}
              >
                Quay lại
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleResendOtp}
                className="flex-1"
                disabled={loading || countdown > 0}
              >
                {countdown > 0 ? `${countdown}s` : 'Gửi lại mã'}
              </Button>
            </div>
          </div>
        </form>
      )}

      {/* ── Bước 3: Mật khẩu mới ── */}
      {step === 3 && (
        <form onSubmit={handleResetSubmit} className="space-y-5">
          <Input
            id="reset-password"
            name="newPassword"
            label="Mật khẩu mới"
            type="password"
            placeholder="Ít nhất 8 ký tự"
            icon={Lock}
            value={form.newPassword}
            onChange={handleFormChange}
            error={errors.newPassword}
          />

          <Input
            id="reset-confirm"
            name="confirmPassword"
            label="Xác nhận mật khẩu"
            type="password"
            placeholder="Nhập lại mật khẩu"
            icon={Lock}
            value={form.confirmPassword}
            onChange={handleFormChange}
            error={errors.confirmPassword}
          />

          <div className="flex flex-col gap-3">
            <Button type="submit" loading={loading} className="w-full" size="lg">
              Cập nhật mật khẩu
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setStep(2)}
              className="w-full"
              disabled={loading}
            >
              Quay lại nhập mã
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
