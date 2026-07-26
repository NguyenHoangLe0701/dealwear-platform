import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  Bell, Save, Send, ShoppingCart, CreditCard, Shield,
  Mail, Smartphone, AlertTriangle, RefreshCw, CheckCircle2,
  Package, DollarSign, Users, Megaphone
} from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';
import api from '../../../services/api';

/* ── Toggle Switch ───────────────────────────────────────── */
function ToggleSwitch({ checked, onChange, id, label }) {
  return (
    <button type="button"
      id={id}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`
        relative w-11 h-6 rounded-full transition duration-300 cursor-pointer shrink-0
        ${checked
          ? 'bg-brand-500 shadow-[0_0_12px_rgba(var(--brand-rgb),0.3)]'
          : 'bg-surface-600 hover:bg-surface-500'}
      `}
    >
      <span
        className={`
          absolute top-[3px] w-[18px] h-[18px] rounded-full bg-white shadow-md
          transition duration-300 ease-out
          ${checked ? 'left-[22px] scale-110' : 'left-[3px] scale-100'}
        `}
      />
    </button>
  );
}
ToggleSwitch.propTypes = {
  checked: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
  id: PropTypes.string,
  label: PropTypes.string,
};

/* ── Notification Row ────────────────────────────────────── */
function NotificationRow({ icon, label, description, checked, onChange, id }) {
  const Icon = icon;
  return (
    <div className="flex items-center justify-between gap-4 py-3.5 px-1 group">
      <div className="flex items-center gap-3 min-w-0">
        <Icon className="w-5 h-5 text-surface-400 group-hover:text-surface-200 transition-colors shrink-0" />
        <div className="min-w-0">
          <p className="text-sm font-medium text-surface-200">{label}</p>
          {description && (
            <p className="text-[11px] text-surface-500 mt-0.5 line-clamp-1">{description}</p>
          )}
        </div>
      </div>
      <ToggleSwitch checked={checked} onChange={onChange} id={id} />
    </div>
  );
}
NotificationRow.propTypes = {
  icon: PropTypes.elementType.isRequired,
  label: PropTypes.string.isRequired,
  description: PropTypes.string,
  checked: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
  id: PropTypes.string,
};

/* ── Section Header ──────────────────────────────────────── */
function SectionHeader({ icon, title, count }) {
  const Icon = icon;
  return (
    <div className="flex items-center gap-2.5 mb-1">
      <Icon className="w-5 h-5 text-brand-400 shrink-0" />
      <h3 className="font-bold text-surface-100 text-sm">{title}</h3>
      {count !== undefined && (
        <Badge variant="default">{count} mục</Badge>
      )}
    </div>
  );
}
SectionHeader.propTypes = {
  icon: PropTypes.elementType.isRequired,
  title: PropTypes.string.isRequired,
  count: PropTypes.number,
};

/* ── Main Component ──────────────────────────────────────── */
const channelLabel = {
  all: 'Tất cả kênh',
  push: 'Push Notification (App)',
  email: 'Email',
};

