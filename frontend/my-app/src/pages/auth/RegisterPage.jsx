/**
 * RegisterPage — name, email, phone, password, confirm password.
 */
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Phone } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import OtpInput from '../../components/ui/OtpInput';
import useAuth from '../../hooks/useAuth';
import {
  validateEmail,
  validatePassword,
  validateConfirmPassword,
  validateRequired,
  validatePhone,
} from '../../utils/validators';
import { GOOGLE_AUTH_URL, FACEBOOK_AUTH_URL, sendOtp } from '../../services/authService';
import ReCAPTCHA from 'react-google-recaptcha';

const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

const truncateValue = (name, value) => {
  const limits = { name: 50, email: 100, phone: 15, password: 40, confirmPassword: 40, otp: 6 };
  return (limits[name] && value.length > limits[name]) ? value.slice(0, limits[name]) : value;
};

const getValidationError = (name, value, currentForm) => {
  switch (name) {
    case 'name':
      return value.length === 50 ? 'Họ tên không được vượt quá 50 ký tự' : validateRequired(value, 'Họ tên');
    case 'email':
      if (value.length === 100) return 'Email không được vượt quá 100 ký tự';
      return value ? validateEmail(value) : 'Email không được để trống';
    case 'phone':
      return value ? validatePhone(value) : 'Số điện thoại không được để trống';
    case 'password':
      return validatePassword(value);
    case 'confirmPassword':
      return validateConfirmPassword(currentForm.password, value);
    case 'otp':
      return /^\d{6}$/.test(value) ? '' : 'Mã OTP phải là 6 chữ số';
    default:
      return '';
  }
};

