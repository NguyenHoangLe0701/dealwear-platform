import { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { Save, ShieldAlert, Clock, Lock, Database, Activity, History, CheckCircle2, XCircle, AlertTriangle, RefreshCw, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import api from '../../../services/api';
import { getCurrentUser, sendOtp } from '../../../services/authService';
import useAuth from '../../../hooks/useAuth';

function ToggleSwitch({ active, onChange, disabled = false }) {
  return (
    <button
      type="button"
      onClick={disabled ? null : onChange}
      disabled={disabled}
      aria-label={active ? 'Tắt bảo trì' : 'Bật bảo trì'}
      className={`
        relative inline-flex items-center h-7 w-14 rounded-full p-1 transition duration-300 focus:outline-none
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

function SystemHealthCard({ health, healthLoading, onRefresh }) {
  return (
    <Card className="border-surface-700/40 shadow-xl overflow-hidden p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Activity className="w-6 h-6 text-green-400" />
          <div>
            <h3 className="text-base font-bold text-surface-100">Giám sát Sức khỏe Hệ thống</h3>
            <p className="text-xs text-surface-400 mt-0.5">JVM Heap, Redis Cache và kết nối Cơ sở dữ liệu thời gian thực</p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={onRefresh} loading={healthLoading}>
          <RefreshCw className="w-3.5 h-3.5" />
          Làm mới
        </Button>
      </div>

      {health ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-surface-900/60 rounded-2xl border border-surface-700/50 p-4 space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-surface-400">JVM Heap Đã dùng</p>
            <p className="text-2xl font-black text-brand-400">{health.jvmMemoryMb?.usedHeapMb ?? '—'} <span className="text-sm font-semibold text-surface-400">MB</span></p>
            <p className="text-[10px] text-surface-500">/ {health.jvmMemoryMb?.maxHeapMb ?? '—'} MB tối đa</p>
          </div>
          <div className="bg-surface-900/60 rounded-2xl border border-surface-700/50 p-4 space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-surface-400">JVM Heap Còn trống</p>
            <p className="text-2xl font-black text-green-400">{health.jvmMemoryMb?.freeHeapMb ?? '—'} <span className="text-sm font-semibold text-surface-400">MB</span></p>
            <p className="text-[10px] text-surface-500">Khởi động: {health.jvmMemoryMb?.initHeapMb ?? '—'} MB</p>
          </div>
          <div className="bg-surface-900/60 rounded-2xl border border-surface-700/50 p-4 space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-surface-400">Trạng thái Hệ thống</p>
            <div className="flex items-center gap-2">
              {health.systemHealth === 'UP'
                ? <CheckCircle2 className="w-6 h-6 text-green-400" />
                : <XCircle className="w-6 h-6 text-red-400" />}
              <span className={`text-xl font-black ${health.systemHealth === 'UP' ? 'text-green-400' : 'text-red-400'}`}>
                {health.systemHealth ?? 'UNKNOWN'}
              </span>
            </div>
            <p className="text-[10px] text-surface-500">Product Service</p>
          </div>
          <div className="bg-surface-900/60 rounded-2xl border border-surface-700/50 p-4 space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-surface-400">Chế độ Bảo trì</p>
            <div className="flex items-center gap-2">
              {health.maintenanceModeEnabled
                ? <AlertTriangle className="w-6 h-6 text-amber-400" />
                : <CheckCircle2 className="w-6 h-6 text-green-400" />}
              <span className={`text-xl font-black ${health.maintenanceModeEnabled ? 'text-amber-400' : 'text-green-400'}`}>
                {health.maintenanceModeEnabled ? 'ĐANG BẬT' : 'ĐANG TẮT'}
              </span>
            </div>
            <p className="text-[10px] text-surface-500">Trạng thái Redis</p>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center h-24 text-surface-500 text-sm">
          {healthLoading ? 'Đang tải dữ liệu sức khỏe hệ thống...' : 'Nhấn "Làm mới" để kiểm tra sức khỏe hệ thống.'}
        </div>
      )}
    </Card>
  );
}

SystemHealthCard.propTypes = {
  health: PropTypes.object,
  healthLoading: PropTypes.bool.isRequired,
  onRefresh: PropTypes.func.isRequired,
};

function DatabaseBackupCard({ lastBackup, backupLoading, onBackupNow }) {
  return (
    <Card className="border-surface-700/40 shadow-xl overflow-hidden p-6 space-y-5">
      <div className="flex items-center gap-3">
        <Database className="w-6 h-6 text-blue-400" />
        <div>
          <h3 className="text-base font-bold text-surface-100">Sao lưu Cơ sở dữ liệu</h3>
          <p className="text-xs text-surface-400 mt-0.5">Ghi nhận lệnh sao lưu thủ công — Script Cron tự động chạy lúc 2:00 AM mỗi ngày</p>
        </div>
      </div>

      <div className="bg-surface-900/40 rounded-2xl border border-surface-700/40 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-surface-200">Sao lưu thủ công ngay lập tức</p>
            <p className="text-xs text-surface-400">Ghi nhận lệnh backup vào Audit Log. DevOps sẽ nhận thông báo và thực thi <code className="text-brand-400 font-mono text-[10px]">backup-cron.sh</code> trên VPS.</p>
          </div>
          <Button
            variant="secondary"
            size="md"
            onClick={onBackupNow}
            loading={backupLoading}
            className="shrink-0 border-blue-500/40 text-blue-300 hover:bg-blue-500/10 whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Sao lưu ngay
          </Button>
        </div>

        {lastBackup && (
          <div className="mt-3 p-3 bg-green-500/8 border border-green-500/20 rounded-xl text-xs space-y-1.5">
            <p className="text-green-300 font-bold">✅ Đã ghi nhận lệnh sao lưu thành công!</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-surface-400">
              <span>Backup ID: <strong className="text-surface-200 font-mono">{lastBackup.backupId}</strong></span>
              <span>Thực hiện bởi: <strong className="text-surface-200">{lastBackup.triggeredBy}</strong></span>
              <span className="col-span-2">Thời gian: <strong className="text-surface-200">{new Date(lastBackup.triggeredAt).toLocaleString('vi-VN')}</strong></span>
            </div>
          </div>
        )}

        <div className="pt-2 border-t border-surface-700/30">
          <p className="text-[10px] text-surface-500 flex items-center gap-1.5">
            <Clock className="w-3 h-3" />
            Lịch Cron tự động: <strong className="text-surface-400">0 2 * * *</strong> — Chạy lúc 2:00 AM mỗi ngày, giữ lại bản sao 7 ngày gần nhất
          </p>
        </div>
      </div>
    </Card>
  );
}

DatabaseBackupCard.propTypes = {
  lastBackup: PropTypes.object,
  backupLoading: PropTypes.bool.isRequired,
  onBackupNow: PropTypes.func.isRequired,
};

function AuditLogsCard({ auditLogs, auditLoading, onRefresh }) {
  const getActionBadge = (action) => {
    if (action === 'MANUAL_BACKUP') return { label: 'Sao lưu CSDL', cls: 'bg-blue-500/15 text-blue-300 border-blue-500/30' };
    if (action === 'TOGGLE_MAINTENANCE') return { label: 'Bảo trì', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' };
    return { label: action, cls: 'bg-surface-700/50 text-surface-400 border-surface-600/30' };
  };

  const getStatusBadge = (status) => {
    if (status === 'BẬT' || status === 'TRIGGERED') return 'text-red-400 font-bold';
    if (status === 'TẮT') return 'text-green-400 font-bold';
    return 'text-surface-400';
  };

  let tableContent = null;
  if (auditLoading) {
    tableContent = <div className="flex items-center justify-center h-20 text-surface-500 text-sm">Đang tải nhật ký...</div>;
  } else if (auditLogs.length === 0) {
    tableContent = (
      <div className="flex flex-col items-center justify-center h-20 text-surface-500 text-sm gap-2">
        <History className="w-8 h-8 text-surface-700" />
        Chưa có nhật ký kiểm toán nào được ghi lại.
      </div>
    );
  } else {
    tableContent = (
      <div className="overflow-x-auto rounded-2xl border border-surface-700/40">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-surface-900/60 border-b border-surface-700/40">
              <th className="text-left px-4 py-3 text-surface-400 font-bold uppercase tracking-wider">Sự kiện</th>
              <th className="text-left px-4 py-3 text-surface-400 font-bold uppercase tracking-wider">Trạng thái</th>
              <th className="text-left px-4 py-3 text-surface-400 font-bold uppercase tracking-wider">Người thực hiện</th>
              <th className="text-left px-4 py-3 text-surface-400 font-bold uppercase tracking-wider">Thời gian</th>
              <th className="text-left px-4 py-3 text-surface-400 font-bold uppercase tracking-wider">Ghi chú</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-700/30">
            {auditLogs.map((log, idx) => {
              const badge = getActionBadge(log.action);
              return (
                <tr key={log.id || idx} className="hover:bg-surface-800/40 transition-colors">
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] font-bold ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </td>
                  <td className={`px-4 py-3 ${getStatusBadge(log.status)}`}>
                    {log.status}
                  </td>
                  <td className="px-4 py-3 text-surface-300">{log.performed_by}</td>
                  <td className="px-4 py-3 text-surface-400 whitespace-nowrap">
                    {log.performed_at ? new Date(log.performed_at).toLocaleString('vi-VN') : '—'}
                  </td>
                  <td className="px-4 py-3 text-surface-500 max-w-[240px] truncate" title={log.note}>{log.note}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <Card className="border-surface-700/40 shadow-xl overflow-hidden p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <History className="w-6 h-6 text-purple-400" />
          <div>
            <h3 className="text-base font-bold text-surface-100">Nhật ký Kiểm toán Bảo trì</h3>
            <p className="text-xs text-surface-400 mt-0.5">50 sự kiện gần nhất — Bật/Tắt bảo trì, Sao lưu CSDL thủ công</p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={onRefresh} loading={auditLoading}>
          <RefreshCw className="w-3.5 h-3.5" />
          Làm mới
        </Button>
      </div>

      {tableContent}
    </Card>
  );
}

AuditLogsCard.propTypes = {
  auditLogs: PropTypes.array.isRequired,
  auditLoading: PropTypes.bool.isRequired,
  onRefresh: PropTypes.func.isRequired,
};

function VerifyModal({
  showVerifyModal,
  verifyType,
  verifyStep,
  adminPassword,
  setAdminPassword,
  adminOtp,
  setAdminOtp,
  currentUserEmail,
  modalLoading,
  modalError,
  onVerifyPassword,
  onVerifyOtp,
  onClose
}) {
  if (!showVerifyModal) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-surface-900 border border-surface-700/50 rounded-2xl max-w-md w-full p-6 shadow-2xl shadow-black/20 space-y-6 animate-scale-up">
        <div className="flex items-center gap-3 border-b border-surface-700/40 pb-4">
          <div className={verifyType === 'immediate' ? 'text-red-500' : 'text-brand-400'}>
            <Lock className="w-6 h-6" />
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
          <form onSubmit={onVerifyPassword} className="space-y-4">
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
                className="w-full rounded-xl border border-surface-600/50 bg-surface-800/50 text-sm p-3 text-surface-100 placeholder:text-surface-500 focus:ring-2 focus:ring-brand-500/50 transition outline-none"
                autoFocus
              />
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="ghost" onClick={onClose}>
                Hủy bỏ
              </Button>
              <Button variant="primary" type="submit" loading={modalLoading}>
                Tiếp tục
              </Button>
            </div>
          </form>
        ) : (
          <form onSubmit={onVerifyOtp} className="space-y-4">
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
                className="w-full rounded-xl border border-surface-600/50 bg-surface-800/50 text-center text-2xl tracking-[12px] p-3 font-bold text-brand-500 focus:ring-2 focus:ring-brand-500/50 transition outline-none"
                autoFocus
              />
              <p className="text-[11px] text-surface-400 mt-2 text-center">
                Mã OTP đã được gửi tới email <span className="text-surface-100 font-medium">{currentUserEmail}</span>
              </p>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="ghost" onClick={onClose}>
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
  );
}

VerifyModal.propTypes = {
  showVerifyModal: PropTypes.bool.isRequired,
  verifyType: PropTypes.string.isRequired,
  verifyStep: PropTypes.number.isRequired,
  adminPassword: PropTypes.string.isRequired,
  setAdminPassword: PropTypes.func.isRequired,
  adminOtp: PropTypes.string.isRequired,
  setAdminOtp: PropTypes.func.isRequired,
  currentUserEmail: PropTypes.string,
  modalLoading: PropTypes.bool.isRequired,
  modalError: PropTypes.string,
  onVerifyPassword: PropTypes.func.isRequired,
  onVerifyOtp: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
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

  // ── Health Check State ──
  const [health, setHealth] = useState(null);
  const [healthLoading, setHealthLoading] = useState(false);

  // ── Backup State ──
  const [backupLoading, setBackupLoading] = useState(false);
  const [lastBackup, setLastBackup] = useState(null);

  // ── Audit Log State ──
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditLoading, setAuditLoading] = useState(false);

  // State cho Modal xác thực
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [verifyType, setVerifyType] = useState('immediate'); // 'immediate' or 'scheduled'
  const [verifyStep, setVerifyStep] = useState(1); // 1: password, 2: otp
  const [adminPassword, setAdminPassword] = useState('');
  const [adminOtp, setAdminOtp] = useState('');
  const [currentUserEmail, setCurrentUserEmail] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');

  // ── Fetch System Health ──
  const fetchHealthStatus = useCallback(async () => {
    setHealthLoading(true);
    try {
      const res = await api.get('/products/admin/maintenance/status');
      setHealth(res.data);
    } catch (err) {
      console.error("Health status fetch failed:", err);
      setHealth(null);
    }
    setHealthLoading(false);
  }, []);

  // ── Fetch Audit Logs ──
  const fetchAuditLogs = useCallback(async () => {
    setAuditLoading(true);
    try {
      const res = await api.get('/auth/system-settings/admin/audit-logs');
      setAuditLogs(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Audit logs fetch failed:", err);
      setAuditLogs([]);
    }
    setAuditLoading(false);
  }, []);

  // ── Manual Backup Handler ──
  const handleBackupNow = async () => {
    setBackupLoading(true);
    try {
      const res = await api.post('/auth/system-settings/admin/backup-trigger', {
        performedBy: currentUserEmail || 'Quản trị viên (Admin)'
      });
      setLastBackup(res.data);
      toast.success(`✅ Đã ghi nhận lệnh sao lưu! Backup ID: ${res.data.backupId}`);
      fetchAuditLogs();
    } catch (err) {
      console.error("Backup failed:", err);
      toast.error('Không thể ghi nhận lệnh sao lưu. Vui lòng thử lại.');
    }
    setBackupLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchHealthStatus();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchAuditLogs();
  }, [fetchHealthStatus, fetchAuditLogs]);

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
      setSettings(prev => ({ ...prev, isMaintenanceMode: false }));
      setHasChanges(true);
    } else {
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
      setSettings(prev => ({ ...prev, isScheduledEnable: false }));
      setHasChanges(true);
    } else {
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
      
      const isImmediate = verifyType === 'immediate';
      const updatedSettings = {
        ...settings,
        [isImmediate ? 'isMaintenanceMode' : 'isScheduledEnable']: true
      };
      setSettings(updatedSettings);

      try {
        await api.post('/auth/system-settings/admin/maintenance', updatedSettings);
      } catch (err) {
        globalThis.console.error('Error saving maintenance settings to backend:', err);
      }
      localStorage.setItem('dealwear_maintenance_settings:v1', JSON.stringify(updatedSettings));

      const logData = {
        enabledBy: currentUserEmail || 'Quản trị viên (Admin)',
        enabledAt: new Date().toISOString(),
        status: isImmediate ? 'BẬT (Lập tức)' : 'BẬT (Hẹn giờ)'
      };
      localStorage.setItem('dealwear_maintenance_log:v1', JSON.stringify(logData));
      globalThis.dispatchEvent(new Event('storage'));

      const eventType = isImmediate ? 'ENABLE' : 'SCHEDULED';
      const titlePrefix = isImmediate ? '🛡️ BẬT BẢO TRÌ' : '🕒 HẸN GIỜ BẢO TRÌ';
      const messageBody = isImmediate
        ? `Hệ thống đã được BẬT chế độ bảo trì lập tức bởi tài khoản ${currentUserEmail || 'Quản trị viên (Admin)'} vào lúc ${new Date().toLocaleTimeString('vi-VN')}.`
        : `Hệ thống đã được BẬT chế độ hẹn giờ bảo trì tự động bởi tài khoản ${currentUserEmail || 'Quản trị viên (Admin)'} vào lúc ${new Date().toLocaleTimeString('vi-VN')}.`;

      try {
        await api.post('/admin/notifications/send', {
          eventId: `MAINTENANCE-${eventType}-${crypto.randomUUID()}`,
          recipient: 'ALL_USERS',
          type: 'SYSTEM',
          subject: `${titlePrefix}: ${currentUserEmail || 'Quản trị viên (Admin)'}`,
          message: messageBody,
          metadata: { actionUrl: '/admin/settings' }
        });
      } catch (e) {
        globalThis.console.error('Error sending maintenance notification:', e);
      }

      setHasChanges(false);
      toast.success(isImmediate ? 'Xác thực thành công! Hệ thống đã chính thức BẬT Bảo trì.' : 'Xác thực thành công! Đã BẬT chế độ Hẹn giờ Bảo trì.');

      if (isImmediate) {
        setTimeout(() => {
          logout();
          globalThis.location.href = '/';
        }, 1200);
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
      await api.post('/auth/system-settings/admin/maintenance', settings);
    } catch (err) {
      globalThis.console.error('Error saving maintenance settings to backend:', err);
    }
    localStorage.setItem('dealwear_maintenance_settings:v1', JSON.stringify(settings));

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
        <div className="p-4 border border-surface-700/60 rounded-2xl flex items-start gap-3.5">
          <ShieldAlert className="w-6 h-6 text-amber-500 shrink-0" />
          <div className="text-sm leading-relaxed">
            <span className="font-bold text-surface-100 uppercase tracking-wide block mb-1">💡 Quy tắc hoạt động độc lập (Mutually Exclusive)</span>
            <span className="text-surface-400">Hai chế độ <strong className="text-surface-200">BẬT BẢO TRÌ LẬP TỨC</strong> và <strong className="text-surface-200">HẸN GIỜ TỰ ĐỘNG BẬT</strong> hoạt động tách biệt để ngăn chặn xung đột cấu hình.</span>
          </div>
        </div>

        {/* CHẾ ĐỘ 1: BẬT BẢO TRÌ NGAY LẬP TỨC */}
        <div className={`p-6 rounded-3xl border transition duration-300 ${settings.isScheduledEnable ? 'bg-surface-800/20 border-surface-700/30 opacity-40 pointer-events-none' : 'bg-surface-800/60 border-surface-700/80 shadow-lg'}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <ShieldAlert className={`w-8 h-8 shrink-0 ${settings.isMaintenanceMode ? 'text-red-500' : 'text-surface-400'}`} />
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
            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4 bg-surface-900/60 px-5 py-3 rounded-2xl border border-surface-700/60 sm:min-w-[320px]">
              <span className="text-sm font-medium text-surface-200 whitespace-nowrap">Trạng thái bảo trì:</span>
              <div className="flex items-center gap-3">
                <ToggleSwitch active={settings.isMaintenanceMode} onChange={handleToggle} disabled={!!settings.isScheduledEnable} />
                <span className={`text-xs font-bold whitespace-nowrap ${settings.isMaintenanceMode ? 'text-red-400' : 'text-surface-400'}`}>
                  {settings.isMaintenanceMode ? 'ĐANG BẬT' : 'ĐANG TẮT'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* CHẾ ĐỘ 2: LÊN LỊCH HẸN GIỜ TỰ ĐỘNG BẬT */}
        <div className={`p-6 rounded-3xl border transition duration-300 ${settings.isMaintenanceMode ? 'bg-surface-800/20 border-surface-700/30 opacity-40 pointer-events-none' : 'bg-surface-800/60 border-surface-700/80 shadow-lg'}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <Clock className={`w-8 h-8 shrink-0 ${settings.isScheduledEnable ? 'text-brand-400' : 'text-surface-400'}`} />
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
            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4 bg-surface-900/60 px-5 py-3 rounded-2xl border border-surface-700/60 sm:min-w-[320px]">
              <span className="text-sm font-medium text-surface-200 whitespace-nowrap">Hẹn giờ:</span>
              <div className="flex items-center gap-3">
                <ToggleSwitch active={!!settings.isScheduledEnable} onChange={handleScheduledToggle} disabled={!!settings.isMaintenanceMode} />
                <span className={`text-xs font-bold whitespace-nowrap ${settings.isScheduledEnable ? 'text-brand-400' : 'text-surface-400'}`}>
                  {settings.isScheduledEnable ? 'ĐÃ BẬT' : 'ĐANG TẮT'}
                </span>
              </div>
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
                  className="w-full rounded-2xl border border-brand-500/30 bg-white dark:bg-surface-800/80 text-sm p-3.5 font-bold text-black dark:text-white focus:ring-2 focus:ring-brand-500/60 transition outline-none shadow-inner"
                />
              </div>
            </div>
          )}
        </div>

        {/* CẤU HÌNH THỜI GIAN ĐẾM NGƯỢC VÀ THÔNG BÁO HIỂN THỊ */}
        <div className="p-6 bg-surface-800/40 rounded-3xl border border-surface-700/60 space-y-6 shadow-sm">
          <div className="flex items-center gap-3">
            <Clock className="w-7 h-7 text-blue-400 shrink-0" />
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
                className="w-full rounded-2xl border border-surface-700 bg-white dark:bg-surface-800/60 text-sm p-3.5 font-bold text-black dark:text-white focus:ring-2 focus:ring-brand-500/40 transition outline-none shadow-inner"
              />
            </div>

            <div>
              <label htmlFor="maint-msg" className="text-xs font-bold text-surface-300 mb-2 block uppercase tracking-wider">Dòng thông báo thứ 2</label>
              <textarea 
                id="maint-msg" 
                rows={3} 
                value={settings.message}
                onChange={(e) => handleChange('message', e.target.value)}
                className="w-full rounded-2xl border border-surface-700 bg-surface-900/60 text-sm p-4 text-surface-200 focus:ring-2 focus:ring-brand-500/40 transition outline-none resize-none shadow-inner" 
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

      <SystemHealthCard
        health={health}
        healthLoading={healthLoading}
        onRefresh={fetchHealthStatus}
      />

      <DatabaseBackupCard
        lastBackup={lastBackup}
        backupLoading={backupLoading}
        onBackupNow={handleBackupNow}
      />

      <AuditLogsCard
        auditLogs={auditLogs}
        auditLoading={auditLoading}
        onRefresh={fetchAuditLogs}
      />

      <VerifyModal
        showVerifyModal={showVerifyModal}
        verifyType={verifyType}
        verifyStep={verifyStep}
        adminPassword={adminPassword}
        setAdminPassword={setAdminPassword}
        adminOtp={adminOtp}
        setAdminOtp={setAdminOtp}
        currentUserEmail={currentUserEmail}
        modalLoading={modalLoading}
        modalError={modalError}
        onVerifyPassword={handleVerifyPassword}
        onVerifyOtp={handleVerifyOtp}
        onClose={() => setShowVerifyModal(false)}
      />
    </div>
  );
}
