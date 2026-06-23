import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  Lock, Key, Smartphone, Monitor, Globe,
  LogOut, AlertTriangle, Check,
  AppWindow, Wifi, MapPin, Clock, ShieldCheck, ShieldAlert,
  QrCode, Copy, CheckCircle2, Mail, ChevronDown, ChevronUp
} from 'lucide-react';
import { Card, Button, Badge, Input, Modal } from '../../../components/ui';
import * as authService from '../../../services/authService';
import useAuth from '../../../hooks/useAuth';
import { toast } from 'react-hot-toast';

/* ── Toggle Switch ───────────────────────────────────────── */
function ToggleSwitch({ checked, onChange, id }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={`
        relative w-11 h-6 rounded-full transition-all duration-300 cursor-pointer flex-shrink-0
        ${checked
          ? 'bg-brand-500 shadow-[0_0_12px_rgba(var(--brand-rgb),0.3)]'
          : 'bg-surface-600 hover:bg-surface-500'}
      `}
    >
      <span
        className={`
          absolute top-[3px] w-[18px] h-[18px] rounded-full bg-white shadow-md
          transition-all duration-300 ease-out
          ${checked ? 'left-[22px] scale-110' : 'left-[3px] scale-100'}
        `}
      />
    </button>
  );
}

ToggleSwitch.propTypes = {
  checked: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
  id: PropTypes.string.isRequired,
};

/* ── Password Strength Indicator ─────────────────────────── */
function PasswordStrength({ password }) {
  if (!password) return null;

  let strength = 0;
  if (password.length >= 8) strength += 1;
  if (/[A-Z]/.test(password)) strength += 1;
  if (/\d/.test(password)) strength += 1;
  if (/[^A-Za-z0-9]/.test(password)) strength += 1;

  const labels = ['Yếu', 'Trung bình', 'Khá', 'Mạnh'];
  const colors = ['bg-danger-500', 'bg-warning-500', 'bg-info-500', 'bg-success-500'];
  
  const strengthColor = strength > 0 ? colors[strength - 1] : '';
  const strengthLabel = strength > 0 ? labels[strength - 1] : '';

  return (
    <div className="mt-2">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={`strength-bar-${i}`}
            className={`h-1 flex-1 rounded-full transition-all duration-300 ${
              i < strength ? strengthColor : 'bg-surface-700'
            }`}
          />
        ))}
      </div>
      {strength > 0 && (
        <p className={`text-[10px] mt-1 ${strengthColor.replace('bg-', 'text-')}`}>
          Độ mạnh: {strengthLabel}
        </p>
      )}
    </div>
  );
}

PasswordStrength.propTypes = {
  password: PropTypes.string,
};

