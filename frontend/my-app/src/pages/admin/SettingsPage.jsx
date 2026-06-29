import { useState, useEffect } from 'react';
import { 
  Save, Globe, Percent, Bell,
  Mail, Phone, Link, 
  ChevronRight, Settings, ShieldAlert
} from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import CommissionSettings from './settings/CommissionSettings';
import NotificationSettings from './settings/NotificationSettings';
import MaintenanceSettings from './settings/MaintenanceSettings';
import api from '../../services/api';

const tabs = [
  { id: 'general', label: 'Cấu hình', icon: Globe, description: 'Thiết lập hệ thống & Liên hệ' },
  { id: 'commission', label: 'Hoa hồng', icon: Percent, description: 'Tỷ lệ chia sẻ doanh thu' },
  { id: 'notifications', label: 'Thông báo', icon: Bell, description: 'Tùy chọn nhận tin nhắn' },
  { id: 'maintenance', label: 'Bảo trì hệ thống', icon: ShieldAlert, description: 'Quản lý trạng thái bảo trì' },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('general');
  const [generalSettings, setGeneralSettings] = useState(() => {
    const saved = localStorage.getItem('dealwear_general_settings:v1');
    return saved ? JSON.parse(saved) : {
      sitename: 'DealWear',
      url: 'https://dealwear.vn',
      bio: 'DealWear - Nền tảng Affiliate Marketing chuyên nghiệp.',
      email: 'dealwearaffiliate@gmail.com',
      phone: '0969581049',
      address: 'UTH Cơ sở 3, Quận 12, TP.HCM',
      workingHours: '8:00 - 22:00'
    };
  });

  useEffect(() => {
    const fetchGeneral = async () => {
      try {
        const res = await api.get('/auth/system-settings/general');
        if (res.data) {
          setGeneralSettings(res.data);
          localStorage.setItem('dealwear_general_settings:v1', JSON.stringify(res.data));
        }
      } catch (err) {
        globalThis.console.error('Error fetching general settings from backend:', err);
      }
    };
    fetchGeneral();
  }, []);

  const handleSave = async () => {
    const sitename = document.getElementById('set-sitename').value;
    const url = document.getElementById('set-url').value;
    const bio = document.getElementById('set-bio').value;
    const email = document.getElementById('set-email-contact').value;
    const phone = document.getElementById('set-phone-hotline').value;
    const address = document.getElementById('set-address').value;
    const workingHours = document.getElementById('set-working-hours').value;
    
    const newSettings = { sitename, url, bio, email, phone, address, workingHours };
    setGeneralSettings(newSettings);
    try {
      await api.post('/auth/system-settings/general', newSettings);
    } catch (err) {
      globalThis.console.error('Error saving general settings to backend:', err);
    }
    localStorage.setItem('dealwear_general_settings:v1', JSON.stringify(newSettings));
    globalThis.dispatchEvent(new Event('storage'));
    toast.success('Cài đặt đã được lưu thành công!');
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Concise Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-1">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-500/10 rounded-xl flex items-center justify-center border border-brand-500/20">
            <Settings className="w-5 h-5 text-brand-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-surface-100 tracking-tight">Cài đặt</h1>
            <p className="text-xs text-surface-400 font-medium">Quản lý tài khoản và thiết lập hệ thống DealWear</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-surface-500 bg-surface-800/50 px-3 py-1.5 rounded-full border border-surface-700/50">
          <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />{' '}
          Hệ thống đang hoạt động ổn định
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Sidebar Navigation - Balanced Style */}
        <aside className="w-full lg:w-72 flex-shrink-0">
          <Card padding="p-1.5" className="sticky top-24 border-surface-700/40 shadow-xl bg-surface-800/40 backdrop-blur-sm">
            <nav className="space-y-1">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button type="button"
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`
                      w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-medium transition-all group
                      ${isActive 
                        ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20' 
                        : 'text-surface-400 hover:text-surface-100 hover:bg-surface-700/60'}
                    `}
                  >
                    <div className={`
                      p-1.5 rounded-lg transition-colors
                      ${isActive ? 'bg-white/20' : 'bg-surface-700 group-hover:bg-surface-600'}
                    `}>
                      <tab.icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="leading-tight">{tab.label}</p>
                      {!isActive && <p className="text-[10px] text-surface-500 mt-0.5 font-normal line-clamp-1">{tab.description}</p>}
                    </div>
                    {isActive && <ChevronRight className="w-3.5 h-3.5 opacity-70" />}
                  </button>
                );
              })}
            </nav>
          </Card>
        </aside>

          {/* Main Content Area */}
          <main className="flex-1 min-w-0 w-full space-y-5">

          {activeTab === 'general' && (
            <Card className="animate-slide-up space-y-8 p-6 border-surface-700/40">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-6">
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 bg-brand-500/10 rounded-lg">
                      <Globe className="w-4 h-4 text-brand-400" />
                    </div>
                    <h3 className="font-bold text-surface-100">Hệ thống</h3>
                  </div>
                  <div className="space-y-4">
                    <Input id="set-sitename" label="Tên nền tảng" defaultValue={generalSettings.sitename} />
                    <Input id="set-url" label="Website URL" icon={Link} defaultValue={generalSettings.url} />
                    <div>
                      <label htmlFor="set-bio" className="text-[11px] font-bold text-surface-400 mb-1.5 block uppercase tracking-wider">Giới thiệu ngắn</label>
                      <textarea id="set-bio" rows={3} className="w-full rounded-xl border border-surface-700 bg-surface-800/60 text-sm p-3 focus:ring-2 focus:ring-brand-500/40 transition-all outline-none resize-none" defaultValue={generalSettings.bio} />
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 bg-brand-500/10 rounded-lg">
                      <Mail className="w-4 h-4 text-brand-400" />
                    </div>
                    <h3 className="font-bold text-surface-100">Liên hệ</h3>
                  </div>
                  <div className="space-y-4">
                    <Input id="set-email-contact" label="Email hỗ trợ" icon={Mail} defaultValue={generalSettings.email} />
                    <Input id="set-phone-hotline" label="Điện thoại (Hotline)" icon={Phone} defaultValue={generalSettings.phone} />
                    <Input id="set-address" label="Địa chỉ văn phòng" defaultValue={generalSettings.address} />
                    <Input id="set-working-hours" label="Giờ làm việc" defaultValue={generalSettings.workingHours} />
                    <div className="p-4 rounded-xl bg-surface-700/20 border border-surface-700 border-dashed">
                      <p className="text-[11px] text-surface-500 leading-relaxed italic">
                        Thông tin này sẽ xuất hiện trên trang Landing và nội dung Email.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="pt-5 border-t border-surface-700/60 flex justify-end">
                <Button variant="primary" icon={Save} onClick={handleSave}>Lưu cấu hình</Button>
              </div>
            </Card>
          )}

          {activeTab === 'commission' && <CommissionSettings />}
          {activeTab === 'notifications' && <NotificationSettings />}
          {activeTab === 'maintenance' && <MaintenanceSettings />}
        </main>
      </div>
    </div>
  );
}