const OtpButtonText = ({ countdown }) => {
  if (countdown > 0) return `${countdown}s`;
  return 'Gửi lại mã';
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, setGlobalLoading } = useAuth();

  const [step, setStep] = useState(1); // 1: Info, 2: OTP Verification
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    otp: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [captchaValue, setCaptchaValue] = useState(null);
  const [countdown, setCountdown] = useState(0);
  const [otpSuccess, setOtpSuccess] = useState(false);

  // Countdown timer for Resend OTP
  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const handleSendOtp = async () => {
    console.log('Attempting to send OTP to:', form.email);
    setLoading(true);
    setServerError('');
    try {
      await sendOtp(form.email);
      console.log('OTP sent successfully, moving to step 2');
      setStep(2);
      setCountdown(60);
      setSuccessMessage('Mã xác thực đã được gửi tới email của bạn!');
    } catch (err) {
      console.error('Error sending OTP:', err);
      setServerError(err.response?.data?.message || 'Không thể gửi mã OTP. Vui lòng thử lại.');
    }
      setLoading(false);
  };

  const handleChange = (e) => {
    let { name, value } = e.target;
    value = truncateValue(name, value);

    setForm((p) => ({ ...p, [name]: value }));
    setServerError('');
    setSuccessMessage('');

    const error = getValidationError(name, value, form);
    
    setErrors((prev) => {
      const newErrors = { ...prev, [name]: error };
      if (name === 'password' && form.confirmPassword) {
        newErrors.confirmPassword = validateConfirmPassword(value, form.confirmPassword);
      }
      return newErrors;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (step === 1) {
      const newErrors = {
        name: validateRequired(form.name, 'Họ tên'),
        email: validateEmail(form.email),
        phone: validatePhone(form.phone),
        password: validatePassword(form.password),
        confirmPassword: validateConfirmPassword(form.password, form.confirmPassword),
      };
      setErrors(newErrors);
      console.log('Form submitted, step:', step);
      if (Object.values(newErrors).some(Boolean)) {
        console.log('Form validation failed');
        return;
      }

      if (!agreed) {
        setServerError('Vui lòng đồng ý với điều khoản sử dụng');
        return;
      }

      if (!captchaValue) {
        console.log('DEBUG: Captcha token is missing');
        setServerError('Vui lòng xác nhận bạn không phải là người máy');
        return;
      }
      console.log('DEBUG: Captcha validated, token length:', captchaValue?.length || 0);

      console.log('DEBUG: All validations passed, calling handleSendOtp...');
      await handleSendOtp();
      return;
    }

    // Step 2: Verification
    const otpError = /^\d{6}$/.test(form.otp) ? '' : 'Vui lòng nhập mã OTP 6 số';
    if (otpError) {
      setErrors((p) => ({ ...p, otp: otpError }));
      return;
    }

    setLoading(true);
    try {
      const u = await register({ ...form, captchaToken: captchaValue });
      setOtpSuccess(true);
      setSuccessMessage('Đăng ký thành công! Đang chuyển hướng...');
      setTimeout(() => {
        if (u.role === 'ROLE_ADMIN') {
          navigate('/admin/users');
        } else {
          navigate('/');
        }
      }, 2000);
    } catch (err) {
      let serverMsg = 'Đăng ký thất bại. Vui lòng thử lại.';
      if (err.response?.data) {
        serverMsg = typeof err.response.data === 'string' 
          ? err.response.data 
          : err.response.data.message;
      }
      setServerError(serverMsg);
    }
      setLoading(false);
  };

  return (
    <div className="animate-fade-in">
      <h2 className="text-2xl font-bold text-surface-100 mb-2">
        {step === 1 ? 'Tạo tài khoản mới' : 'Xác thực Email'}
      </h2>
      <p className="text-surface-400 mb-8">
        {step === 1 
          ? 'Bắt đầu kiếm hoa hồng từ Shopee ngay hôm nay' 
          : `Chúng tôi đã gửi mã xác thực đến ${form.email}`}
      </p>

      {successMessage && (
        <div className="mb-6 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-sm text-emerald-400 font-medium text-center">
          {successMessage}
        </div>
      )}

      {serverError && (
        <div className="mb-6 px-4 py-3 rounded-xl bg-danger-500/10 border border-danger-500/20 text-sm text-danger-400 text-center">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {step === 1 ? (
          <>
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
              maxLength={50}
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
              maxLength={100}
            />

            <Input
              id="register-phone"
              name="phone"
              label="Số điện thoại"
              placeholder="0123456789"
              icon={Phone}
              value={form.phone}
              onChange={handleChange}
              error={errors.phone}
              autoComplete="tel"
              maxLength={11}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                id="register-password"
                name="password"
                label="Mật khẩu"
                type="password"
                placeholder="Ít nhất 8 ký tự"
                icon={Lock}
                value={form.password}
                onChange={handleChange}
                error={errors.password}
                autoComplete="new-password"
                maxLength={40}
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
                maxLength={40}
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
                <Link to="/terms" className="text-surface-100 hover:underline font-medium">Điều khoản sử dụng</Link>
                {' '}và{' '}
                <Link to="/privacy" className="text-surface-100 hover:underline font-medium">Chính sách bảo mật</Link>
              </span>
            </label>

            {RECAPTCHA_SITE_KEY && (
              <div className="flex justify-center mb-4">
                <ReCAPTCHA
                  sitekey={RECAPTCHA_SITE_KEY}
                  onChange={(value) => setCaptchaValue(value)}
                  theme="dark"
                />
              </div>
            )}

            <Button type="submit" loading={loading} className="w-full" size="lg">
              Đăng ký tài khoản
            </Button>
          </>
        ) : (
          <div className="space-y-6">
            <div className="mb-2">
              <p className="block text-sm font-medium text-surface-300 mb-4 text-center">
                Mã xác thực (6 chữ số)
              </p>
              <OtpInput
                value={form.otp}
                onChange={(val) => {
                  setForm(p => ({ ...p, otp: val }));
                  setErrors(p => ({ ...p, otp: '' }));
                  setOtpSuccess(false);
                }}
                error={errors.otp}
                isSuccess={otpSuccess}
              />
            </div>
            
            <div className="flex flex-col gap-3">
              <Button type="submit" loading={loading} className="w-full" size="lg">
                Xác nhận đăng ký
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
                  onClick={handleSendOtp} 
                  className="flex-1"
                  disabled={loading || countdown > 0}
                >
                  <OtpButtonText countdown={countdown} />
                </Button>
              </div>
            </div>
          </div>
        )}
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
        Đã có tài khoản?{' '}
        <Link to="/login" className="text-surface-100 hover:underline font-medium transition-all">
          Đăng nhập
        </Link>
      </p>
    </div>
  );
}