export default function NotificationSettings() {
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const [bulkMessage, setBulkMessage] = useState('');
  const [bulkChannel, setBulkChannel] = useState('all');
  const [userCount, setUserCount] = useState(0);

  useEffect(() => {
    const fetchUserCount = async () => {
      try {
        const res = await api.get('/users', { params: { page: 0, size: 1 } });
        if (res.data?.totalElements !== undefined) {
          setUserCount(res.data.totalElements);
        }
      } catch (err) {
        console.error('Lỗi khi lấy số lượng user:', err);
      }
    };
    fetchUserCount();
  }, []);

  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('dealwear_notification_settings:v1');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.warn('Failed to parse settings', e);
      }
    }
    return {
      newOrder: true,
      completedOrder: true,
      cancelledOrder: false,
      commissionApproved: true,
      withdrawalRequest: true,
      paymentSuccess: true,
      securityAlert: true,
      systemUpdate: false,
      pushNotification: true,
      emailNotification: true,
    };
  });

  const toggle = (key) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    setSaving(true);
    localStorage.setItem('dealwear_notification_settings:v1', JSON.stringify(notifications));
    await new Promise((r) => setTimeout(r, 600));
    setSaving(false);
    toast.success('Đã lưu cài đặt thông báo thành công!');
  };

  const handleBulkSend = async () => {
    if (!bulkMessage || !bulkMessage.trim()) {
      toast.error('Vui lòng nhập nội dung thông báo trước khi gửi!');
      return;
    }
    setSending(true);
    try {
      // For Push or All: Broadcast via WebSocket (SYSTEM type)
      if (bulkChannel === 'push' || bulkChannel === 'all') {
        await api.post('/admin/notifications/send', {
          eventId: `BULK-PUSH-${Date.now()}`,
          recipient: 'ALL_USERS',
          type: 'SYSTEM',
          subject: 'Thông báo từ Quản trị viên',
          message: bulkMessage,
          metadata: { channel: bulkChannel }
        });
      }

      // For Email or All: Fetch users and send via Campaign endpoint
      if (bulkChannel === 'email' || bulkChannel === 'all') {
        const userRes = await api.get('/users', { params: { size: 5000 } });
        const fetchedUsers = userRes.data?.data || [];
        const activeUsers = fetchedUsers.filter(u => {
          if (u.deletedAt) return false;
          const s = (u.status || '').toUpperCase();
          return s !== 'DELETED' && s !== 'SUSPENDED' && s !== 'BANNED';
        });

        const recipients = activeUsers.map(u => ({ userId: String(u.id), email: u.email }));

        if (recipients.length > 0) {
          await api.post('/admin/notifications/campaign', {
            subject: 'Thông báo từ Quản trị viên',
            message: bulkMessage,
            campaignUrl: 'https://dealwear.vn',
            products: [],
            recipients: recipients
          });
        }
      }

      setBulkMessage('');
      toast.success('Đã gửi thông báo hàng loạt thành công!');
      setSending(false);
    } catch (error) {
      console.error('Lỗi khi gửi thông báo hàng loạt:', error);
      toast.error('Gửi thông báo thất bại. Vui lòng thử lại.');
      setSending(false);
    }
  };

  return (
    <div className="space-y-5 animate-slide-up">
      {/* ─── Toggle Groups ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Order Notifications */}
        <Card className="p-5 border-surface-700/40 shadow-xl">
          <SectionHeader icon={ShoppingCart} title="Thông báo đơn hàng" count={3} />
          <div className="mt-3 divide-y divide-surface-700/25">
            <NotificationRow
              id="notif-new-order"
              icon={Package}
              label="Đơn hàng mới"
              description="Khi có đơn affiliate mới được tạo"
              checked={notifications.newOrder}
              onChange={() => toggle('newOrder')}
            />
            <NotificationRow
              id="notif-completed-order"
              icon={CheckCircle2}
              label="Đơn hàng hoàn thành"
              description="Khi đơn hàng được giao thành công"
              checked={notifications.completedOrder}
              onChange={() => toggle('completedOrder')}
            />
            <NotificationRow
              id="notif-cancelled-order"
              icon={AlertTriangle}
              label="Đơn hàng bị hủy"
              description="Khi đơn hàng bị hủy hoặc hoàn trả"
              checked={notifications.cancelledOrder}
              onChange={() => toggle('cancelledOrder')}
            />
          </div>
        </Card>

        {/* Commission Notifications */}
        <Card className="p-5 border-surface-700/40 shadow-xl">
          <SectionHeader icon={DollarSign} title="Thông báo hoa hồng" count={3} />
          <div className="mt-3 divide-y divide-surface-700/25">
            <NotificationRow
              id="notif-commission-approved"
              icon={CheckCircle2}
              label="Hoa hồng được duyệt"
              description="Khi hoa hồng affiliate được phê duyệt"
              checked={notifications.commissionApproved}
              onChange={() => toggle('commissionApproved')}
            />
            <NotificationRow
              id="notif-withdrawal"
              icon={CreditCard}
              label="Yêu cầu rút tiền mới"
              description="Khi có yêu cầu rút tiền từ affiliate"
              checked={notifications.withdrawalRequest}
              onChange={() => toggle('withdrawalRequest')}
            />
            <NotificationRow
              id="notif-payment"
              icon={DollarSign}
              label="Thanh toán thành công"
              description="Khi giao dịch thanh toán hoàn tất"
              checked={notifications.paymentSuccess}
              onChange={() => toggle('paymentSuccess')}
            />
          </div>
        </Card>

        {/* System Notifications */}
        <Card className="p-5 border-surface-700/40 shadow-xl">
          <SectionHeader icon={Shield} title="Thông báo hệ thống" count={2} />
          <div className="mt-3 divide-y divide-surface-700/25">
            <NotificationRow
              id="notif-security"
              icon={Shield}
              label="Cảnh báo bảo mật"
              description="Phát hiện đăng nhập lạ hoặc hoạt động đáng ngờ"
              checked={notifications.securityAlert}
              onChange={() => toggle('securityAlert')}
            />
            <NotificationRow
              id="notif-system-update"
              icon={RefreshCw}
              label="Cập nhật hệ thống"
              description="Thông báo bảo trì hoặc nâng cấp phiên bản"
              checked={notifications.systemUpdate}
              onChange={() => toggle('systemUpdate')}
            />
          </div>
        </Card>

        {/* Channel Settings */}
        <Card className="p-5 border-surface-700/40 shadow-xl">
          <SectionHeader icon={Bell} title="Kênh gửi thông báo" count={2} />
          <div className="mt-3 divide-y divide-surface-700/25">
            <NotificationRow
              id="notif-push"
              icon={Smartphone}
              label="Push Notification"
              description="Gửi thông báo qua ứng dụng di động"
              checked={notifications.pushNotification}
              onChange={() => toggle('pushNotification')}
            />
            <NotificationRow
              id="notif-email"
              icon={Mail}
              label="Email"
              description="Gửi thông báo qua địa chỉ email đã đăng ký"
              checked={notifications.emailNotification}
              onChange={() => toggle('emailNotification')}
            />
          </div>

          {/* Quick stats */}
          <div className="mt-4 p-3 bg-surface-700/20 rounded-xl border border-surface-700/30">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-surface-500">Kênh đang bật</span>
              <span className="text-sm font-bold text-brand-400">
                {[notifications.pushNotification, notifications.emailNotification].filter(Boolean).length} / 2
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* ─── Save ─── */}
      <div className="flex justify-end">
        <Button
          variant="primary"
          icon={Save}
          onClick={handleSave}
          loading={saving}
          className="px-8 shadow-lg shadow-brand-500/20"
        >
          Lưu cài đặt thông báo
        </Button>
      </div>

      {/* ─── Bulk Notification ─── */}
      <Card className="p-6 border-surface-700/40 shadow-xl">
        <div className="flex items-center gap-2.5 mb-5">
          <Megaphone className="w-6 h-6 text-warning-400 shrink-0" />
          <div>
            <h3 className="font-bold text-surface-100">Gửi thông báo hàng loạt</h3>
            <p className="text-[10px] text-surface-500 mt-0.5">Gửi thông báo đến tất cả người dùng trong hệ thống</p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Channel select */}
          <div>
            <label htmlFor="bulk-channel-select" className="text-[11px] font-bold text-surface-400 mb-1.5 block uppercase tracking-wider">
              Kênh gửi
            </label>
            <div id="bulk-channel-select" className="flex gap-2">
              {Object.entries(channelLabel).map(([key, label]) => (
                <button type="button"
                  key={key}
                  onClick={() => setBulkChannel(key)}
                  className={`
                    px-3.5 py-2 rounded-lg text-xs font-medium transition cursor-pointer
                    ${bulkChannel === key
                      ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20'
                      : 'bg-surface-700/50 text-surface-400 hover:bg-surface-700 hover:text-surface-200'}
                  `}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Message */}
          <div>
            <label htmlFor="bulk-message-input" className="text-[11px] font-bold text-surface-400 mb-1.5 block uppercase tracking-wider">
              Nội dung thông báo *
            </label>
            <textarea
              id="bulk-message-input"
              rows={4}
              value={bulkMessage}
              onChange={(e) => setBulkMessage(e.target.value)}
              placeholder="Nhập nội dung thông báo gửi đến người dùng..."
              className="w-full rounded-xl border border-surface-700 bg-surface-800/60 text-sm text-surface-100 p-3.5 focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 transition outline-none resize-none placeholder:text-surface-500"
            />
            <p className="text-[10px] text-surface-500 mt-1.5">
              {bulkMessage.length} ký tự • Gửi qua: {channelLabel[bulkChannel]}
            </p>
          </div>

          {/* Send */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2">
              <Users className="w-3.5 h-3.5 text-surface-500" />
              <span className="text-[11px] text-surface-500">
                Sẽ gửi đến <span className="font-bold text-surface-300">{userCount.toLocaleString()}</span> người dùng
              </span>
            </div>
            <Button
              variant="primary"
              icon={Send}
              onClick={handleBulkSend}
              loading={sending}
              disabled={sending}
              className="px-6"
            >
              Gửi thông báo
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
