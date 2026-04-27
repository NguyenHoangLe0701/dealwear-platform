import { useState, useEffect } from 'react';
import { 
  Save, Globe, Percent, Bell, Shield, Palette, Check, User, 
  Mail, Phone, Link, Info, CreditCard, Lock, Monitor, Image as ImageIcon,
  ChevronRight, Camera, Sparkles, Settings
} from 'lucide-react';
import { Card, Button, Input } from '../../components/ui';
import { useTheme, PRESET_COLORS } from '../../store/ThemeContext';
import useAuth from '../../hooks/useAuth';

const tabs = [
  { id: 'profile', label: 'Hồ sơ', icon: User, description: 'Thông tin cá nhân & Ảnh đại diện' },
  { id: 'general', label: 'Cấu hình', icon: Globe, description: 'Thiết lập hệ thống & Liên hệ' },
  { id: 'commission', label: 'Hoa hồng', icon: Percent, description: 'Tỷ lệ chia sẻ doanh thu' },
  { id: 'notifications', label: 'Thông báo', icon: Bell, description: 'Tùy chọn nhận tin nhắn' },
  { id: 'security', label: 'Bảo mật', icon: Shield, description: 'Mật khẩu & Quyền truy cập' },
  { id: 'appearance', label: 'Giao diện', icon: Palette, description: 'Màu sắc & Chế độ hiển thị' },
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

  // Sync form when user data is loaded/updated
  useEffect(() => {
    if (user) {
      setProfileForm({
        fullName: user.fullName || '',
        phoneNumber: user.phoneNumber || '',
        avatarUrl: user.avatarUrl || '',
      });
    }
  }, [user]);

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
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-12">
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
          <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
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
                  <button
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
          {activeTab === 'profile' && (
            <div className="space-y-5 animate-slide-up">
              <Card padding="p-0" className="overflow-hidden border-surface-700/40 shadow-2xl">
                {/* Premium Dark Mesh Banner */}
                <div className="h-32 bg-surface-900 relative overflow-hidden">
                  <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_50%_0%,rgba(var(--brand-rgb),0.2),transparent_50%)]" />
                  <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(at 100% 100%, #1e293b 0px, transparent 50%), radial-gradient(at 0% 0%, #0f172a 0px, transparent 50%)' }} />
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
                </div>
                
                <div className="px-6 pb-8">
                  {/* Large Avatar */}
                  <div className="flex flex-col sm:flex-row items-end gap-6 -mt-10 mb-8 relative z-10">
                    <div className="relative group cursor-pointer">
                      <div className="w-28 h-28 rounded-2xl overflow-hidden ring-[5px] ring-surface-900 shadow-2xl bg-surface-800 transition-transform duration-500 group-hover:scale-[1.02]">
                        {profileForm.avatarUrl ? (
                          <img src={profileForm.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-surface-700 to-surface-800">
                            <User className="w-10 h-10 text-surface-500" />
                          </div>
                        )}
                      </div>
                      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all rounded-2xl">
                        <Camera className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    
                    <div className="pb-2">
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-bold text-surface-100">{profileForm.fullName || 'Người dùng DealWear'}</h3>
                        <div className="px-2 py-0.5 rounded-md bg-brand-500/10 border border-brand-500/20 text-[10px] font-bold text-brand-400 uppercase tracking-wider">Verified</div>
                      </div>
                      <p className="text-xs text-surface-400 flex items-center gap-1.5 mt-1 font-medium">
                        <Mail className="w-3.5 h-3.5 text-surface-500" />
                        {user?.email}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                    {/* Information Groups */}
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-surface-500 flex items-center gap-2">
                        <span className="w-1 h-3 bg-brand-500 rounded-full" />
                        Thông tin cá nhân
                      </h4>
                      <div className="space-y-4">
                        <Input 
                          id="set-fullname" 
                          name="fullName"
                          label="Họ và tên" 
                          placeholder="Họ và tên của bạn"
                          value={profileForm.fullName} 
                          onChange={handleProfileChange}
                        />
                        <Input 
                          id="set-phone" 
                          name="phoneNumber"
                          label="Số điện thoại" 
                          icon={Phone}
                          placeholder="09xx xxx xxx"
                          value={profileForm.phoneNumber} 
                          onChange={handleProfileChange}
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-surface-500 flex items-center gap-2">
                        <span className="w-1 h-3 bg-brand-500 rounded-full" />
                        Tài khoản & Hình ảnh
                      </h4>
                      <div className="space-y-4">
                        <Input 
                          id="set-email" 
                          label="Địa chỉ Email" 
                          icon={Lock}
                          defaultValue={user?.email || ''} 
                          disabled 
                          className="opacity-70 bg-surface-900/40"
                        />
                        <Input 
                          id="set-avatar" 
                          name="avatarUrl"
                          label="Link ảnh đại diện" 
                          icon={Link}
                          placeholder="https://..."
                          value={profileForm.avatarUrl} 
                          onChange={handleProfileChange}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-surface-700/60 flex justify-end">
                    <Button 
                      variant="primary" 
                      icon={Save} 
                      onClick={handleSaveProfile} 
                      loading={savingProfile}
                      className="px-8 shadow-lg shadow-brand-500/20"
                    >
                      Cập nhật hồ sơ
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          )}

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
                    <Input id="set-sitename" label="Tên nền tảng" defaultValue="DealWear" />
                    <Input id="set-url" label="Website URL" icon={Link} defaultValue="https://dealwear.vn" />
                    <div>
                      <label className="text-[11px] font-bold text-surface-400 mb-1.5 block uppercase tracking-wider">Giới thiệu ngắn</label>
                      <textarea rows={3} className="w-full rounded-xl border border-surface-700 bg-surface-800/60 text-sm p-3 focus:ring-2 focus:ring-brand-500/40 transition-all outline-none resize-none" defaultValue="DealWear - Nền tảng Affiliate Marketing chuyên nghiệp." />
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
                    <Input id="set-email-contact" label="Email hỗ trợ" icon={Mail} defaultValue="support@dealwear.vn" />
                    <Input id="set-phone-hotline" label="Liên hệ" icon={Phone} defaultValue="0969581049" />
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

          {activeTab === 'appearance' && (
            <div className="space-y-5 animate-slide-up">
              <Card className="p-6 border-surface-700/40 shadow-xl">
                <div className="flex items-center gap-2.5 mb-6">
                  <div className="p-1.5 bg-brand-500/10 rounded-lg">
                    <Palette className="w-4 h-4 text-brand-400" />
                  </div>
                  <h3 className="font-bold text-surface-100">Màu sắc chủ đạo</h3>
                </div>
                
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
                  {PRESET_COLORS.map((color) => (
                    <button
                      key={color.hex}
                      onClick={() => setBrandColor(color.hex)}
                      className={`
                        group relative flex flex-col items-center gap-2 p-3 rounded-xl transition-all duration-300
                        ${brandColor === color.hex ? 'bg-surface-700 ring-1 ring-white/10 shadow-lg' : 'hover:bg-surface-700/40'}
                      `}
                    >
                      <div 
                        className="w-10 h-10 rounded-xl shadow-inner flex items-center justify-center transition-transform group-hover:scale-110"
                        style={{ backgroundColor: color.hex }}
                      >
                        {brandColor === color.hex && <Check className="w-5 h-5 text-white drop-shadow-md" />}
                      </div>
                      <span className={`text-[9px] font-bold uppercase tracking-widest ${brandColor === color.hex ? 'text-brand-400' : 'text-surface-500'}`}>
                        {color.name}
                      </span>
                    </button>
                  ))}
                </div>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {['dark', 'light'].map((mode) => (
                  <button 
                    key={mode}
                    onClick={() => setThemeMode(mode)}
                    className={`
                      relative overflow-hidden p-5 rounded-2xl border-2 transition-all duration-300 text-left group
                      ${themeMode === mode ? 'border-brand-500 bg-surface-800 shadow-xl' : 'border-surface-700 bg-surface-800/40 hover:border-surface-600'}
                    `}
                  >
                    <div className={`h-24 rounded-xl mb-4 shadow-inner overflow-hidden flex flex-col ${mode === 'dark' ? 'bg-surface-900' : 'bg-slate-50'}`}>
                      <div className={`h-4 w-full ${mode === 'dark' ? 'bg-surface-800' : 'bg-slate-200'} flex items-center px-2 gap-1`}>
                        <div className="w-1 h-1 rounded-full bg-red-500/30" />
                        <div className="w-1 h-1 rounded-full bg-green-500/30" />
                      </div>
                      <div className="p-3 space-y-2 flex-1">
                        <div className={`h-2 w-2/3 rounded-full ${mode === 'dark' ? 'bg-brand-500/20' : 'bg-brand-500/10'}`} />
                        <div className={`h-1.5 w-1/2 rounded-full ${mode === 'dark' ? 'bg-surface-700' : 'bg-slate-300'}`} />
                        <div className="flex-1" />
                        <div className="h-4 w-12 bg-brand-500 rounded" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className={`font-bold text-sm ${themeMode === mode ? 'text-surface-100' : 'text-surface-400'}`}>
                          {mode === 'dark' ? 'Chế độ Tối' : 'Chế độ Sáng'}
                        </p>
                      </div>
                      {themeMode === mode && (
                        <div className="w-5 h-5 rounded-full bg-brand-500 flex items-center justify-center shadow-lg shadow-brand-500/30">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
              
              <div className="flex justify-end pt-2">
                <Button variant="primary" icon={Save} onClick={handleSave} className="px-8">Lưu giao diện</Button>
              </div>
            </div>
          )}

          {['commission', 'notifications', 'security'].includes(activeTab) && (
            <Card className="flex flex-col items-center justify-center py-20 animate-fade-in bg-surface-800/40 border-dashed border-2 border-surface-700/50">
              <div className="w-16 h-16 bg-surface-700/50 rounded-2xl flex items-center justify-center text-surface-500 mb-5 border border-surface-600/30 shadow-inner">
                {(() => {
                  const Icon = tabs.find(t => t.id === activeTab).icon;
                  return <Icon className="w-8 h-8" />;
                })()}
              </div>
              <h3 className="text-base font-bold text-surface-200">Tính năng đang xây dựng</h3>
              <p className="text-[11px] text-surface-500 mt-1 max-w-[200px] text-center">
                Chúng tôi đang hoàn thiện phần này. Vui lòng quay lại sau!
              </p>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}
