/**
 * SettingsPage — system configuration.
 */
import { useState } from 'react';
import { Save, Globe, Percent, Bell, Shield, Palette } from 'lucide-react';
import { Card, Button, Input } from '../../components/ui';

const tabs = [
  { id: 'general', label: 'Chung', icon: Globe },
  { id: 'commission', label: 'Hoa hồng', icon: Percent },
  { id: 'notifications', label: 'Thông báo', icon: Bell },
  { id: 'security', label: 'Bảo mật', icon: Shield },
  { id: 'appearance', label: 'Giao diện', icon: Palette },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('general');

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-surface-100">Cài đặt hệ thống</h1>
        <p className="text-sm text-surface-400 mt-1">Quản lý cấu hình hệ thống DealWear</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar tabs */}
        <div className="lg:w-56 flex-shrink-0">
          <Card padding="p-2">
            <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-brand-600/20 text-brand-400'
                      : 'text-surface-400 hover:text-surface-200 hover:bg-surface-700/50'
                  }`}
                >
                  <tab.icon className="w-4 h-4 flex-shrink-0" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </Card>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {activeTab === 'general' && (
            <Card>
              <h2 className="text-lg font-semibold text-surface-100 mb-6">Cài đặt chung</h2>
              <div className="space-y-5 max-w-xl">
                <Input id="set-sitename" label="Tên website" defaultValue="DealWear" />
                <Input id="set-url" label="URL Website" defaultValue="https://dealwear.vn" />
                <Input id="set-email" label="Email liên hệ" defaultValue="admin@dealwear.vn" type="email" />
                <Input id="set-phone" label="Hotline" defaultValue="1900 xxxx" />
                <div>
                  <label className="text-sm font-medium text-surface-300 mb-1.5 block">Mô tả website</label>
                  <textarea rows={3} defaultValue="DealWear - Nền tảng Affiliate Marketing chuyên nghiệp" className="w-full rounded-lg border border-surface-700 bg-surface-800/60 text-surface-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 resize-none" />
                </div>
                <Button icon={Save}>Lưu thay đổi</Button>
              </div>
            </Card>
          )}

          {activeTab === 'commission' && (
            <Card>
              <h2 className="text-lg font-semibold text-surface-100 mb-6">Cài đặt hoa hồng</h2>
              <div className="space-y-5 max-w-xl">
                <Input id="set-default-rate" label="Tỷ lệ hoa hồng mặc định (%)" type="number" defaultValue="15" />
                <Input id="set-min-payout" label="Số tiền thanh toán tối thiểu (VNĐ)" type="number" defaultValue="100000" />
                <Input id="set-payout-day" label="Ngày thanh toán hàng tháng" type="number" defaultValue="15" />
                <div>
                  <label className="text-sm font-medium text-surface-300 mb-1.5 block">Shopee Partner ID</label>
                  <input type="text" defaultValue="SP-XXXXXX" className="w-full rounded-lg border border-surface-700 bg-surface-800/60 text-surface-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500" />
                </div>
                <div>
                  <label className="text-sm font-medium text-surface-300 mb-1.5 block">Shopee API Key</label>
                  <input type="password" defaultValue="••••••••••••" className="w-full rounded-lg border border-surface-700 bg-surface-800/60 text-surface-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500" />
                </div>
                <Button icon={Save}>Lưu thay đổi</Button>
              </div>
            </Card>
          )}

          {activeTab === 'notifications' && (
            <Card>
              <h2 className="text-lg font-semibold text-surface-100 mb-6">Cài đặt thông báo</h2>
              <div className="space-y-4 max-w-xl">
                {[
                  { label: 'Đơn hàng mới', desc: 'Thông báo khi có đơn hàng affiliate mới' },
                  { label: 'Hoa hồng được duyệt', desc: 'Khi hoa hồng chuyển sang trạng thái đã thanh toán' },
                  { label: 'Người dùng mới đăng ký', desc: 'Có affiliate mới đăng ký tài khoản' },
                  { label: 'Báo cáo hàng tuần', desc: 'Gửi email tổng kết hiệu suất mỗi tuần' },
                  { label: 'Cảnh báo hệ thống', desc: 'Thông báo khi có lỗi hoặc sự cố' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-surface-800/40 border border-surface-700/30">
                    <div>
                      <p className="text-sm font-medium text-surface-200">{item.label}</p>
                      <p className="text-xs text-surface-500 mt-0.5">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked={i < 3} className="sr-only peer" />
                      <div className="w-11 h-6 bg-surface-600 peer-focus:ring-2 peer-focus:ring-brand-500/50 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-brand-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all" />
                    </label>
                  </div>
                ))}
                <Button icon={Save}>Lưu thay đổi</Button>
              </div>
            </Card>
          )}

          {activeTab === 'security' && (
            <Card>
              <h2 className="text-lg font-semibold text-surface-100 mb-6">Bảo mật</h2>
              <div className="space-y-5 max-w-xl">
                <Input id="sec-current" label="Mật khẩu hiện tại" type="password" placeholder="Nhập mật khẩu hiện tại" />
                <Input id="sec-new" label="Mật khẩu mới" type="password" placeholder="Nhập mật khẩu mới" />
                <Input id="sec-confirm" label="Xác nhận mật khẩu mới" type="password" placeholder="Nhập lại mật khẩu mới" />
                <div className="flex items-center justify-between p-4 rounded-xl bg-surface-800/40 border border-surface-700/30">
                  <div>
                    <p className="text-sm font-medium text-surface-200">Xác thực 2 yếu tố (2FA)</p>
                    <p className="text-xs text-surface-500 mt-0.5">Bảo vệ tài khoản với lớp bảo mật bổ sung</p>
                  </div>
                  <Button variant="outline" size="sm">Kích hoạt</Button>
                </div>
                <Button icon={Save}>Cập nhật mật khẩu</Button>
              </div>
            </Card>
          )}

          {activeTab === 'appearance' && (
            <Card>
              <h2 className="text-lg font-semibold text-surface-100 mb-6">Giao diện</h2>
              <div className="space-y-6 max-w-xl">
                <div>
                  <label className="text-sm font-medium text-surface-300 mb-3 block">Màu chủ đạo</label>
                  <div className="flex gap-3">
                    {['#8b5cf6', '#3b82f6', '#22c55e', '#f43f5e', '#f97316', '#06b6d4'].map((c) => (
                      <button
                        key={c}
                        className="w-10 h-10 rounded-xl border-2 border-transparent hover:border-white/50 transition-all hover:scale-110"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-surface-300 mb-3 block">Chế độ hiển thị</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button className="p-4 rounded-xl bg-surface-900 border-2 border-brand-500 text-center">
                      <div className="w-full h-16 rounded-lg bg-surface-950 mb-2" />
                      <span className="text-sm text-surface-200 font-medium">Tối (Dark)</span>
                    </button>
                    <button className="p-4 rounded-xl bg-surface-200 border-2 border-transparent hover:border-surface-400 text-center transition-all">
                      <div className="w-full h-16 rounded-lg bg-white mb-2 border border-surface-300" />
                      <span className="text-sm text-surface-700 font-medium">Sáng (Light)</span>
                    </button>
                  </div>
                </div>
                <Button icon={Save}>Lưu thay đổi</Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