/* ── Main Component ──────────────────────────────────────── */
export default function SecuritySettings() {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [twoFA, setTwoFA] = useState(false);
  const [showSetup2FA, setShowSetup2FA] = useState(false);
  const [mfaType, setMfaType] = useState('EMAIL');
  const [mfaSetupData, setMfaSetupData] = useState(null);
  const [mfaCode, setMfaCode] = useState('');
  const [savingMfa, setSavingMfa] = useState(false);
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [copied, setCopied] = useState(false);
  const [visibleCount, setVisibleCount] = useState(3);
  const [isGoogleVerified, setIsGoogleVerified] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const { user, updateUserLocal } = useAuth();

  useEffect(() => {
    if (user?.mfaEnabled) {
      const timer = setTimeout(() => {
        setTimeout(() => setTwoFA(true), 0);
        setMfaType(user.mfaType || 'EMAIL');
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [user]);

  const handleSetupApp = async () => {
    try {
      const res = await authService.setupMfaApp();
      setMfaSetupData(res.data.data);
    } catch (e) {
      console.error(e);
      showAlertModal({ type: 'error', title: 'Lỗi', description: 'Không thể tải mã QR' });
    }
  };

  const handleSetupEmail = async () => {
    try {
      await authService.setupMfaEmail();
      setEmailOtpSent(true);
      showAlertModal({ type: 'success', title: 'Thành công!', description: 'Đã gửi mã xác nhận đến email của bạn.' });
    } catch (e) {
      console.error(e);
      showAlertModal({ type: 'error', title: 'Lỗi', description: 'Gửi email thất bại' });
    }
  };

  const handleEnable2FA = async () => {
    if ((mfaType === 'APP' || mfaType === 'EMAIL') && (!mfaCode || mfaCode.length !== 6)) {
      showAlertModal({ type: 'error', title: 'Lỗi', description: 'Vui lòng nhập mã 6 số' });
      return;
    }
    setSavingMfa(true);
    try {
      await authService.enableMfa({
        type: mfaType,
        secret: mfaType === 'APP' ? mfaSetupData?.secret : null,
        code: mfaCode
      });
      setTimeout(() => setTwoFA(true), 0);
      setShowSetup2FA(false);
      setMfaCode('');
      setEmailOtpSent(false);
      updateUserLocal({ mfaEnabled: true, mfaType: mfaType });
      showAlertModal({ type: 'success', title: 'Thành công!', description: 'Đã bật xác thực 2 lớp thành công!' });
    } catch (e) {
      console.error(e);
      showAlertModal({ type: 'error', title: 'Lỗi', description: e.response?.data?.message || 'Kích hoạt thất bại' });
    }
      setSavingMfa(false);
  };

  const handleDisable2FA = async () => {
    try {
      await authService.disableMfa();
      setTwoFA(false);
      setShowSetup2FA(false);
      updateUserLocal({ mfaEnabled: false, mfaType: null });
      showAlertModal({ type: 'success', title: 'Thành công!', description: 'Đã tắt xác thực 2 lớp.' });
    } catch (e) {
      console.error(e);
      showAlertModal({ type: 'error', title: 'Lỗi', description: 'Tắt xác thực thất bại' });
    }
  };

  const showAlertModal = ({ id, type = 'success', title, description }) => {
    toast.custom((t) => (
      <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} flex flex-col items-center bg-surface-900 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.15)] pointer-events-auto p-8 w-[420px] mt-[20vh] border border-surface-700 text-surface-100`}>
        <div className={`w-[84px] h-[84px] rounded-full border-[4px] flex items-center justify-center mb-5 mt-2 ${type === 'success' ? 'border-green-100' : 'border-red-100'}`}>
          {type === 'success' ? (
            <Check className="w-12 h-12 text-green-500" strokeWidth={2.5} />
          ) : (
            <AlertTriangle className="w-10 h-10 text-red-500" strokeWidth={2.5} />
          )}
        </div>
        <h2 className="text-[26px] font-semibold mb-3 text-center tracking-tight text-surface-50">
          {title}
        </h2>
        {description && (
          <p className="text-[15px] text-center mb-8 px-4 leading-relaxed text-surface-400">
            {description}
          </p>
        )}
        <div className="flex gap-3 justify-center w-full mt-2">
          <Button 
            className={`px-10 py-2.5 text-white font-medium text-[15px] rounded-md shadow-sm transition-colors ${type === 'success' ? 'bg-blue-500 hover:bg-blue-600' : 'bg-red-500 hover:bg-red-600'}`} 
            onClick={() => toast.remove(t.id)}
          >
            OK
          </Button>
        </div>
      </div>
    ), { id: id || `alert-${crypto.randomUUID()}`, duration: 5000, position: 'top-center' });
  };

  const showConfirmModal = ({ id, title, description, confirmText, onConfirm }) => {
    toast.custom((t) => (
      <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} flex flex-col items-center bg-surface-900 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.15)] pointer-events-auto p-8 w-[420px] mt-[20vh] border border-surface-700 text-surface-100`}>
        <div className="w-[84px] h-[84px] rounded-full border-[4px] border-red-100 flex items-center justify-center mb-5 mt-2">
          <AlertTriangle className="w-10 h-10 text-red-500" strokeWidth={2.5} />
        </div>
        <h2 className="text-[26px] font-semibold mb-3 text-center tracking-tight text-surface-50">
          {title}
        </h2>
        <p className="text-[15px] text-center mb-8 px-4 leading-relaxed text-surface-400">
          {description}
        </p>
        <div className="flex gap-3 justify-center w-full">
          <Button 
            variant="ghost" 
            className="px-8 py-2.5 bg-surface-800 hover:bg-surface-700 text-surface-200 font-medium text-[15px] rounded-md transition-colors" 
            onClick={() => toast.remove(t.id)}
          >
            Hủy bỏ
          </Button>
          <Button 
            variant="danger" 
            className="px-8 py-2.5 bg-red-500 hover:bg-red-600 text-white font-medium text-[15px] rounded-md shadow-sm transition-colors" 
            onClick={() => {
              toast.remove(t.id);
              onConfirm();
            }}
          >
            {confirmText || 'Xác nhận'}
          </Button>
        </div>
      </div>
    ), { 
      id: id || 'confirm-toast',
      duration: 15000,
      position: 'top-center'
    });
  };

  const confirmDisable2FA = () => {
    showConfirmModal({
      id: 'disable-2fa-toast',
      title: 'Tắt xác thực 2 lớp?',
      description: 'Tài khoản của bạn sẽ bị giảm mức độ bảo vệ. Đảm bảo rằng bạn thực sự muốn tiếp tục thao tác này!',
      confirmText: 'Vẫn tắt',
      onConfirm: handleDisable2FA
    });
  };

  const getDeviceIcon = (name) => {
    const n = name.toLowerCase();
    if (n.includes('chrome') || n.includes('firefox') || n.includes('edge')) return AppWindow;
    if (n.includes('iphone') || n.includes('android')) return Smartphone;
    if (n.includes('mac') || n.includes('windows')) return Monitor;
    return Globe;
  };

  useEffect(() => {
    let isMounted = true;
    const fetchSessions = async () => {
      setLoading(true);
      try {
        const res = await authService.getSessions();
        if (isMounted) {
          const sessions = res.data.data;
          const formattedSessions = sessions.map(s => ({
            id: s.id || s.sessionId,
            browser: s.deviceName ? s.deviceName.split(' — ')[0] : 'Unknown',
            os: s.deviceName && s.deviceName.includes(' — ') ? s.deviceName.split(' — ')[1] : (s.osName || 'Unknown'),
            ip: s.ipAddress,
            location: s.location || 'Unknown',
            time: s.createdAt ? new Date(s.createdAt).toLocaleString('vi-VN') : 'Unknown',
            current: s.current === true || s.isCurrent === true,
            icon: getDeviceIcon(s.deviceName || '')
          }));
          setDevices(formattedSessions);
        }
      } catch (err) {
        console.error('Failed to fetch sessions:', err);
      }
      if (isMounted) setLoading(false);
    };

    fetchSessions();
    return () => { isMounted = false; };
  }, []);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [passwordErrors, setPasswordErrors] = useState({});

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
    if (passwordErrors[name]) {
      setPasswordErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validatePassword = () => {
    const errors = {};
    if (!isGoogleVerified && !passwordForm.currentPassword) {
      errors.currentPassword = 'Vui lòng nhập mật khẩu hiện tại';
    }
    if (!passwordForm.newPassword) {
      errors.newPassword = 'Vui lòng nhập mật khẩu mới';
    } else if (passwordForm.newPassword.length < 8) {
      errors.newPassword = 'Mật khẩu phải có ít nhất 8 ký tự';
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      errors.confirmPassword = 'Mật khẩu xác nhận không khớp';
    }
    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSavePassword = async () => {
    if (!validatePassword()) return;
    setSavingPassword(true);
    await new Promise((r) => setTimeout(r, 300));
    setSavingPassword(false);
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setIsGoogleVerified(false);
    showAlertModal({ type: 'success', title: 'Thành công!', description: 'Đã cập nhật mật khẩu thành công!' });
  };

  const handleGoogleAuth = async () => {
    setGoogleLoading(true);
    await new Promise((r) => setTimeout(r, 300)); // Giả lập call API Google
    setGoogleLoading(false);
    setIsGoogleVerified(true);
    setPasswordForm(prev => ({ ...prev, currentPassword: '' }));
    setPasswordErrors(prev => ({ ...prev, currentPassword: '' }));
    showAlertModal({ type: 'success', title: 'Xác thực thành công!', description: 'Bạn có thể đổi mật khẩu mới mà không cần nhập mật khẩu cũ.' });
  };

  const handleLogoutDevice = async (id) => {
    try {
      await authService.revokeSession(id);
      setDevices((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      console.error('Failed to revoke session:', err);
      showAlertModal({ type: 'error', title: 'Lỗi', description: 'Không thể đăng xuất thiết bị này. Vui lòng thử lại.' });
    }
  };

  const handleLogoutAll = async () => {
    const otherDevices = devices.filter((d) => !d.current);
    try {
      setLoading(true);
      await Promise.all(otherDevices.map(d => authService.revokeSession(d.id)));
      setDevices((prev) => prev.filter((d) => d.current));
      showAlertModal({ type: 'success', title: 'Thành công!', description: 'Đã đăng xuất tất cả thiết bị khác!' });
    } catch (err) {
      console.error('Failed to revoke sessions:', err);
      showAlertModal({ type: 'error', title: 'Lỗi', description: 'Có lỗi xảy ra khi đăng xuất các thiết bị.' });
    }
      setLoading(false);
  };

  const handleCopyCode = (code) => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-5 animate-slide-up">
      {/* ─── Change Password ─── */}
      <Card padding="p-0" className="border-surface-700/40 shadow-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-surface-700/40">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-brand-500/10 rounded-lg">
              <Key className="w-4 h-4 text-brand-400" />
            </div>
            <div>
              <h3 className="font-bold text-surface-100">Đổi mật khẩu</h3>
              <p className="text-[10px] text-surface-500 mt-0.5">Thay đổi mật khẩu quản trị của bạn</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="max-w-md space-y-4">
            <div>
              {isGoogleVerified ? (
                <div>
                  <label htmlFor="sec-current-password" className="text-sm font-medium text-surface-300 block mb-1.5">
                    Mật khẩu hiện tại
                  </label>
                  <div className="flex items-center gap-2.5 p-3 rounded-lg border border-success-500/20 bg-success-500/5 text-success-500 text-[13px] font-medium animate-fade-in">
                    <CheckCircle2 className="w-4 h-4" />
                    Đã xác thực qua Google (Bỏ qua mật khẩu cũ)
                  </div>
                </div>
              ) : (
                <Input
                  id="sec-current-password"
                  name="currentPassword"
                  label="Mật khẩu hiện tại"
                  type="password"
                  icon={Lock}
                  placeholder="Nhập mật khẩu hiện tại"
                  value={passwordForm.currentPassword}
                  onChange={handlePasswordChange}
                  error={passwordErrors.currentPassword}
                  autoComplete="new-password"
                  rightElement={
                    <button
                      type="button"
                      onClick={handleGoogleAuth}
                      disabled={googleLoading}
                      title="Xác thực bằng Google (Bỏ qua mật khẩu cũ)"
                      className="flex items-center justify-center w-6 h-6 rounded hover:bg-surface-700/80 transition-colors mr-1"
                    >
                      {googleLoading ? (
                        <span className="w-3.5 h-3.5 border border-brand-400 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <svg className="w-4 h-4" viewBox="0 0 24 24">
                          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                        </svg>
                      )}
                    </button>
                  }
                />
              )}
            </div>
            <div>
              <Input
                id="sec-new-password"
                name="newPassword"
                label="Mật khẩu mới"
                type="password"
                icon={Key}
                placeholder="Nhập mật khẩu mới (≥ 8 ký tự)"
                value={passwordForm.newPassword}
                onChange={handlePasswordChange}
                error={passwordErrors.newPassword}
                autoComplete="new-password"
              />
              <PasswordStrength password={passwordForm.newPassword} />
            </div>
            <Input
              id="sec-confirm-password"
              name="confirmPassword"
              label="Xác nhận mật khẩu mới"
              type="password"
              icon={Lock}
              placeholder="Nhập lại mật khẩu mới"
              value={passwordForm.confirmPassword}
              onChange={handlePasswordChange}
              error={passwordErrors.confirmPassword}
              autoComplete="new-password"
            />
          </div>

          <div className="mt-6 pt-5 border-t border-surface-700/40 flex items-center justify-between">
            <p className="text-[11px] text-surface-500 max-w-xs">
              Mật khẩu nên bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt.
            </p>
            <Button
              variant="primary"
              icon={Lock}
              onClick={handleSavePassword}
              loading={savingPassword}
              className="px-6"
            >
              Cập nhật mật khẩu
            </Button>
          </div>
        </div>
      </Card>

      {/* ─── Two-Factor Authentication ─── */}
      <Card padding="p-0" className="border-surface-700/40 shadow-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-surface-700/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className={`p-1.5 rounded-lg ${twoFA ? 'bg-success-500/10' : 'bg-warning-500/10'}`}>
                {twoFA
                  ? <ShieldCheck className="w-4 h-4 text-success-400" />
                  : <ShieldAlert className="w-4 h-4 text-warning-400" />}
              </div>
              <div>
                <h3 className="font-bold text-surface-100">Xác thực 2 lớp (2FA)</h3>
                <p className="text-[10px] text-surface-500 mt-0.5">Bảo vệ tài khoản với mã xác thực bổ sung</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant={twoFA ? 'success' : 'warning'} dot>
                {twoFA ? 'Đã bật' : 'Chưa bật'}
              </Badge>
              <ToggleSwitch
                id="toggle-2fa"
                checked={twoFA}
                onChange={() => {
                  if (twoFA) {
                    confirmDisable2FA();
                  } else {
                    setShowSetup2FA(true);
                  }
                }}
              />
            </div>
          </div>
        </div>

        {/* 2FA Setup Guide */}
        {showSetup2FA && !twoFA && (
          <div className="p-6 animate-slide-up space-y-6">
            <div>
              <h4 className="text-sm font-bold text-surface-100 mb-3">Chọn phương thức xác thực</h4>
              <div className="flex gap-4">
                <label className={`flex-1 flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition-colors ${mfaType === 'EMAIL' ? 'border-brand-500 bg-brand-500/10' : 'border-surface-600 bg-surface-800'}`}>
                  <input type="radio" name="mfaType" value="EMAIL" checked={mfaType === 'EMAIL'} onChange={() => { setMfaType('EMAIL'); setEmailOtpSent(false); }} className="hidden" />
                  <Mail className={`w-5 h-5 ${mfaType === 'EMAIL' ? 'text-brand-400' : 'text-surface-400'}`} />
                  <div>
                    <p className="text-sm font-medium text-surface-100">Email OTP</p>
                    <p className="text-xs text-surface-400">Nhận mã xác thực qua email</p>
                  </div>
                </label>
                <label className={`flex-1 flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition-colors ${mfaType === 'APP' ? 'border-brand-500 bg-brand-500/10' : 'border-surface-600 bg-surface-800'}`}>
                  <input type="radio" name="mfaType" value="APP" checked={mfaType === 'APP'} onChange={() => { setMfaType('APP'); handleSetupApp(); }} className="hidden" />
                  <QrCode className={`w-5 h-5 ${mfaType === 'APP' ? 'text-brand-400' : 'text-surface-400'}`} />
                  <div>
                    <p className="text-sm font-medium text-surface-100">Ứng dụng</p>
                    <p className="text-xs text-surface-400">Google Authenticator, Authy</p>
                  </div>
                </label>
              </div>
            </div>

            {mfaType === 'EMAIL' && !emailOtpSent && (
              <div className="pt-4 border-t border-surface-700/40">
                <Button variant="outline" onClick={handleSetupEmail}>Gửi mã OTP qua Email để xác nhận</Button>
              </div>
            )}

            {mfaType === 'APP' && mfaSetupData && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-surface-700/40">
                {/* QR Code area */}
                <div className="flex flex-col items-center gap-4 p-6 bg-surface-700/20 rounded-xl border border-surface-700/30">
                  <div className="w-40 h-40 bg-white rounded-2xl flex items-center justify-center shadow-lg p-2">
                    <img src={mfaSetupData.qrCodeImageUri} alt="QR Code" className="w-full h-full object-contain" />
                  </div>
                  <p className="text-xs text-surface-400 text-center">
                    Quét mã QR bằng ứng dụng <span className="font-bold text-surface-200">Google Authenticator</span> hoặc <span className="font-bold text-surface-200">Authy</span>
                  </p>
                </div>

                {/* Setup instructions */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-surface-100">Hướng dẫn cài đặt</h4>
                  <ol className="space-y-3">
                    {[
                      'Tải ứng dụng Google Authenticator hoặc Authy trên điện thoại',
                      'Mở ứng dụng và chọn "Thêm tài khoản mới"',
                      'Quét mã QR bên cạnh hoặc nhập mã khóa bí mật bên dưới',
                      'Nhập mã 6 chữ số từ ứng dụng để xác nhận',
                    ].map((step, i) => (
                      <li key={`step-${step}`} className="flex items-start gap-3">
                        <span className="w-5 h-5 rounded-full bg-brand-500/20 text-brand-400 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span className="text-xs text-surface-300 leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ol>

                  {/* Secret key */}
                  <div className="p-3 bg-surface-800 rounded-lg border border-surface-700">
                    <p className="text-[10px] font-bold text-surface-500 uppercase tracking-wider block mb-1.5">
                      Mã khóa bí mật
                    </p>
                    <div className="flex items-center gap-2">
                      <code className="text-xs font-mono text-brand-400 bg-brand-500/10 px-2.5 py-1.5 rounded-md flex-1 break-all">
                        {mfaSetupData.secret}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(mfaSetupData.secret)}
                        aria-label="Copy secret key"
                        className="p-1.5 rounded-md bg-surface-700 hover:bg-surface-600 text-surface-400 hover:text-surface-200 transition-colors cursor-pointer"
                      >
                        {copied
                          ? <CheckCircle2 className="w-3.5 h-3.5 text-success-400" />
                          : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {((mfaType === 'APP' && mfaSetupData) || (mfaType === 'EMAIL' && emailOtpSent)) && (
              <div className="space-y-3 pt-4 border-t border-surface-700/40">
                <Input
                  id="mfa-verify-code"
                  name="mfaCode"
                  label="Mã xác nhận"
                  placeholder={mfaType === 'EMAIL' ? 'Nhập mã gồm 6 số được gửi về email' : 'Nhập mã 6 chữ số từ ứng dụng'}
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  maxLength={6}
                />
                <div className="flex justify-end gap-3">
                  <Button variant="ghost" onClick={() => setShowSetup2FA(false)}>Hủy</Button>
                  <Button variant="primary" loading={savingMfa} onClick={handleEnable2FA} icon={Check}>
                    Kích hoạt 2FA
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {!twoFA && !showSetup2FA && (
          <div className="p-6">
            <div className="p-4 rounded-xl bg-warning-500/5 border border-warning-500/20">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-4 h-4 text-warning-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-medium text-warning-400">Tài khoản chưa được bảo vệ đầy đủ</p>
                  <p className="text-[11px] text-surface-500 mt-1 leading-relaxed">
                    Bật xác thực 2 lớp để thêm một lớp bảo vệ cho tài khoản của bạn. Mỗi lần đăng nhập, bạn sẽ cần nhập mã xác nhận từ ứng dụng authenticator.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* ─── Logged-in Devices ─── */}
      <Card padding="p-0" className="border-surface-700/40 shadow-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-surface-700/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-brand-500/10 rounded-lg">
              <Monitor className="w-4 h-4 text-brand-400" />
            </div>
            <div>
              <h3 className="font-bold text-surface-100">Thiết bị đã đăng nhập</h3>
              <p className="text-[10px] text-surface-500 mt-0.5">{devices.length} thiết bị đang hoạt động</p>
            </div>
          </div>
          {devices.some((d) => !d.current) && (
            <Button
              variant="danger"
              size="sm"
              icon={LogOut}
              onClick={() => showConfirmModal({
                id: 'logout-all-toast',
                title: 'Đăng xuất tất cả?',
                description: 'Bạn sẽ bị đăng xuất khỏi tất cả các thiết bị khác ngoại trừ thiết bị hiện tại.',
                confirmText: 'Đăng xuất',
                onConfirm: handleLogoutAll
              })}
            >
              Đăng xuất tất cả
            </Button>
          )}
        </div>

        <div className={`divide-y divide-surface-700/25 ${visibleCount > 3 ? 'max-h-[720px] overflow-y-auto custom-scrollbar' : ''}`}>
          {loading ? (
            <div className="px-6 py-12 text-center">
              <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-sm text-surface-400">Đang tải danh sách thiết bị...</p>
            </div>
          ) : devices.slice(0, visibleCount).map((device) => {
            const DeviceIcon = device.icon;
            return (
              <div
                key={device.id}
                className={`px-6 py-4 flex items-center gap-4 transition-colors ${
                  device.current ? 'bg-brand-500/5' : 'hover:bg-surface-700/15'
                }`}
              >
                {/* Device icon */}
                <div className={`
                  p-2.5 rounded-xl flex-shrink-0
                  ${device.current
                    ? 'bg-brand-500/15 border border-brand-500/25'
                    : 'bg-surface-700/50 border border-surface-700/30'}
                `}>
                  <DeviceIcon className={`w-5 h-5 ${device.current ? 'text-brand-400' : 'text-surface-400'}`} />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-surface-200">
                      {device.browser} — {device.os}
                    </p>
                    {device.current && (
                      <Badge variant="brand" dot>Hiện tại</Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5">
                    <span className="inline-flex items-center gap-1 text-[11px] text-surface-500">
                      <Wifi className="w-3 h-3" />
                      {device.ip}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-surface-500">
                      <MapPin className="w-3 h-3" />
                      {device.location}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-surface-500">
                      <Clock className="w-3 h-3" />
                      {device.time}
                    </span>
                  </div>
                </div>

                {/* Action */}
                {!device.current && (
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={LogOut}
                    onClick={() => showConfirmModal({
                      id: `logout-device-${device.id}`,
                      title: 'Đăng xuất thiết bị?',
                      description: 'Bạn có chắc chắn muốn đăng xuất khỏi thiết bị này không?',
                      confirmText: 'Đăng xuất',
                      onConfirm: () => handleLogoutDevice(device.id)
                    })}
                    className="text-danger-400 hover:text-danger-400 hover:bg-danger-500/10 flex-shrink-0"
                  >
                    Đăng xuất
                  </Button>
                )}
              </div>
            );
          })}

          {!loading && devices.length === 1 && (
            <div className="px-6 py-8 text-center">
              <CheckCircle2 className="w-8 h-8 text-success-400 mx-auto mb-2" />
              <p className="text-sm text-surface-400">Chỉ có thiết bị hiện tại đang đăng nhập</p>
            </div>
          )}
        </div>

        {!loading && devices.length > 3 && (
          <div className="px-6 py-4 border-t border-surface-700/25 flex justify-center bg-surface-50/30 dark:bg-surface-800/20">
            {visibleCount < devices.length ? (
              <Button
                variant="ghost"
                size="sm"
                className="w-full sm:w-auto font-medium transition-colors text-surface-500 hover:text-surface-800 dark:hover:text-surface-200"
                icon={ChevronDown}
                onClick={() => setVisibleCount(prev => prev + 10)}
              >
                Hiển thị thêm (Còn {devices.length - visibleCount} thiết bị)
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                className="w-full sm:w-auto font-medium transition-colors text-surface-500 hover:text-surface-800 dark:hover:text-surface-200"
                icon={ChevronUp}
                onClick={() => setVisibleCount(3)}
              >
                Thu gọn danh sách
              </Button>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
