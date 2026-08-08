import { useContext, useState, useEffect } from 'react';
import api from '../../services/api';
import { AuthContext } from '../../store/AuthContext';
import { 
  User, Mail, Phone, Camera, Loader2, Save, 
  ShieldCheck, CheckCircle2, Calendar, Activity, 
  Settings, CreditCard, Bell, Shield, Palette,
  ChevronRight, MessageCircle, RefreshCcw, X, ZoomIn, Download
} from 'lucide-react';
import { formatDate } from '../../utils/formatters';
import Button from '../../components/ui/Button';
import SecuritySettings from '../admin/settings/SecuritySettings';
import AppearanceSettings from './AppearanceSettings';
import { toast } from 'react-hot-toast';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

const ToggleItem = ({ label, desc }) => {
  const [isEnabled, setIsEnabled] = useState(false);
  return (
    <button type="button" 
      onClick={() => setIsEnabled(!isEnabled)}
      className="w-full flex items-center justify-between p-5 bg-white dark:bg-surface-800 border border-gray-100 dark:border-surface-700 rounded-2xl hover:border-brand-200 transition cursor-pointer group text-left"
    >
      <div>
        <p className="text-sm font-bold text-gray-900 dark:text-white">{label}</p>
        <p className="text-xs text-gray-500 dark:text-surface-400 font-medium mt-0.5">{desc}</p>
      </div>
      <div className={`w-11 h-6 rounded-full p-1 transition duration-300 ${isEnabled ? 'bg-brand-600' : 'bg-gray-200'}`}>
        <div className={`w-4 h-4 bg-white dark:bg-surface-800 rounded-full shadow-sm transition duration-300 transform ${isEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
      </div>
    </button>
  );
};

ToggleItem.propTypes = {
  label: PropTypes.string.isRequired,
  desc: PropTypes.string.isRequired,
};

const TABS = [
  { id: 'settings', icon: Settings, label: 'Cài đặt chung', header: 'Thông tin cá nhân' },
  { id: 'appearance', icon: Palette, label: 'Giao diện hiển thị', header: 'Cài đặt giao diện' },
  { id: 'security', icon: Shield, label: 'Bảo mật & Quyền riêng tư', header: 'Bảo mật & Quyền riêng tư' },
  { id: 'notifications', icon: Bell, label: 'Thông báo', header: 'Tùy chọn thông báo' },
  { id: 'payments', icon: CreditCard, label: 'Thông tin liên hệ giao dịch', header: 'Thông tin giao dịch' },
];

export default function ProfilePage() {
  const { user, updateProfile } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(() => {
    const hash = globalThis.location.hash.replace('#', '');
    return ['settings', 'appearance', 'security', 'notifications', 'payments'].includes(hash) ? hash : 'settings';
  });
  
  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    phoneNumber: user?.phoneNumber || '',
    avatarUrl: user?.avatarUrl || '',
  });

  useEffect(() => {
    globalThis.location.hash = activeTab;
  }, [activeTab]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsPreviewOpen(false);
    };
    if (isPreviewOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPreviewOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setSuccess(false);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Vui lòng chọn ảnh nhỏ hơn 5MB');
      return;
    }

    try {
      const formDataObj = new FormData();
      formDataObj.append('file', file);
      
      const response = await api.post('/users/upload-avatar', formDataObj, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const relativeUrl = response.data.data;
      setFormData(prev => ({ ...prev, avatarUrl: relativeUrl }));
      setSuccess(false);
    } catch (error) {
      console.error('Failed to upload image', error);
      toast.error('Tải ảnh lên thất bại. Vui lòng thử lại.');
    }
  };

  const handleResetAvatar = () => {
    setFormData(prev => ({ ...prev, avatarUrl: '' }));
    setSuccess(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    try {
      await updateProfile(formData);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Failed to update profile', error);
      toast.error('Cập nhật thất bại. Vui lòng thử lại.');
    }
      setLoading(false);
  };

  if (!user) {
    return (
      <div className="min-h-dvh bg-gray-50 dark:bg-surface-900 flex items-center justify-center pt-[72px]">
        <div className="text-center p-8 bg-white dark:bg-surface-800 rounded-3xl shadow-sm border border-gray-100 dark:border-surface-700">
          <User className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Vui lòng đăng nhập</h2>
          <p className="text-gray-500 dark:text-surface-400 text-sm">Bạn cần đăng nhập để xem thông tin cá nhân.</p>
        </div>
      </div>
    );
  }

  const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName || 'User')}&background=ffffff&color=0f172a&bold=true&size=200`;
  const getFullSrc = (url) => {
    if (!url) return defaultAvatar;
    const cleanUrl = url.trim();
    // Bỏ việc nối baseUrl (localhost:8080) vào đường dẫn ảnh.
    // Dùng đường dẫn tương đối (/api/v1/...) sẽ giúp Vite Proxy tự động chuyển hướng request.
    // Nhờ vậy, khi truy cập từ máy tính khác trong cùng mạng LAN, ảnh vẫn load được thông qua proxy của Frontend.
    return cleanUrl;
  };

  return (
    <div className="min-h-dvh bg-[#f3f4f6] dark:bg-surface-900 pt-0 pb-20">
      <div className="max-w-6xl mx-auto px-4 py-10 lg:py-16">
        
        {/* Header Title Section */}
        <div className="mb-10">
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Hồ sơ người dùng</h1>
          <p className="text-gray-500 dark:text-surface-400 font-medium mt-1">Quản lý thông tin cá nhân và thiết lập tài khoản của bạn.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Block 1: User Summary Card (Left) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white dark:bg-surface-800 rounded-[2rem] p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-gray-100 dark:border-surface-700 flex flex-col items-center text-center">
              <div className="relative group mb-4">
                <button
                  type="button"
                  onClick={() => setIsPreviewOpen(true)}
                  className="relative cursor-pointer group/avatar overflow-hidden rounded-full border-4 border-gray-100 dark:border-surface-700 shadow-md bg-white dark:bg-surface-800 block focus:outline-none focus:ring-4 focus:ring-brand-500/20"
                  title="Nhấp để xem ảnh đại diện"
                  aria-label="Xem ảnh đại diện"
                >
                  <img loading="lazy"
                    src={getFullSrc(formData.avatarUrl)}
                    alt="Avatar"
                    className="w-32 h-32 lg:w-36 lg:h-36 object-cover group-hover/avatar:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/35 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex flex-col items-center justify-center text-white gap-1">
                    <ZoomIn className="w-6 h-6" />
                    <span className="text-[10px] font-extrabold tracking-wider uppercase">Xem ảnh</span>
                  </div>
                </button>
                <label className="absolute bottom-1 right-1 p-2.5 bg-white text-gray-700 dark:bg-surface-700 dark:text-surface-200 rounded-full cursor-pointer hover:bg-gray-100 hover:text-gray-900 hover:scale-110 transition-all shadow-md z-10 border border-gray-200 dark:border-surface-600" aria-label="Thay ảnh đại diện" title="Thay ảnh đại diện">
                  <Camera className="w-4.5 h-4.5" />
                  <input type="file" className="hidden" accept="image/*" aria-hidden="true" tabIndex={-1} onChange={handleImageUpload} />
                </label>
              </div>

              {formData.avatarUrl && (
                <div className="mb-4">
                  <button type="button"
                    onClick={handleResetAvatar}
                    className="flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white dark:text-surface-400 bg-gray-100 dark:bg-surface-700 rounded-full transition-colors"
                  >
                    <RefreshCcw className="w-3 h-3" /> Khôi phục mặc định
                  </button>
                </div>
              )}

              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 tracking-tight">{user.fullName || 'Người dùng'}</h2>
              <div className="flex items-center justify-center gap-1.5 text-xs text-brand-700 font-black bg-brand-50 dark:bg-brand-500/10 px-4 py-1.5 rounded-full mb-8 border border-brand-100 dark:border-brand-500/20 uppercase tracking-widest">
                <ShieldCheck className="w-4 h-4" /> Đã xác thực
              </div>

              <div className="w-full space-y-4 pt-6 border-t border-gray-50 dark:border-surface-700">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400 dark:text-surface-500 font-bold uppercase tracking-tighter flex items-center gap-2">
                    <Activity className="w-4 h-4" /> Trạng thái
                  </span>
                  <span className="font-bold text-emerald-600">Hoạt động</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400 dark:text-surface-500 font-bold uppercase tracking-tighter flex items-center gap-2">
                    <Calendar className="w-4 h-4" /> Tham gia
                  </span>
                  <span className="font-bold text-gray-900 dark:text-white">{formatDate(user.createdAt)}</span>
                </div>
              </div>
            </div>

            {/* Sub-block: Account Links */}
            <div className="bg-white dark:bg-surface-800 rounded-[2rem] p-4 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-gray-100 dark:border-surface-700">
              <div className="space-y-1">
                {TABS.map((item) => (
                  <button type="button" 
                    key={item.id} 
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between p-4 rounded-2xl font-bold text-sm transition ${
                      activeTab === item.id 
                        ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20' 
                        : 'text-gray-500 dark:text-surface-400 hover:bg-gray-50 dark:hover:bg-surface-800 dark:bg-surface-900 hover:text-gray-900 dark:hover:text-white dark:text-surface-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className="w-5 h-5" />
                      {item.label}
                    </div>
                    {activeTab !== item.id && <ChevronRight className="w-4 h-4 opacity-30" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Block 2: Main Form Card (Right) */}
          <div className="lg:col-span-8">
            <div className="bg-white dark:bg-surface-800 rounded-[2rem] p-8 lg:p-12 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-gray-100 dark:border-surface-700">
              <div className="flex items-center justify-between mb-10">
                <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-widest flex items-center gap-3">
                  {TABS.find(t => t.id === activeTab)?.header || 'Cài đặt'}
                </h3>
                {success && (
                  <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm animate-in fade-in slide-in-from-right-4">
                    <CheckCircle2 className="w-5 h-5" /> Đã cập nhật
                  </div>
                )}
              </div>

              {activeTab === 'settings' && (
                <form onSubmit={handleSubmit} className="space-y-8 animate-fade-in">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3 md:col-span-2">
                      <label htmlFor="emailInput" className="text-xs font-black text-gray-400 dark:text-surface-500 uppercase tracking-widest ml-1">Email tài khoản</label>
                      <div className="relative group">
                        <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300" />
                        <input
                          id="emailInput"
                          type="email"
                          value={user.email}
                          readOnly
                          disabled
                          className="w-full pl-14 pr-6 py-5 bg-gray-50 dark:bg-surface-900 border border-gray-100 dark:border-surface-700 rounded-2xl text-gray-400 dark:text-surface-500 font-bold cursor-not-allowed shadow-inner"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label htmlFor="fullNameInput" className="text-xs font-black text-gray-400 dark:text-surface-500 uppercase tracking-widest ml-1">Họ tên đầy đủ</label>
                      <div className="relative group">
                        <User className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-focus-within:text-brand-500 transition-colors" />
                        <input
                          id="fullNameInput"
                          type="text"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleChange}
                          className="w-full pl-14 pr-6 py-5 bg-white dark:bg-surface-800 border border-gray-200 dark:border-surface-600 rounded-2xl focus:border-brand-500 focus:ring-4 focus:ring-brand-500/5 outline-none transition font-bold text-gray-900 dark:text-white"
                          placeholder="Nhập họ tên..."
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label htmlFor="phoneNumberInput" className="text-xs font-black text-gray-400 dark:text-surface-500 uppercase tracking-widest ml-1">Số điện thoại</label>
                      <div className="relative group">
                        <Phone className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-focus-within:text-brand-500 transition-colors" />
                        <input
                          id="phoneNumberInput"
                          type="tel"
                          name="phoneNumber"
                          value={formData.phoneNumber}
                          onChange={handleChange}
                          className="w-full pl-14 pr-6 py-5 bg-white dark:bg-surface-800 border border-gray-200 dark:border-surface-600 rounded-2xl focus:border-brand-500 focus:ring-4 focus:ring-brand-500/5 outline-none transition font-bold text-gray-900 dark:text-white"
                          placeholder="Nhập SĐT..."
                        />
                      </div>
                    </div>

                    <div className="space-y-3 md:col-span-2">
                      <label htmlFor="avatarUrlInput" className="text-xs font-black text-gray-400 dark:text-surface-500 uppercase tracking-widest ml-1">Đường dẫn ảnh đại diện</label>
                      <div className="relative group">
                        <Camera className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-focus-within:text-brand-500 transition-colors" />
                        <input
                          id="avatarUrlInput"
                          type="text"
                          name="avatarUrl"
                          value={formData.avatarUrl}
                          onChange={handleChange}
                          className="w-full pl-14 pr-6 py-5 bg-white dark:bg-surface-800 border border-gray-200 dark:border-surface-600 rounded-2xl focus:border-brand-500 focus:ring-4 focus:ring-brand-500/5 outline-none transition font-bold text-gray-900 dark:text-white"
                          placeholder="https://..."
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 flex justify-end">
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex items-center gap-3 px-12 py-5 bg-gray-900 text-white font-black rounded-2xl hover:bg-brand-600 transition shadow-2xl shadow-gray-900/20 active:scale-95 disabled:opacity-50 uppercase tracking-widest text-sm"
                    >
                      {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                      Cập nhật hồ sơ
                    </button>
                  </div>
                </form>
              )}

              {activeTab === 'appearance' && (
                <div className="animate-fade-in">
                  <AppearanceSettings />
                </div>
              )}

              {activeTab === 'security' && (
                <div className="animate-fade-in">
                  <SecuritySettings />
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="space-y-6 animate-fade-in">
                   <div className="space-y-4">
                    {[
                      { id: 'deals', label: 'Thông báo Deal mới', desc: 'Nhận tin nhắn khi có sản phẩm hot vừa được đăng.' },
                      { id: 'system', label: 'Cập nhật hệ thống', desc: 'Thông báo về các tính năng mới và bảo trì.' },
                      { id: 'shop', label: 'Tin nhắn từ Shop', desc: 'Thông báo khi có shop liên hệ trao đổi hàng Secondhand.' },
                    ].map((opt) => (
                      <ToggleItem key={opt.id} label={opt.label} desc={opt.desc} />
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'payments' && (
                <div className="space-y-10 animate-fade-in max-w-3xl">
                  {/* Header info */}
                  <div className="space-y-1">
                    <h4 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                      <MessageCircle className="w-5 h-5 text-brand-600" />
                      Thông tin liên hệ giao dịch
                    </h4>
                    <p className="text-sm text-gray-500 dark:text-surface-400">Thông tin này sẽ được hiển thị cho đối tác khi bạn thực hiện mua bán đồ Secondhand.</p>
                  </div>

                  {/* Contact Card - Professional Style */}
                  <div className="bg-white dark:bg-surface-800 border border-gray-200 dark:border-surface-600/60 rounded-2xl overflow-hidden shadow-sm hover:border-brand-300 transition">
                    <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="space-y-4">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 bg-brand-50 dark:bg-brand-500/10 text-brand-700 text-[10px] font-bold rounded border border-brand-100 dark:border-brand-500/20/50 uppercase tracking-wider">Zalo Account</span>
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          <span className="text-[11px] font-medium text-emerald-600">Đang hoạt động</span>
                        </div>
                        
                        <div className="space-y-2">
                          {(user.phoneNumber || formData.phoneNumber) ? (
                            <p className="text-3xl font-mono font-bold tracking-tight text-gray-900 dark:text-white">
                              {user.phoneNumber || formData.phoneNumber}
                            </p>
                          ) : (
                            <div className="flex items-center gap-3">
                              <p className="text-base font-bold text-amber-600 dark:text-amber-400 italic">
                                Chưa cập nhật số điện thoại
                              </p>
                              <Button 
                                size="sm" 
                                variant="primary" 
                                onClick={() => setActiveTab('settings')}
                                className="!px-3 !py-1 !text-xs font-bold"
                              >
                                Cập nhật ngay
                              </Button>
                            </div>
                          )}
                          <p className="text-xs text-gray-400 dark:text-surface-500 font-medium">Sử dụng số này để Shop liên hệ trao đổi chi tiết sản phẩm.</p>
                        </div>
                      </div>

                      <div className="flex flex-row md:flex-col gap-2 shrink-0">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="font-bold border-gray-200 dark:border-surface-600 hover:border-brand-500 hover:text-brand-600"
                          onClick={() => {
                            const phoneToCopy = user.phoneNumber || formData.phoneNumber;
                            if (!phoneToCopy || phoneToCopy.trim() === '') {
                              toast.error('Chưa có số điện thoại. Vui lòng bổ sung SĐT ở Cài đặt chung!');
                              setActiveTab('settings');
                              return;
                            }
                            navigator.clipboard.writeText(phoneToCopy);
                            toast.success(`Đã sao chép số: ${phoneToCopy}`);
                          }}
                        >
                          Sao chép số
                        </Button>
                      </div>
                    </div>
                    
                    {/* Inner footer of the card */}
                    <div className="px-6 py-4 bg-gray-50 dark:bg-surface-900/50 border-t border-gray-100 dark:border-surface-700 flex items-center justify-between flex-wrap gap-2">
                      <p className="text-[11px] text-gray-400 dark:text-surface-500 font-medium italic">Thông tin được bảo mật bởi chính sách DealWear.</p>
                      <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-200 dark:border-emerald-500/20 text-[11px] font-bold">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                        Bảo mật SSL 256-bit
                      </div>
                    </div>
                  </div>

                  {/* Professional Alert Section */}
                  <div className="space-y-4">
                    <p className="text-xs font-black text-gray-400 dark:text-surface-500 uppercase tracking-widest ml-1">Quy trình giao dịch an toàn</p>
                    
                    <div className="grid grid-cols-1 gap-3">
                      {[
                        { 
                          title: 'Kiểm tra hàng qua Video Call', 
                          desc: 'Đồ Secondhand có tính đặc thù cao, hãy yêu cầu Shop quay video trực tiếp tình trạng sản phẩm qua Zalo.',
                          icon: Shield,
                          color: 'brand'
                        },
                        { 
                          title: 'Thỏa thuận phí vận chuyển', 
                          desc: 'Để tránh rủi ro "bom hàng", bạn nên thỏa thuận đặt cọc phí ship trước khi Shop gửi hàng.',
                          icon: Activity,
                          color: 'amber'
                        }
                      ].map((item) => (
                        <div key={item.title} className="flex gap-4 p-5 rounded-2xl bg-white dark:bg-surface-800 border border-gray-100 dark:border-surface-700 hover:shadow-md hover:shadow-gray-200/20 transition group">
                          <div className={`w-10 h-10 rounded-xl bg-${item.color}-50 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
                            <item.icon className={`w-5 h-5 text-${item.color}-600`} />
                          </div>
                          <div className="space-y-1">
                            <h5 className="text-sm font-bold text-gray-900 dark:text-white">{item.title}</h5>
                            <p className="text-xs text-gray-500 dark:text-surface-400 leading-relaxed">{item.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Help link */}
                  <div className="pt-4 border-t border-gray-100 dark:border-surface-700">
                    <p className="text-sm text-gray-500 dark:text-surface-400 font-medium">
                      Bạn gặp khó khăn khi giao dịch? <Link to="/faq" className="text-brand-600 hover:underline font-bold">Liên hệ trung tâm trợ giúp</Link>
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Avatar Ultra-Premium Lightbox Preview Modal */}
      {isPreviewOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-2xl flex flex-col justify-between p-4 sm:p-8 animate-fade-in select-none"
          onClick={() => setIsPreviewOpen(false)}
        >
          {/* Top Bar Header */}
          <div 
            className="w-full max-w-4xl mx-auto flex items-center justify-between z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full border-2 border-white/20 overflow-hidden shadow-md shrink-0">
                <img src={getFullSrc(formData.avatarUrl)} alt="Mini Avatar" className="w-full h-full object-cover" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-white tracking-tight">{user.fullName || 'Người dùng'}</h3>
                  <span className="flex items-center gap-1 text-[10px] font-extrabold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20 uppercase tracking-wider">
                    <ShieldCheck className="w-3 h-3" /> Đã xác thực
                  </span>
                </div>
                <p className="text-xs text-gray-400 font-medium">Ảnh đại diện cá nhân</p>
              </div>
            </div>

            <button 
              type="button" 
              onClick={() => setIsPreviewOpen(false)}
              className="p-3 text-gray-300 hover:text-white bg-white/10 hover:bg-white/20 border border-white/10 rounded-full transition-all duration-200 cursor-pointer shadow-lg active:scale-95"
              aria-label="Đóng"
              title="Đóng (ESC)"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Centerpiece Image Preview */}
          <div 
            className="relative flex-1 flex items-center justify-center py-6 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Ambient Background Glow */}
            <div className="absolute w-72 h-72 lg:w-96 lg:h-96 rounded-full bg-brand-500/20 blur-3xl pointer-events-none animate-pulse"></div>

            <div className="relative group max-w-md max-h-[65vh] p-2">
              <img 
                src={getFullSrc(formData.avatarUrl)} 
                alt="Avatar Full Preview" 
                className="max-h-[60vh] max-w-full lg:max-w-md w-auto h-auto object-cover rounded-full border-4 border-white/20 shadow-[0_25px_60px_rgba(0,0,0,0.8)] bg-surface-900 transition-transform duration-300 hover:scale-[1.02]"
              />
            </div>
          </div>

          {/* Bottom Floating Glass Action Toolbar */}
          <div 
            className="w-full max-w-md mx-auto bg-white/10 dark:bg-surface-800/60 backdrop-blur-xl border border-white/15 dark:border-surface-700/60 rounded-2xl p-3 shadow-2xl flex items-center justify-center gap-3 z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <a 
              href={getFullSrc(formData.avatarUrl)} 
              target="_blank" 
              rel="noreferrer"
              download="avatar.png"
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl border border-white/10 transition active:scale-95 cursor-pointer"
            >
              <Download className="w-4 h-4 text-emerald-400" /> Tải ảnh về
            </a>

            <label className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold rounded-xl border border-brand-500/30 transition shadow-lg shadow-brand-500/25 active:scale-95 cursor-pointer">
              <Camera className="w-4 h-4" /> Thay ảnh mới
              <input type="file" className="hidden" accept="image/*" aria-hidden="true" tabIndex={-1} onChange={(e) => {
                handleImageUpload(e);
                setIsPreviewOpen(false);
              }} />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
