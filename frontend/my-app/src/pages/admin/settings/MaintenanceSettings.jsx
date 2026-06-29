import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Save, ShieldAlert, Clock, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import api from '../../../services/api';
import { getCurrentUser, sendOtp } from '../../../services/authService';
import useAuth from '../../../hooks/useAuth';

function ToggleSwitch({ active, onChange, disabled }) {
  return (
    <button
      type="button"
      onClick={disabled ? null : onChange}
      disabled={disabled}
      aria-label={active ? 'Tắt bảo trì' : 'Bật bảo trì'}
      className={`
        relative inline-flex items-center h-7 w-14 rounded-full p-1 transition-all duration-300 focus:outline-none
        ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
        ${active
          ? 'bg-red-500 shadow-[0_0_16px_rgba(239,68,68,0.5)]'
          : 'bg-surface-600 hover:bg-surface-500'}
      `}
    >
      <span
        className={`
          inline-block w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-300 ease-in-out
          ${active ? 'translate-x-7' : 'translate-x-0'}
        `}
      />
    </button>
  );
}

ToggleSwitch.propTypes = {
  active: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
};

ToggleSwitch.defaultProps = {
  disabled: false,
};

export default function MaintenanceSettings() {
  const { logout } = useAuth();
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('dealwear_maintenance_settings:v1');
    try {
      const parsed = saved ? JSON.parse(saved) : null;
      return parsed || {
        isMaintenanceMode: false,
        isScheduledEnable: false,
        scheduledDate: '2026-06-30T00:00',
        targetDate: '2026-06-30T14:08',
        message: 'Hệ thống đang bảo trì để nâng cấp định kỳ. Chúng tôi xin lỗi vì sự bất tiện này.'
      };
    } catch (e) {
      globalThis.console.error('Failed to parse maintenance settings:', e);
      return {
        isMaintenanceMode: false,
        isScheduledEnable: false,
        scheduledDate: '2026-06-30T00:00',
        targetDate: '2026-06-30T14:08',
        message: 'Hệ thống đang bảo trì để nâng cấp định kỳ. Chúng tôi xin lỗi vì sự bất tiện này.'
      };
    }
  });

  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // State cho Modal xác thực
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [verifyType, setVerifyType] = useState('immediate'); // 'immediate' or 'scheduled'
  const [verifyStep, setVerifyStep] = useState(1); // 1: password, 2: otp
  const [adminPassword, setAdminPassword] = useState('');
  const [adminOtp, setAdminOtp] = useState('');
  const [currentUserEmail, setCurrentUserEmail] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/auth/system-settings/maintenance');
        if (res.data) {
          setSettings(res.data);
          localStorage.setItem('dealwear_maintenance_settings:v1', JSON.stringify(res.data));
        }
      } catch (err) {
        globalThis.console.error('Error fetching maintenance settings from backend:', err);
      }
    };
    fetchSettings();

    const fetchUser = async () => {
      try {
        const userRes = await getCurrentUser();
        const email = userRes.data?.data?.email || userRes.data?.email;
        if (email) {
          setCurrentUserEmail(email);
          return;
        }
      } catch (err) {
        globalThis.console.warn('Error fetching current user from API, falling back to localStorage', err);
      }
      const savedUser = localStorage.getItem('dealwear_user');
      if (savedUser) {
        try {
          const p = JSON.parse(savedUser);
          if (p?.email) setCurrentUserEmail(p.email);
        } catch(e) {
          globalThis.console.warn('Failed to parse user from localStorage:', e);
        }
      }
    };
    fetchUser();
  }, []);

  const handleToggle = () => {
    if (settings.isMaintenanceMode) {
      // Đang BẬT -> TẮT -> Cho phép tắt ngay
      setSettings(prev => ({ ...prev, isMaintenanceMode: false }));
      setHasChanges(true);
    } else {
      // Đang TẮT -> BẬT -> Yêu cầu xác thực rõ người bật
      setVerifyType('immediate');
      setAdminPassword('');
      setAdminOtp('');
      setModalError('');
      setVerifyStep(1);
      setShowVerifyModal(true);
    }
  };

  const handleScheduledToggle = () => {
    if (settings.isScheduledEnable) {
      // Đang BẬT -> TẮT -> Cho phép tắt ngay
      setSettings(prev => ({ ...prev, isScheduledEnable: false }));
      setHasChanges(true);
    } else {
      // Đang TẮT -> BẬT -> Yêu cầu xác thực rõ người bật
      setVerifyType('scheduled');
      setAdminPassword('');
      setAdminOtp('');
      setModalError('');
      setVerifyStep(1);
      setShowVerifyModal(true);
    }
  };

  const handleVerifyPassword = async (e) => {
    e.preventDefault();
    if (!adminPassword) {
      setModalError('Vui lòng nhập mật khẩu quản trị viên.');
      return;
    }
    setModalLoading(true);
    setModalError('');
    try {
      await api.post('/auth/verify-password', { email: currentUserEmail || 'admin@dealwear.com', password: adminPassword });
      // Gửi OTP
      await sendOtp(currentUserEmail || 'admin@dealwear.com', 'maintenance');
      setVerifyStep(2);
      toast.success('Mật khẩu hợp lệ. Mã OTP đã được gửi đến email của bạn.');
    } catch (err) {
      setModalError(err?.response?.data?.message || 'Mật khẩu không chính xác.');
    }
    setModalLoading(false);
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!adminOtp) {
      setModalError('Vui lòng nhập mã OTP.');
      return;
    }
    setModalLoading(true);
    setModalError('');
    try {
      await api.post('/auth/verify-reset-otp', { email: currentUserEmail || 'admin@dealwear.com', token: adminOtp });
      setShowVerifyModal(false);
      
      if (verifyType === 'immediate') {
        const updatedSettings = { ...settings, isMaintenanceMode: true };
        setSettings(updatedSettings);
        
        // TỰ ĐỘNG LƯU VÀ PHÁT TÍN HIỆU HOẠT ĐỘNG NGAY LẬP TỨC
        try {
          await api.post('/auth/system-settings/maintenance', updatedSettings);
        } catch (err) {
          globalThis.console.error('Error saving maintenance settings to backend:', err);
        }
        localStorage.setItem('dealwear_maintenance_settings:v1', JSON.stringify(updatedSettings));

        const logData = {
          enabledBy: currentUserEmail || 'Quản trị viên (Admin)',
          enabledAt: new Date().toISOString(),
          status: 'BẬT (Lập tức)'
        };
        localStorage.setItem('dealwear_maintenance_log:v1', JSON.stringify(logData));
        globalThis.dispatchEvent(new Event('storage'));

        try {
          await api.post('/admin/notifications/send', {
            eventId: `MAINTENANCE-ENABLE-${crypto.randomUUID()}`,
            recipient: 'ALL_USERS',
            type: 'SYSTEM',
            subject: `🛡️ BẬT BẢO TRÌ: ${currentUserEmail || 'Quản trị viên (Admin)'}`,
            message: `Hệ thống đã được BẬT chế độ bảo trì lập tức bởi tài khoản ${currentUserEmail || 'Quản trị viên (Admin)'} vào lúc ${new Date().toLocaleTimeString('vi-VN')}.`,
            metadata: {
              actionUrl: '/admin/settings'
            }
          });
        } catch (e) {
          globalThis.console.error('Error sending maintenance notification:', e);
        }

        setHasChanges(false);
        toast.success('Xác thực thành công! Hệ thống đã chính thức BẬT Bảo trì.');

        // CƯỠNG CHẾ ĐẨY QUẢN TRỊ VIÊN VỪA BẬT RA NGOÀI LUÔN
        setTimeout(() => {
          logout();
          globalThis.location.href = '/';
        }, 1200);
      } else {
        const updatedSettings = { ...settings, isScheduledEnable: true };
        setSettings(updatedSettings);
        
        try {
          await api.post('/auth/system-settings/maintenance', updatedSettings);
        } catch (err) {
          globalThis.console.error('Error saving maintenance settings to backend:', err);
        }
        localStorage.setItem('dealwear_maintenance_settings:v1', JSON.stringify(updatedSettings));

        const logData = {
          enabledBy: currentUserEmail || 'Quản trị viên (Admin)',
          enabledAt: new Date().toISOString(),
          status: 'BẬT (Hẹn giờ)'
        };
        localStorage.setItem('dealwear_maintenance_log:v1', JSON.stringify(logData));
        globalThis.dispatchEvent(new Event('storage'));

        try {
          await api.post('/admin/notifications/send', {
            eventId: `MAINTENANCE-SCHEDULED-${crypto.randomUUID()}`,
            recipient: 'ALL_USERS',
            type: 'SYSTEM',
            subject: `🕒 HẸN GIỜ BẢO TRÌ: ${currentUserEmail || 'Quản trị viên (Admin)'}`,
            message: `Hệ thống đã được BẬT chế độ hẹn giờ bảo trì tự động bởi tài khoản ${currentUserEmail || 'Quản trị viên (Admin)'} vào lúc ${new Date().toLocaleTimeString('vi-VN')}.`,
            metadata: {
              actionUrl: '/admin/settings'
            }
          });
        } catch (e) {
          globalThis.console.error('Error sending scheduled maintenance notification:', e);
        }

        setHasChanges(false);
        toast.success('Xác thực thành công! Đã BẬT chế độ Hẹn giờ Bảo trì.');
      }
    } catch (err) {
      setModalError(err?.response?.data?.message || 'Mã OTP không hợp lệ hoặc đã hết hạn.');
    }
    setModalLoading(false);
  };

  const handleChange = (field, value) => {
    setSettings(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.post('/auth/system-settings/maintenance', settings);
    } catch (err) {
      globalThis.console.error('Error saving maintenance settings to backend:', err);
    }
    localStorage.setItem('dealwear_maintenance_settings:v1', JSON.stringify(settings));

    // GỬI THÔNG BÁO VỀ DASHBOARD TÊN NGƯỜI ĐÃ BẬT
    const logData = {
      enabledBy: currentUserEmail || 'Quản trị viên (Admin)',
      enabledAt: new Date().toISOString(),
      status: settings.isMaintenanceMode ? 'BẬT' : 'TẮT'
    };
    localStorage.setItem('dealwear_maintenance_log:v1', JSON.stringify(logData));
    globalThis.dispatchEvent(new Event('storage'));

    try {
      await api.post('/admin/notifications/send', {
        eventId: `MAINTENANCE-SAVE-${crypto.randomUUID()}`,
        recipient: 'ALL_USERS',
        type: 'SYSTEM',
        subject: `⚙️ CẬP NHẬT CẤU HÌNH BẢO TRÌ: ${currentUserEmail || 'Quản trị viên (Admin)'}`,
        message: `Cấu hình bảo trì hệ thống (Bật lập tức: ${settings.isMaintenanceMode ? 'BẬT' : 'TẮT'}, Hẹn giờ: ${settings.isScheduledEnable ? 'BẬT' : 'TẮT'}) vừa được cập nhật bởi tài khoản ${currentUserEmail || 'Quản trị viên (Admin)'}.`,
        metadata: {
          actionUrl: '/admin/settings'
        }
      });
    } catch (e) {
      globalThis.console.error('Error sending save maintenance notification:', e);
    }

    setSaving(false);
    setHasChanges(false);
    toast.success(settings.isMaintenanceMode ? 'Đã BẬT chế độ bảo trì hệ thống!' : 'Đã TẮT chế độ bảo trì hệ thống!');
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <Card className="border-surface-700/40 shadow-xl overflow-hidden p-6 space-y-8">
        {/* LƯU Ý HỆ THỐNG */}
        <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center gap-3.5 text-amber-300 shadow-inner">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0" />
          <div className="text-xs leading-relaxed font-medium">
            <span className="font-bold text-white uppercase tracking-wide block mb-1">💡 Quy tắc hoạt động độc lập (Mutually Exclusive)</span>
            <span>Hai chế độ </span><span className="text-white font-semibold">BẬT BẢO TRÌ LẬP TỨC</span><span> và </span><span className="text-white font-semibold">HẸN GIỜ TỰ ĐỘNG BẬT</span><span> hoạt động tách biệt để ngăn chặn xung đột cấu hình.</span>
          </div>
        </div>

        {/* CHẾ ĐỘ 1: BẬT BẢO TRÌ NGAY LẬP TỨC */}
        <div className={`p-6 rounded-3xl border transition-all duration-300 ${settings.isScheduledEnable ? 'bg-surface-800/20 border-surface-700/30 opacity-40 pointer-events-none' : 'bg-surface-800/60 border-surface-700/80 shadow-lg'}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className={`p-3 rounded-2xl border ${settings.isMaintenanceMode ? 'bg-red-500/20 border-red-500/30 text-red-500' : 'bg-surface-700 border-surface-600 text-surface-400'}`}>
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-surface-100">Bảo trì hệ thống (Bật lập tức)</h3>
                  {settings.isScheduledEnable && (
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-500/20 text-amber-300 rounded-md border border-amber-500/30">
                      🔒 Khóa do Hẹn giờ đang BẬT
                    </span>
                  )}
                </div>
                <p className="text-xs text-surface-400 mt-1">Lập tức khóa truy cập người dùng thường và đẩy họ ra màn hình thông báo Bảo trì</p>
              </div>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-4 bg-surface-900/60 px-5 py-3 rounded-2xl border border-surface-700/60 min-w-[280px]">
              <span className="text-sm font-medium text-surface-200">Trạng thái bảo trì:</span>
              <ToggleSwitch active={settings.isMaintenanceMode} onChange={handleToggle} disabled={!!settings.isScheduledEnable} />
              <span className={`text-xs font-bold px-3 py-1.5 rounded-xl ${settings.isMaintenanceMode ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-surface-700 text-surface-400 border border-surface-600'}`}>
                {settings.isMaintenanceMode ? 'ĐANG BẬT' : 'ĐANG TẮT'}
              </span>
            </div>
          </div>
        </div>

        {/* CHẾ ĐỘ 2: LÊN LỊCH HẸN GIỜ TỰ ĐỘNG BẬT */}
        <div className={`p-6 rounded-3xl border transition-all duration-300 ${settings.isMaintenanceMode ? 'bg-surface-800/20 border-surface-700/30 opacity-40 pointer-events-none' : 'bg-surface-800/60 border-surface-700/80 shadow-lg'}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className={`p-3 rounded-2xl border ${settings.isScheduledEnable ? 'bg-brand-500/20 border-brand-500/30 text-brand-400' : 'bg-surface-700 border-surface-600 text-surface-400'}`}>
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-lg font-bold text-surface-100">Lên lịch tự động BẬT bảo trì (Hẹn giờ)</h4>
                  {settings.isMaintenanceMode && (
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-500/20 text-amber-300 rounded-md border border-amber-500/30">
                      🔒 Khóa do Bật lập tức đang BẬT
                    </span>
                  )}
                </div>
                <p className="text-xs text-surface-400 mt-1">Hệ thống sẽ tự động chuyển sang chế độ Bảo trì khi đến đúng thời gian đã hẹn</p>
              </div>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-4 bg-surface-900/60 px-5 py-3 rounded-2xl border border-surface-700/60 min-w-[280px]">
              <span className="text-sm font-medium text-surface-200">Hẹn giờ:</span>
              <ToggleSwitch active={!!settings.isScheduledEnable} onChange={handleScheduledToggle} disabled={!!settings.isMaintenanceMode} />
              <span className={`text-xs font-bold px-3 py-1.5 rounded-xl ${settings.isScheduledEnable ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30' : 'bg-surface-700 text-surface-400 border border-surface-600'}`}>
                {settings.isScheduledEnable ? 'ĐÃ BẬT' : 'ĐANG TẮT'}
              </span>
            </div>
          </div>

          {settings.isScheduledEnable && (
            <div className="max-w-3xl pt-6 pl-2 space-y-4 animate-fade-in">
              <div>
                <label htmlFor="scheduled-date" className="text-xs font-bold text-brand-400 mb-2 block uppercase tracking-wider">
                  Thời gian Hẹn giờ BẬT (Tự động kích hoạt)
                </label>
                <input
                  id="scheduled-date"
                  type="datetime-local"
                  value={settings.scheduledDate || ''}
                  onChange={(e) => handleChange('scheduledDate', e.target.value)}
                  className="w-full rounded-2xl border border-brand-500/30 bg-white dark:bg-surface-800/80 text-sm p-3.5 font-bold text-black dark:text-white focus:ring-2 focus:ring-brand-500/60 transition-all outline-none shadow-inner"
                />
              </div>
            </div>
          )}
        </div>

        {/* CẤU HÌNH THỜI GIAN ĐẾM NGƯỢC VÀ THÔNG BÁO HIỂN THỊ */}
        <div className="p-6 bg-surface-800/40 rounded-3xl border border-surface-700/60 space-y-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 rounded-xl border border-blue-500/20">
              <Clock className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h4 className="font-bold text-surface-100 text-base">Cấu hình thời gian đếm ngược & thông báo</h4>
              <p className="text-xs text-surface-400 mt-0.5">Thông tin hiển thị trên màn hình chờ của người dùng trong thời gian bảo trì</p>
            </div>
          </div>

          <div className="max-w-3xl space-y-5">
            <div>
              <label htmlFor="target-date" className="text-xs font-bold text-surface-300 mb-2 block uppercase tracking-wider">
                Thời gian hoàn thành (Đếm ngược)
              </label>
              <input
                id="target-date"
                type="datetime-local"
                value={settings.targetDate}
                onChange={(e) => handleChange('targetDate', e.target.value)}
                className="w-full rounded-2xl border border-surface-700 bg-white dark:bg-surface-800/60 text-sm p-3.5 font-bold text-black dark:text-white focus:ring-2 focus:ring-brand-500/40 transition-all outline-none shadow-inner"
              />
            </div>

            <div>
              <label htmlFor="maint-msg" className="text-xs font-bold text-surface-300 mb-2 block uppercase tracking-wider">Dòng thông báo thứ 2</label>
              <textarea 
                id="maint-msg" 
                rows={3} 
                value={settings.message}
                onChange={(e) => handleChange('message', e.target.value)}
                className="w-full rounded-2xl border border-surface-700 bg-surface-900/60 text-sm p-4 text-surface-200 focus:ring-2 focus:ring-brand-500/40 transition-all outline-none resize-none shadow-inner" 
                placeholder="Chúng tôi xin lỗi vì sự bất tiện này."
              />
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-surface-700/60 flex items-center justify-between">
          <p className="text-xs font-medium text-surface-400">
            {hasChanges ? '⚠ Có thay đổi cấu hình chưa được lưu' : '✓ Cấu hình bảo trì đã được lưu'}
          </p>
          <Button variant="primary" icon={Save} onClick={handleSave} loading={saving} disabled={!hasChanges} className="px-8 py-3 rounded-2xl shadow-lg shadow-brand-500/20 font-bold">
            Lưu cài đặt
          </Button>
        </div>
      </Card>

      {/* MODAL XÁC THỰC DANH TÍNH QUẢN TRỊ VIÊN KHI BẬT BẢO TRÌ */}
      {showVerifyModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-[#161b22] border border-[#30363d] rounded-2xl max-w-md w-full p-6 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.9)] space-y-6 animate-scale-up">
            <div className="flex items-center gap-3 border-b border-surface-700/40 pb-4">
              <div className={`p-2 rounded-xl border ${verifyType === 'immediate' ? 'bg-red-500/10 border-red-500/20 text-red-500' : 'bg-brand-500/10 border-brand-500/20 text-brand-400'}`}>
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-surface-100">
                  {verifyType === 'immediate' ? 'Xác thực BẬT bảo trì lập tức' : 'Xác thực Lên lịch hẹn giờ bảo trì'}
                </h3>
                <p className="text-xs text-surface-400 mt-0.5">
                  {verifyType === 'immediate' ? 'Yêu cầu bảo mật cấp cao trước khi khóa hệ thống' : 'Yêu cầu xác thực tài khoản quản trị viên trước khi đặt lịch'}
                </p>
              </div>
            </div>

            {modalError && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-medium">
                {modalError}
              </div>
            )}

            {verifyStep === 1 ? (
              <form onSubmit={handleVerifyPassword} className="space-y-4">
                <div>
                  <label htmlFor="admin-pw" className="text-xs font-bold text-surface-300 mb-1.5 block">
                    Mật khẩu tài khoản ({currentUserEmail || 'Admin'})
                  </label>
                  <input
                    id="admin-pw"
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Nhập mật khẩu của bạn..."
                    className="w-full rounded-xl border border-surface-700 bg-surface-800/60 text-sm p-3 text-white focus:ring-2 focus:ring-brand-500/40 transition-all outline-none"
                    autoFocus
                  />
                </div>
                <div className="flex items-center justify-end gap-3 pt-2">
                  <Button variant="ghost" onClick={() => setShowVerifyModal(false)}>
                    Hủy bỏ
                  </Button>
                  <Button variant="primary" type="submit" loading={modalLoading}>
                    Tiếp tục
                  </Button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label htmlFor="admin-otp-input" className="text-xs font-bold text-surface-300 mb-1.5 block">
                    Mã xác thực OTP (Gửi qua email)
                  </label>
                  <input
                    id="admin-otp-input"
                    type="text"
                    value={adminOtp}
                    onChange={(e) => setAdminOtp(e.target.value)}
                    maxLength={6}
                    className="w-full rounded-xl border border-surface-700 bg-surface-800/60 text-center text-2xl tracking-[12px] p-3 font-bold text-brand-400 focus:ring-2 focus:ring-brand-500/40 transition-all outline-none"
                    autoFocus
                  />
                  <p className="text-[11px] text-surface-400 mt-2 text-center">
                    Mã OTP đã được gửi tới email <span className="text-white font-medium">{currentUserEmail}</span>
                  </p>
                </div>
                <div className="flex items-center justify-end gap-3 pt-2">
                  <Button variant="ghost" onClick={() => setShowVerifyModal(false)}>
                    Hủy bỏ
                  </Button>
                  <Button variant="primary" type="submit" loading={modalLoading}>
                    Xác nhận Bật
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
