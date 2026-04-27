/**
 * SettingsPage — system configuration.
 * Updated to support dynamic theme and color switching.
 */
import { useState } from 'react';
import { Save, Globe, Percent, Bell, Shield, Palette, Check, User } from 'lucide-react';
import { Card, Button, Input } from '../../components/ui';
import { useTheme, PRESET_COLORS } from '../../store/ThemeContext';
import useAuth from '../../hooks/useAuth';

const tabs = [
  { id: 'profile', label: 'Hồ sơ cá nhân', icon: User },
  { id: 'general', label: 'Chung', icon: Globe },
  { id: 'commission', label: 'Hoa hồng', icon: Percent },
  { id: 'notifications', label: 'Thông báo', icon: Bell },
  { id: 'security', label: 'Bảo mật', icon: Shield },
  { id: 'appearance', label: 'Giao diện', icon: Palette },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('profile');
  const { themeMode, setThemeMode, brandColor, setBrandColor } = useTheme();
  const { user, updateProfile } = useAuth();

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    phoneNumber: user?.phoneNumber || '',
    avatarUrl: user?.avatarUrl || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileForm(p => ({ ...p, [name]: value }));
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      await updateProfile(profileForm);
      alert('Đã cập nhật hồ sơ cá nhân thành công!');
    } catch (err) {
      alert('Cập nhật thất bại. Vui lòng thử lại sau.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSave = () => {
    alert('Cài đặt đã được lưu thành công!');
  };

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
                      ? 'bg-brand-500/10 text-brand-500'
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
          {activeTab === 'profile' && (
            <Card className="animate-fade-in">
              <h2 className="text-lg font-semibold text-surface-100 mb-6">Hồ sơ cá nhân</h2>
              
              <div className="flex flex-col sm:flex-row gap-8 mb-8 items-start">
                {/* Avatar Preview */}
                <div className="flex flex-col items-center gap-3">
                  <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-surface-700/50 shadow-xl flex items-center justify-center bg-surface-800">
                    {profileForm.avatarUrl ? (
                      <img src={profileForm.avatarUrl} alt="Avatar" className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
                    ) : (
                      <span className="text-3xl font-bold text-surface-500">{(profileForm.fullName || 'U').charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-surface-400 font-medium">Ảnh đại diện</p>
                  </div>
                </div>
                
                {/* Profile Form */}
                <div className="space-y-5 max-w-xl flex-1">
                  <Input 
                    id="set-email" 
                    label="Email (Không thể thay đổi)" 
                    defaultValue={user?.email || ''} 
                    disabled 
                  />
                  <Input 
                    id="set-fullname" 
                    name="fullName"
                    label="Họ và tên" 
                    value={profileForm.fullName} 
                    onChange={handleProfileChange}
                  />
                  <Input 
                    id="set-phone" 
                    name="phoneNumber"
                    label="Số điện thoại" 
                    value={profileForm.phoneNumber} 
                    onChange={handleProfileChange}
                  />
                  <Input 
                    id="set-avatar" 
                    name="avatarUrl"
                    label="Link ảnh đại diện (URL)" 
                    value={profileForm.avatarUrl} 
                    onChange={handleProfileChange}
                    placeholder="https://..."
                  />
                  <Button icon={Save} onClick={handleSaveProfile} loading={savingProfile}>
                    Cập nhật hồ sơ
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'general' && (
            <Card className="animate-fade-in">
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
                <Button icon={Save} onClick={handleSave}>Lưu thay đổi</Button>
              </div>
            </Card>
          )}

          {activeTab === 'appearance' && (
            <Card className="animate-fade-in">
              <h2 className="text-lg font-semibold text-surface-100 mb-6">Giao diện</h2>
              <div className="space-y-8 max-w-2xl">
                {/* Color Selection */}
                <div>
                  <label className="text-sm font-medium text-surface-400 mb-4 block">Màu chủ đạo (Brand Color)</label>
                  <div className="flex flex-wrap gap-4">
                    {PRESET_COLORS.map((color) => (
                      <button
                        key={color.hex}
                        onClick={() => setBrandColor(color.hex)}
                        className={`
                          group relative w-12 h-12 rounded-2xl transition-all duration-300 hover:scale-110 active:scale-95
                          flex items-center justify-center shadow-lg
                          ${brandColor === color.hex ? 'ring-2 ring-offset-4 ring-offset-surface-900 ring-brand-500' : 'hover:ring-2 hover:ring-surface-400'}
                        `}
                        style={{ backgroundColor: color.hex }}
                        title={color.name}
                      >
                        {brandColor === color.hex && <Check className="w-6 h-6 text-white drop-shadow-md" />}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-surface-500 mt-4 leading-relaxed">
                    Chọn màu sắc phù hợp với thương hiệu của bạn. Toàn bộ hệ thống (nút, biểu đồ, tiêu đề) sẽ tự động thay đổi theo màu bạn chọn.
                  </p>
                </div>

                {/* Theme Mode Selection */}
                <div>
                  <label className="text-sm font-medium text-surface-400 mb-4 block">Chế độ hiển thị</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Dark Mode Option */}
                    <button 
                      onClick={() => setThemeMode('dark')}
                      className={`
                        relative overflow-hidden p-5 rounded-2xl border-2 transition-all duration-300 text-left group
                        ${themeMode === 'dark' ? 'border-brand-500 bg-surface-850 shadow-xl' : 'border-surface-700 bg-surface-800/40 hover:border-surface-600'}
                      `}
                    >
                      <div className="w-full h-24 rounded-xl bg-surface-900 mb-4 border border-surface-700 shadow-inner overflow-hidden">
                        <div className="h-4 w-full bg-surface-800" />
                        <div className="p-2 space-y-1.5">
                          <div className="h-2 w-2/3 bg-brand-500/40 rounded" />
                          <div className="h-2 w-1/2 bg-surface-700 rounded" />
                          <div className="h-4 w-1/3 bg-brand-500 rounded mt-2" />
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className={`font-semibold ${themeMode === 'dark' ? 'text-surface-100' : 'text-surface-400'}`}>Tối (Dark Mode)</p>
                          <p className="text-xs text-surface-500 mt-0.5">Giảm mỏi mắt trong môi trường tối</p>
                        </div>
                        {themeMode === 'dark' && <div className="w-5 h-5 rounded-full bg-brand-500 flex items-center justify-center"><Check className="w-3 h-3 text-white" /></div>}
                      </div>
                    </button>

                    {/* Light Mode Option */}
                    <button 
                       onClick={() => setThemeMode('light')}
                       className={`
                        relative overflow-hidden p-5 rounded-2xl border-2 transition-all duration-300 text-left group
                        ${themeMode === 'light' ? 'border-brand-500 bg-white shadow-xl' : 'border-surface-700 bg-surface-800/40 hover:border-surface-600'}
                      `}
                    >
                      <div className="w-full h-24 rounded-xl bg-slate-50 mb-4 border border-slate-200 shadow-inner overflow-hidden">
                        <div className="h-4 w-full bg-slate-200" />
                        <div className="p-2 space-y-1.5">
                          <div className="h-2 w-2/3 bg-brand-500/20 rounded" />
                          <div className="h-2 w-1/2 bg-slate-300 rounded" />
                          <div className="h-4 w-1/3 bg-brand-500 rounded mt-2" />
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className={`font-semibold ${themeMode === 'light' ? 'text-slate-900' : 'text-surface-400'}`}>Sáng (Light Mode)</p>
                          <p className="text-xs text-surface-500 mt-0.5">Giao diện truyền thống, rõ ràng</p>
                        </div>
                        {themeMode === 'light' && <div className="w-5 h-5 rounded-full bg-brand-500 flex items-center justify-center"><Check className="w-3 h-3 text-white" /></div>}
                      </div>
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-surface-700/50">
                  <Button icon={Save} onClick={handleSave} className="w-full sm:w-auto">Lưu thay đổi</Button>
                </div>
              </div>
            </Card>
          )}

          {/* Placeholder for other tabs */}
          {activeTab !== 'general' && activeTab !== 'appearance' && (
            <Card>
              <div className="py-20 text-center">
                <p className="text-surface-500 italic">Tính năng {tabs.find(t => t.id === activeTab)?.label} đang được phát triển...</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
