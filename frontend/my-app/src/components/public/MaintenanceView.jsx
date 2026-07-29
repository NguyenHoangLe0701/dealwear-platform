import { useState, useEffect, useRef } from 'react';
import { RefreshCw, Mail, Phone, MapPin, Lock, AlertCircle, KeyRound, ShieldCheck } from 'lucide-react';
import mascotMaintenance from '../../assets/mascot_maintenance.png';
import logoDark from '../../assets/logo DW-04.png';
import useAuth from '../../hooks/useAuth';
import ReCAPTCHA from 'react-google-recaptcha';
import { sendOtp, login as loginService } from '../../services/authService';
import api from '../../services/api';

const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

export default function MaintenanceView() {
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('dealwear_maintenance_settings:v1');
    try {
      const parsed = saved ? JSON.parse(saved) : null;
      return parsed || {
        isMaintenanceMode: false,
        targetDate: '2026-06-30T14:08',
        message: 'Hệ thống đang bảo trì để nâng cấp định kỳ. Chúng tôi xin lỗi vì sự bất tiện này.'
      };
    } catch (e) {
      globalThis.console.error('Error parsing maintenance settings:', e);
      return {
        isMaintenanceMode: false,
        targetDate: '2026-06-30T14:08',
        message: 'Hệ thống đang bảo trì để nâng cấp định kỳ. Chúng tôi xin lỗi vì sự bất tiện này.'
      };
    }
  });

  // Sử dụng dữ liệu cấu hình chuẩn của dự án từ localStorage thay vì set cứng
  const [generalSettings, setGeneralSettings] = useState(() => {
    const saved = localStorage.getItem('dealwear_general_settings:v1');
    try {
      const parsed = saved ? JSON.parse(saved) : null;
      return parsed || {
        sitename: 'DealWear',
        url: 'https://dealwear.vn',
        bio: 'DealWear - Nền tảng Affiliate Marketing chuyên nghiệp.',
        email: 'dealwearaffiliate@gmail.com',
        phone: '0969581049',
        address: 'UTH Cơ sở 3, Quận 12, TP.HCM',
        workingHours: '8:00 - 22:00'
      };
    } catch (e) {
      globalThis.console.error('Error parsing general settings:', e);
      return {
        sitename: 'DealWear',
        url: 'https://dealwear.vn',
        bio: 'DealWear - Nền tảng Affiliate Marketing chuyên nghiệp.',
        email: 'dealwearaffiliate@gmail.com',
        phone: '0969581049',
        address: 'UTH Cơ sở 3, Quận 12, TP.HCM',
        workingHours: '8:00 - 22:00'
      };
    }
  });

  const [timeLeft, setTimeLeft] = useState({ hours: '02', minutes: '45', seconds: '10' });

  // Admin Login Modal State (Ctrl + Shift + F)
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminStep, setAdminStep] = useState(1); // Step 1: Login + Captcha, Step 2: MFA Code, Step 3: Email OTP Verification
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState('');
  const [captchaValue, setCaptchaValue] = useState(null);
  const [mfaInfo, setMfaInfo] = useState(null);
  const [mfaCode, setMfaCode] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [countdown, setCountdown] = useState(0);
  const recaptchaRef = useRef();

  const { verifyMfa, logout, handleOAuth2Login, user } = useAuth();

  // Khi hiển thị trang bảo trì, tự động đăng xuất tất cả người dùng không phải Admin
  useEffect(() => {
    if (user && user.role !== 'ROLE_ADMIN') {
      logout();
    }
  }, [user, logout]);

  // Bộ đếm ngược 60s cho nút Gửi lại mã OTP
  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'f' || e.key === 'F')) {
        e.preventDefault();
        setShowAdminModal(true);
      }
    };
    globalThis.addEventListener('keydown', handleKeyDown);
    return () => globalThis.removeEventListener('keydown', handleKeyDown);
  }, []);

  const resetLoginState = (errorMessage) => {
    setAdminError(errorMessage);
    if (recaptchaRef.current) {
      recaptchaRef.current.reset();
    }
    setCaptchaValue(null);
    setAdminLoading(false);
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAdminError('');
    setSuccessMsg('');
    if (!adminEmail?.includes('@')) {
      setAdminError('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }
    if (!adminPassword) {
      setAdminError('Vui lòng nhập mật khẩu.');
      return;
    }
    if (!captchaValue) {
      setAdminError('Vui lòng xác nhận bạn không phải là người máy (Captcha).');
      return;
    }
    setAdminLoading(true);
    try {
      // Gọi trực tiếp API login (không lưu localStorage ở Bước 1 để tránh lọt session khi chưa xác thực OTP)
      const res = await api.post('/auth/login', { email: adminEmail, password: adminPassword, captchaToken: captchaValue });
      const data = res.data.data;

      // Kiểm tra nếu tài khoản yêu cầu xác thực 2 bước ứng dụng (MFA App)
      if (data.requiresMfa) {
        setMfaInfo({
          requiresMfa: true,
          mfaType: data.mfaType,
          tempToken: data.tempToken
        });
        setAdminStep(2);
        setAdminLoading(false);
        return;
      }

      const u = data.user;

      // Chỉ nhận tài khoản admin, từ chối người dùng thường
      if (u?.role !== 'ROLE_ADMIN' && u?.role !== 'ADMIN') {
        resetLoginState('Truy cập bị từ chối: Tài khoản của bạn không phải là Quản trị viên (Admin).');
        return;
      }

      // TĂNG CƯỜNG BẢO MẬT: Bắt buộc gửi và xác thực Email OTP cho tài khoản Admin
      await sendOtp(adminEmail, 'maintenance');
      setSuccessMsg('Mã xác thực OTP đã được gửi đến email quản trị của bạn.');
      setMfaInfo(u);
      setAdminStep(3);
      setCountdown(60);
      setAdminLoading(false);
    } catch (err) {
      resetLoginState(err?.response?.data?.message || 'Đăng nhập thất bại. Kiểm tra lại email hoặc mật khẩu.');
    }
  };

  const handleVerifyAdminMfa = async (e) => {
    e.preventDefault();
    setAdminError('');
    setSuccessMsg('');
    if (mfaCode?.length !== 6) {
      setAdminError('Mã xác thực phải gồm 6 chữ số.');
      return;
    }
    setAdminLoading(true);
    try {
      const u = await verifyMfa({
        tempToken: mfaInfo.tempToken,
        code: mfaCode,
        rememberMe: false,
      });

      if (u?.role !== 'ROLE_ADMIN' && u?.role !== 'ADMIN') {
        setAdminError('Truy cập bị từ chối: Tài khoản của bạn không phải là Quản trị viên (Admin).');
        await logout();
        setAdminLoading(false);
        return;
      }

      // Chỉ lưu session vào AuthContext/localStorage khi đã xác thực MFA ứng dụng thành công
      handleOAuth2Login(u);
      globalThis.location.href = '/admin';
    } catch (err) {
      setAdminError(err?.response?.data?.message || 'Mã xác thực không hợp lệ hoặc đã hết hạn.');
      setAdminLoading(false);
    }
  };

  const handleVerifyEmailOtp = async (e) => {
    e.preventDefault();
    setAdminError('');
    setSuccessMsg('');
    if (mfaCode?.length !== 6) {
      setAdminError('Mã xác thực OTP phải gồm 6 chữ số.');
      return;
    }
    setAdminLoading(true);
    try {
      // Gọi xác thực OTP qua email
      await api.post('/auth/verify-reset-otp', { email: adminEmail, token: mfaCode });
      if (mfaInfo) {
        // Chỉ lưu session sau khi xác thực OTP Email thành công
        handleOAuth2Login(mfaInfo);
      }
      globalThis.location.href = '/admin';
    } catch (err) {
      setAdminError(err?.response?.data?.message || 'Mã OTP không chính xác hoặc đã hết hạn.');
      setAdminLoading(false);
    }
  };

  const handleResendEmailOtp = async () => {
    setAdminError('');
    setSuccessMsg('');
    setAdminLoading(true);
    try {
      await sendOtp(adminEmail, 'maintenance');
      setSuccessMsg('Mã OTP mới đã được gửi lại vào email của bạn.');
      setCountdown(60);
    } catch (err) {
      setAdminError(err?.response?.data?.message || 'Không thể gửi lại mã OTP. Vui lòng thử lại sau.');
    }
    setAdminLoading(false);
  };

  useEffect(() => {
    const fetchBackendSettings = async () => {
      try {
        const [mRes, gRes] = await Promise.all([
          api.get('/auth/system-settings/maintenance'),
          api.get('/auth/system-settings/general')
        ]);
        if (mRes.data) {
          setSettings(mRes.data);
          localStorage.setItem('dealwear_maintenance_settings:v1', JSON.stringify(mRes.data));
        }
        if (gRes.data) {
          setGeneralSettings(gRes.data);
          localStorage.setItem('dealwear_general_settings:v1', JSON.stringify(gRes.data));
        }
      } catch (err) {
        globalThis.console.error('Error fetching system settings from backend:', err);
      }
    };
    fetchBackendSettings();

    const syncSetting = (key, setter) => {
      const saved = localStorage.getItem(key);
      if (!saved) return;
      try {
        const parsed = JSON.parse(saved);
        if (parsed) setter(parsed);
      } catch (err) {
        globalThis.console.warn(`Error parsing ${key}:`, err);
      }
    };

    const handleStorageChange = (e) => {
      if (!e || e.key === 'dealwear_maintenance_settings:v1') {
        syncSetting('dealwear_maintenance_settings:v1', setSettings);
      }
      if (!e || e.key === 'dealwear_general_settings:v1') {
        syncSetting('dealwear_general_settings:v1', setGeneralSettings);
      }
    };
    globalThis.addEventListener('storage', handleStorageChange);
    return () => globalThis.removeEventListener('storage', handleStorageChange);
  }, []);

  // Tự động đồng bộ và tính toán mốc thời gian tương lai nếu mốc cũ đã qua hoặc khi mở trên trình duyệt khác
  const [targetDate, setTargetDate] = useState(() => settings?.targetDate || '2026-06-27T22:30');

  useEffect(() => {
    const timer = setTimeout(() => {
      let dateStr = settings?.targetDate || '2026-06-27T22:30';
      if (new Date(dateStr).getTime() <= Date.now()) {
        const future = new Date(Date.now() + 2 * 60 * 60 * 1000 + 45 * 60 * 1000 + 10 * 1000);
        const year = future.getFullYear();
        const month = String(future.getMonth() + 1).padStart(2, '0');
        const day = String(future.getDate()).padStart(2, '0');
        const hours = String(future.getHours()).padStart(2, '0');
        const minutes = String(future.getMinutes()).padStart(2, '0');
        dateStr = `${year}-${month}-${day}T${hours}:${minutes}`;
        try {
          const currentSettings = localStorage.getItem('dealwear_maintenance_settings:v1');
          const parsed = currentSettings ? JSON.parse(currentSettings) : { isMaintenanceMode: false, message: 'Hệ thống DealWear Affiliate đang thực hiện nâng cấp cơ sở hạ tầng nhằm nâng cao chất lượng dịch vụ và tính bảo mật.' };
          parsed.targetDate = dateStr;
          localStorage.setItem('dealwear_maintenance_settings:v1', JSON.stringify(parsed));
        } catch (e) {
          globalThis.console.error(e);
        }
      }
      setTargetDate(dateStr);
    }, 0);
    return () => clearTimeout(timer);
  }, [settings?.targetDate]);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const targetTime = new Date(targetDate).getTime();
      const now = Date.now();
      const difference = targetTime - now;

      if (difference > 0) {
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((difference / 1000 / 60) % 60);
        const seconds = Math.floor((difference / 1000) % 60);

        setTimeLeft({
          hours: String(hours).padStart(2, '0'),
          minutes: String(minutes).padStart(2, '0'),
          seconds: String(seconds).padStart(2, '0')
        });
      } else {
        setTimeLeft({ hours: '00', minutes: '00', seconds: '00' });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const handleCheckRetry = () => {
    globalThis.location.reload();
  };

  // Định dạng ngày giờ hoàn thành cụ thể
  const formattedTargetDate = (() => {
    try {
      const dateObj = new Date(targetDate);
      const hrs = String(dateObj.getHours()).padStart(2, '0');
      const mins = String(dateObj.getMinutes()).padStart(2, '0');
      const day = String(dateObj.getDate()).padStart(2, '0');
      const month = String(dateObj.getMonth() + 1).padStart(2, '0');
      const year = dateObj.getFullYear();
      return `${hrs}:${mins} ngày ${day}/${month}/${year}`;
    } catch (e) {
      globalThis.console.warn('Error formatting target date:', e);
      return targetDate;
    }
  })();

  return (
    <div className="h-dvh w-dvw bg-[#0d1117] flex flex-col items-center justify-center p-3 sm:p-4 relative overflow-hidden select-none font-sans">
      {/* Studio Lighting & Glow Effects */}
      <div className="absolute top-0 left-1/4 w-[400px] h-[400px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#161b22_1px,transparent_1px),linear-gradient(to_bottom,#161b22_1px,transparent_1px)] bg-[size:3rem_3rem] opacity-30 pointer-events-none" />

      {/* Main Container — Perfectly fitted onto a single screen (16:9 viewport) */}
      <div className="relative max-w-4xl w-full bg-[#161b22]/90 backdrop-blur-2xl border border-[#30363d] rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.9)] p-5 sm:p-8 md:p-10 text-center flex flex-col items-center gap-6 animate-scale-up max-h-[96vh] overflow-hidden z-10">
        
        {/* BACKGROUND MASCOT: Phóng to cực đại cho cả Mobile, Tablet và Desktop, nằm bên trái, cắt 1 nửa, chìm xuống dưới */}
        <div 
          className="absolute -left-48 sm:-left-64 md:-left-72 top-1/2 -translate-y-1/2 w-[420px] sm:w-[580px] md:w-[700px] h-[420px] sm:h-[580px] md:h-[700px] pointer-events-none select-none z-0 opacity-25 sm:opacity-30 md:opacity-40 blur-[1px] group"
          style={{ WebkitMaskImage: 'radial-gradient(circle at 45% 50%, black 50%, transparent 85%)', maskImage: 'radial-gradient(circle at 45% 50%, black 50%, transparent 85%)' }}
        >
          <div className="absolute inset-0 bg-linear-to-r from-amber-500/20 to-emerald-500/20 rounded-full blur-[80px] animate-pulse" />
          <img loading="lazy"
            src={mascotMaintenance}
            alt="DealWear Maintenance Mascot Background"
            className="w-full h-full object-contain drop-shadow-[0_0_50px_rgba(0,0,0,0.8)] mix-blend-screen"
          />
        </div>

        {/* NỘI DUNG CHÍNH: Nổi lên trên (z-10) */}
        <div className="relative z-10 flex flex-col items-center gap-5 w-full max-w-3xl mx-auto py-1 sm:py-2">
          
          {/* Logo & Platform Name: Brand DW Style (Stacked text) */}
          <div className="w-full flex items-center justify-center gap-2.5 sm:gap-3 mb-2 shrink-0 mx-auto -translate-x-[4px]">
            <img loading="lazy" src={logoDark} alt="DealWear Logo" className="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow-[0_0_15px_rgba(255,255,255,0.15)] shrink-0" />
            <div className="flex flex-col text-left justify-center shrink-0">
              <span className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-none drop-shadow">
                {generalSettings.sitename}
              </span>
              <span className="text-[11px] sm:text-xs font-black tracking-widest text-[#5865F2] uppercase mt-1 drop-shadow">
                DEALS TỐT NHẤT
              </span>
            </div>
          </div>

          {/* Main Text: Bold, premium typography in white followed by a short clean sub-text */}
          <div className="space-y-3 max-w-lg shrink-0">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight leading-tight drop-shadow-md">
              Hệ thống đang được bảo trì định kỳ
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed font-medium drop-shadow">
              {settings?.message || 'Hệ thống DealWear Affiliate đang thực hiện nâng cấp cơ sở hạ tầng nhằm nâng cao chất lượng dịch vụ và tính bảo mật.'} Dự kiến hoàn thành vào: <span className="text-emerald-400 font-bold">{formattedTargetDate}</span>.
            </p>
            <p className="text-amber-400/90 text-xs sm:text-sm font-semibold tracking-wide drop-shadow">
              Chân thành xin lỗi Quý khách vì sự bất tiện này.
            </p>
          </div>

          {/* Countdown Timer: An active countdown displaying large, crisp glowing red numbers */}
          <div className="w-full flex items-center justify-center gap-2 sm:gap-3 text-4xl sm:text-5xl font-black text-red-500 tracking-tight drop-shadow-[0_0_30px_rgba(239,68,68,0.6)] my-1 shrink-0">
            <span>{timeLeft.hours}</span>
            <span className="text-red-500/60">:</span>
            <span>{timeLeft.minutes}</span>
            <span className="text-red-500/60">:</span>
            <span>{timeLeft.seconds}</span>
          </div>

          {/* Nút tải lại trang */}
          <div className="flex justify-center w-full shrink-0">
            <button
              type="button"
              onClick={handleCheckRetry}
              className="px-8 py-3 rounded-xl bg-[#21262d] hover:bg-[#30363d] text-slate-200 font-bold border border-[#30363d] shadow-xl transition active:scale-95 flex items-center justify-center gap-2 cursor-pointer text-xs sm:text-sm backdrop-blur-md"
            >
              <RefreshCw className="w-3.5 h-3.5 text-emerald-400" /> 
              Thử tải lại trang
            </button>
          </div>

          {/* THIẾT KẾ GỌN NHẸ & KHÔNG BORDER: Tối ưu căn chỉnh thẳng hàng cho Mobile (xếp dọc giữa) và Tablet/Desktop (xếp ngang) */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-center gap-4 sm:gap-8 md:gap-12 w-full pt-3 mt-1 shrink-0 mx-auto max-w-fit sm:max-w-none">
            
            {/* Email */}
            <a href={`mailto:${generalSettings.email}`} className="flex items-center gap-3 group cursor-pointer transition">
              <Mail className="w-4 h-4 text-slate-400 group-hover:text-emerald-400 transition-colors shrink-0" />
              <div className="text-left">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block leading-none mb-1">Email hỗ trợ</span>
                <span className="text-xs font-extrabold text-white group-hover:text-emerald-400 transition-colors block leading-none">{generalSettings.email}</span>
              </div>
            </a>

            {/* Hotline */}
            <a href={`tel:${generalSettings.phone}`} className="flex items-center gap-3 group cursor-pointer transition">
              <Phone className="w-4 h-4 text-slate-400 group-hover:text-cyan-400 transition-colors shrink-0" />
              <div className="text-left">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block leading-none mb-1">Hotline CSKH</span>
                <span className="text-xs font-extrabold text-white group-hover:text-cyan-400 transition-colors block leading-none">{generalSettings.phone}</span>
              </div>
            </a>

            {/* Văn phòng & Giờ làm việc */}
            <div className="flex items-center gap-3 group transition">
              <MapPin className="w-4 h-4 text-slate-400 group-hover:text-amber-400 transition-colors shrink-0" />
              <div className="text-left">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block leading-none mb-1">Văn phòng ({generalSettings.workingHours})</span>
                <span className="text-xs font-extrabold text-white group-hover:text-amber-400 transition-colors block leading-none">{generalSettings.address}</span>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* ADMIN LOGIN MODAL (Ctrl + Shift + F) */}
      {showAdminModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md bg-[#161b22] border border-[#30363d] rounded-2xl p-6 sm:p-8 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.9)] text-left animate-scale-up">
            <button
              type="button"
              onClick={() => { setShowAdminModal(false); setAdminError(''); setSuccessMsg(''); setAdminStep(1); setMfaCode(''); setCaptchaValue(null); setCountdown(0); }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors cursor-pointer text-xl font-bold p-2"
            >
              ✕
            </button>

            {adminStep === 1 && (
              <>
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                    <Lock className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">Đăng nhập Quản trị viên</h3>
                    <p className="text-xs text-slate-400 font-medium">Xác thực tài khoản Admin để vào Dashboard</p>
                  </div>
                </div>

                {adminError && (
                  <div className="mb-4 p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs sm:text-sm font-semibold leading-relaxed flex items-center gap-2.5 animate-shake">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                    <span>{adminError}</span>
                  </div>
                )}

                <form onSubmit={handleAdminLogin} className="space-y-4">
                  <div>
                    <label htmlFor="admin-email-input" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                      Email quản trị <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="admin-email-input"
                      type="email"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="admin@dealwear.vn"
                      required
                      autoFocus
                      className="w-full bg-[#0d1117] border border-[#30363d] focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition font-medium"
                    />
                  </div>

                  <div>
                    <label htmlFor="admin-password-input" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                      Mật khẩu <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="admin-password-input"
                      type="password"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className="w-full bg-[#0d1117] border border-[#30363d] focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition font-medium"
                    />
                  </div>

                  <div className="flex justify-center py-1">
                    <ReCAPTCHA
                      ref={recaptchaRef}
                      sitekey={RECAPTCHA_SITE_KEY || '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI'}
                      onChange={(value) => setCaptchaValue(value)}
                      onExpired={() => setCaptchaValue(null)}
                      theme="dark"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={adminLoading}
                      className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-slate-900 font-black rounded-xl shadow-lg shadow-emerald-500/20 transition flex items-center justify-center gap-2 text-sm disabled:opacity-50 cursor-pointer"
                    >
                      {adminLoading ? 'Đang xác thực...' : 'Đăng nhập & Tiếp tục'}
                    </button>
                  </div>
                </form>
              </>
            )}

            {adminStep === 2 && (
              <>
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                    <KeyRound className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">Xác thực 2 bước (MFA)</h3>
                    <p className="text-xs text-slate-400 font-medium">
                      {mfaInfo?.mfaType === 'EMAIL' 
                        ? 'Vui lòng kiểm tra email và nhập mã xác thực gồm 6 chữ số để tiếp tục.' 
                        : 'Vui lòng mở ứng dụng Google Authenticator và nhập mã 6 chữ số.'}
                    </p>
                  </div>
                </div>

                {adminError && (
                  <div className="mb-4 p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs sm:text-sm font-semibold leading-relaxed flex items-center gap-2.5 animate-shake">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                    <span>{adminError}</span>
                  </div>
                )}

                <form onSubmit={handleVerifyAdminMfa} className="space-y-4">
                  <div>
                    <label htmlFor="admin-mfa-input" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                      Mã xác thực (6 chữ số) <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="admin-mfa-input"
                      type="text"
                      maxLength={6}
                      value={mfaCode}
                      onChange={(e) => setMfaCode(e.target.value)}
                      placeholder="123456"
                      required
                      autoFocus
                      className="w-full bg-[#0d1117] border border-[#30363d] focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition font-medium tracking-widest text-center text-lg"
                    />
                  </div>

                  <div className="pt-2 space-y-2">
                    <button
                      type="submit"
                      disabled={adminLoading}
                      className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-slate-900 font-black rounded-xl shadow-lg shadow-emerald-500/20 transition flex items-center justify-center gap-2 text-sm disabled:opacity-50 cursor-pointer"
                    >
                      {adminLoading ? 'Đang xác thực...' : 'Xác thực & Vào Dashboard'}
                    </button>

                    <button
                      type="button"
                      onClick={() => { setAdminStep(1); setAdminError(''); setSuccessMsg(''); setMfaCode(''); setCaptchaValue(null); }}
                      className="w-full py-2.5 bg-transparent hover:bg-[#21262d] text-slate-400 hover:text-white font-semibold rounded-xl transition text-xs cursor-pointer border border-transparent hover:border-[#30363d]"
                    >
                      Quay lại đăng nhập
                    </button>
                  </div>
                </form>
              </>
            )}

            {adminStep === 3 && (
              <>
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                    <ShieldCheck className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">Xác thực Email Bảo mật</h3>
                    <p className="text-xs text-slate-400 font-medium">
                      Mã OTP đã được gửi đến <span className="text-emerald-400 font-bold">{adminEmail}</span>
                    </p>
                  </div>
                </div>

                {successMsg && (
                  <div className="mb-4 p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs sm:text-sm font-semibold leading-relaxed flex items-center gap-2.5">
                    <span>{successMsg}</span>
                  </div>
                )}

                {adminError && (
                  <div className="mb-4 p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs sm:text-sm font-semibold leading-relaxed flex items-center gap-2.5 animate-shake">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                    <span>{adminError}</span>
                  </div>
                )}

                <form onSubmit={handleVerifyEmailOtp} className="space-y-4">
                  <div>
                    <label htmlFor="admin-otp-email-input" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                      Mã OTP xác thực (6 chữ số) <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="admin-otp-email-input"
                      type="text"
                      maxLength={6}
                      value={mfaCode}
                      onChange={(e) => setMfaCode(e.target.value)}
                      placeholder="123456"
                      required
                      autoFocus
                      className="w-full bg-[#0d1117] border border-[#30363d] focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition font-medium tracking-widest text-center text-lg"
                    />
                  </div>

                  <div className="pt-2 space-y-2">
                    <button
                      type="submit"
                      disabled={adminLoading}
                      className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-slate-900 font-black rounded-xl shadow-lg shadow-emerald-500/20 transition flex items-center justify-center gap-2 text-sm disabled:opacity-50 cursor-pointer"
                    >
                      {adminLoading ? 'Đang kiểm tra...' : 'Xác nhận & Vào Dashboard'}
                    </button>

                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => { setAdminStep(1); setAdminError(''); setSuccessMsg(''); setMfaCode(''); setCaptchaValue(null); setCountdown(0); }}
                        className="flex-1 py-2.5 bg-transparent hover:bg-[#21262d] text-slate-400 hover:text-white font-semibold rounded-xl transition text-xs cursor-pointer border border-transparent hover:border-[#30363d]"
                      >
                        Quay lại
                      </button>
                      <button
                        type="button"
                        onClick={handleResendEmailOtp}
                        disabled={adminLoading || countdown > 0}
                        className="flex-1 py-2.5 bg-[#21262d] hover:bg-[#30363d] text-slate-200 font-semibold rounded-xl transition text-xs cursor-pointer border border-[#30363d] disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {countdown > 0 ? `Gửi lại sau (${countdown}s)` : 'Gửi lại mã OTP'}
                      </button>
                    </div>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
