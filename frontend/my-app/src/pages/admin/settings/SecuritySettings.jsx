import { useState } from 'react';
import {
  Shield, Lock, Key, Smartphone, Monitor, Globe,
  LogOut, AlertTriangle, Check,
  AppWindow, Wifi, MapPin, Clock, ShieldCheck, ShieldAlert,
  QrCode, Copy, CheckCircle2
} from 'lucide-react';
import { Card, Button, Badge, Input } from '../../../components/ui';

/* ── Mock Device Data ────────────────────────────────────── */
const mockDevices = [
  {
    id: 1,
    browser: 'Chrome',
    os: 'Windows 11',
    ip: '103.xxx.xxx.45',
    location: 'Hồ Chí Minh, VN',
    time: '01/05/2026, 10:30',
    current: true,
    icon: AppWindow,
  },
  {
    id: 2,
    browser: 'Safari',
    os: 'iPhone 15 Pro',
    ip: '113.xxx.xxx.78',
    location: 'Hồ Chí Minh, VN',
    time: '30/04/2026, 22:15',
    current: false,
    icon: Smartphone,
  },
  {
    id: 3,
    browser: 'Firefox',
    os: 'MacOS Sonoma',
    ip: '42.xxx.xxx.12',
    location: 'Hà Nội, VN',
    time: '28/04/2026, 09:00',
    current: false,
    icon: Monitor,
  },
  {
    id: 4,
    browser: 'Edge',
    os: 'Windows 10',
    ip: '171.xxx.xxx.33',
    location: 'Đà Nẵng, VN',
    time: '25/04/2026, 14:22',
    current: false,
    icon: Globe,
  },
];

/* ── Toggle Switch ───────────────────────────────────────── */
function ToggleSwitch({ checked, onChange, id }) {
  return (
    <button
      id={id}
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

/* ── Password Strength Indicator ─────────────────────────── */
function PasswordStrength({ password }) {
  if (!password) return null;

  let strength = 0;
  if (password.length >= 8) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[^A-Za-z0-9]/.test(password)) strength++;

  const labels = ['Yếu', 'Trung bình', 'Khá', 'Mạnh'];
  const colors = ['bg-danger-500', 'bg-warning-500', 'bg-info-500', 'bg-success-500'];

  return (
    <div className="mt-2">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-all duration-300 ${
              i < strength ? colors[strength - 1] : 'bg-surface-700'
            }`}
          />
        ))}
      </div>
      {strength > 0 && (
        <p className={`text-[10px] mt-1 ${
          strength <= 1 ? 'text-danger-400' :
          strength === 2 ? 'text-warning-400' :
          strength === 3 ? 'text-info-400' :
          'text-success-400'
        }`}>
          Độ mạnh: {labels[strength - 1]}
        </p>
      )}
    </div>
  );
}

/* ── Main Component ──────────────────────────────────────── */
export default function SecuritySettings() {
  const [devices, setDevices] = useState(mockDevices);
  const [twoFA, setTwoFA] = useState(false);
  const [showSetup2FA, setShowSetup2FA] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [copied, setCopied] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [passwordErrors, setPasswordErrors] = useState({});

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
    // Clear error when typing
    if (passwordErrors[name]) {
      setPasswordErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validatePassword = () => {
    const errors = {};
    if (!passwordForm.currentPassword) {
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
    await new Promise((r) => setTimeout(r, 1000));
    setSavingPassword(false);
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    alert('Đã cập nhật mật khẩu thành công!');
  };

  const handleLogoutDevice = (id) => {
    setDevices((prev) => prev.filter((d) => d.id !== id));
  };

  const handleLogoutAll = () => {
    setDevices((prev) => prev.filter((d) => d.current));
    alert('Đã đăng xuất tất cả thiết bị khác!');
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText('DEALWEAR-2FA-XYZABC123');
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
            />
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
                  if (!twoFA) {
                    setShowSetup2FA(true);
                  } else {
                    setShowSetup2FA(false);
                  }
                  setTwoFA(!twoFA);
                }}
              />
            </div>
          </div>
        </div>

        {/* 2FA Setup Guide */}
        {showSetup2FA && twoFA && (
          <div className="p-6 animate-slide-up">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* QR Code area */}
              <div className="flex flex-col items-center gap-4 p-6 bg-surface-700/20 rounded-xl border border-surface-700/30">
                <div className="w-40 h-40 bg-white rounded-2xl flex items-center justify-center shadow-lg">
                  <QrCode className="w-28 h-28 text-surface-900" />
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
                    <li key={i} className="flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full bg-brand-500/20 text-brand-400 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span className="text-xs text-surface-300 leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>

                {/* Secret key */}
                <div className="p-3 bg-surface-800 rounded-lg border border-surface-700">
                  <label className="text-[10px] font-bold text-surface-500 uppercase tracking-wider block mb-1.5">
                    Mã khóa bí mật
                  </label>
                  <div className="flex items-center gap-2">
                    <code className="text-xs font-mono text-brand-400 bg-brand-500/10 px-2.5 py-1.5 rounded-md flex-1">
                      DEALWEAR-2FA-XYZABC123
                    </code>
                    <button
                      onClick={handleCopyCode}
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

            <div className="mt-5 pt-4 border-t border-surface-700/40 flex justify-end">
              <Button
                variant="primary"
                icon={Check}
                onClick={() => setShowSetup2FA(false)}
                className="px-6"
              >
                Hoàn tất cài đặt
              </Button>
            </div>
          </div>
        )}

        {!twoFA && (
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
          {devices.filter((d) => !d.current).length > 0 && (
            <Button
              variant="danger"
              size="sm"
              icon={LogOut}
              onClick={handleLogoutAll}
            >
              Đăng xuất tất cả
            </Button>
          )}
        </div>

        <div className="divide-y divide-surface-700/25">
          {devices.map((device) => {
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
                    onClick={() => handleLogoutDevice(device.id)}
                    className="text-danger-400 hover:text-danger-400 hover:bg-danger-500/10 flex-shrink-0"
                  >
                    Đăng xuất
                  </Button>
                )}
              </div>
            );
          })}

          {devices.length === 1 && (
            <div className="px-6 py-8 text-center">
              <CheckCircle2 className="w-8 h-8 text-success-400 mx-auto mb-2" />
              <p className="text-sm text-surface-400">Chỉ có thiết bị hiện tại đang đăng nhập</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
