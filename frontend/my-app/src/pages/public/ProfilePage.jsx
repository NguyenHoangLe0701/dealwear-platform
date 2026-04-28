import { useContext, useState } from 'react';
import { AuthContext } from '../../store/AuthContext';
import { 
  User, Mail, Phone, Camera, Loader2, Save, 
  ShieldCheck, CheckCircle2, Calendar, Activity, 
  Settings, CreditCard, Bell, Shield
} from 'lucide-react';

export default function ProfilePage() {
  const { user, updateProfile } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    phoneNumber: user?.phoneNumber || '',
    avatarUrl: user?.avatarUrl || '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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
      alert('Cập nhật thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-[72px]">
        <div className="text-center p-8 bg-white rounded-3xl shadow-sm border border-gray-100">
          <User className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-1">Vui lòng đăng nhập</h2>
          <p className="text-gray-500 text-sm">Bạn cần đăng nhập để xem thông tin cá nhân.</p>
        </div>
      </div>
    );
  }

  const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName || 'User')}&background=10b981&color=fff&size=200`;

  return (
    <div className="min-h-screen bg-[#f3f4f6] pt-[72px] pb-20">
      <div className="max-w-6xl mx-auto px-4 py-10 lg:py-16">
        
        {/* Header Title Section */}
        <div className="mb-10">
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Hồ sơ người dùng</h1>
          <p className="text-gray-500 font-medium mt-1">Quản lý thông tin cá nhân và thiết lập tài khoản của bạn.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Block 1: User Summary Card (Left) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-[2rem] p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-gray-100 flex flex-col items-center text-center">
              <div className="relative group mb-6">
                <img
                  src={formData.avatarUrl || defaultAvatar}
                  alt="Avatar"
                  className="w-32 h-32 lg:w-40 lg:h-40 rounded-full border-4 border-gray-50 shadow-sm object-cover bg-white"
                />
                <label className="absolute bottom-1 right-1 p-2.5 bg-brand-600 text-white rounded-full cursor-pointer hover:bg-brand-700 transition-all shadow-lg z-10 border-4 border-white">
                  <Camera className="w-5 h-5" />
                  <input type="file" className="hidden" accept="image/*" />
                </label>
              </div>
              
              <h2 className="text-2xl font-bold text-gray-900 mb-1">{user.fullName}</h2>
              <div className="flex items-center justify-center gap-1.5 text-xs text-brand-700 font-black bg-brand-50 px-4 py-1.5 rounded-full mb-8 border border-brand-100 uppercase tracking-widest">
                <ShieldCheck className="w-4 h-4" /> Đã xác thực
              </div>

              <div className="w-full space-y-4 pt-6 border-t border-gray-50">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400 font-bold uppercase tracking-tighter flex items-center gap-2">
                    <Activity className="w-4 h-4" /> Trạng thái
                  </span>
                  <span className="font-bold text-emerald-600">Hoạt động</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400 font-bold uppercase tracking-tighter flex items-center gap-2">
                    <Calendar className="w-4 h-4" /> Tham gia
                  </span>
                  <span className="font-bold text-gray-900">2026</span>
                </div>
              </div>
            </div>

            {/* Sub-block: Account Links */}
            <div className="bg-white rounded-[2rem] p-4 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-gray-100">
              <div className="space-y-1">
                {[
                  { icon: Settings, label: 'Cài đặt chung', active: true },
                  { icon: Shield, label: 'Bảo mật & Quyền riêng tư', active: false },
                  { icon: Bell, label: 'Thông báo', active: false },
                  { icon: CreditCard, label: 'Phương thức thanh toán', active: false },
                ].map((item, i) => (
                  <button key={i} className={`w-full flex items-center gap-3 p-4 rounded-2xl font-bold text-sm transition-all ${item.active ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}>
                    <item.icon className="w-5 h-5" />
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Block 2: Main Form Card (Right) */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-[2rem] p-8 lg:p-12 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-gray-100">
              <div className="flex items-center justify-between mb-10">
                <h3 className="text-xl font-black text-gray-900 uppercase tracking-widest flex items-center gap-3">
                  Thông tin cá nhân
                </h3>
                {success && (
                  <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm animate-in fade-in slide-in-from-right-4">
                    <CheckCircle2 className="w-5 h-5" /> Đã cập nhật
                  </div>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3 md:col-span-2">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Email tài khoản</label>
                    <div className="relative group">
                      <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300" />
                      <input
                        type="email"
                        value={user.email}
                        disabled
                        className="w-full pl-14 pr-6 py-5 bg-gray-50 border border-gray-100 rounded-2xl text-gray-400 font-bold cursor-not-allowed shadow-inner"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Họ tên đầy đủ</label>
                    <div className="relative group">
                      <User className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-focus-within:text-brand-500 transition-colors" />
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        className="w-full pl-14 pr-6 py-5 bg-white border border-gray-200 rounded-2xl focus:border-brand-500 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold text-gray-900"
                        placeholder="Nhập họ tên..."
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Số điện thoại</label>
                    <div className="relative group">
                      <Phone className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-focus-within:text-brand-500 transition-colors" />
                      <input
                        type="tel"
                        name="phoneNumber"
                        value={formData.phoneNumber}
                        onChange={handleChange}
                        className="w-full pl-14 pr-6 py-5 bg-white border border-gray-200 rounded-2xl focus:border-brand-500 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold text-gray-900"
                        placeholder="Nhập SĐT..."
                      />
                    </div>
                  </div>

                  <div className="space-y-3 md:col-span-2">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Đường dẫn ảnh đại diện</label>
                    <div className="relative group">
                      <Camera className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-focus-within:text-brand-500 transition-colors" />
                      <input
                        type="text"
                        name="avatarUrl"
                        value={formData.avatarUrl}
                        onChange={handleChange}
                        className="w-full pl-14 pr-6 py-5 bg-white border border-gray-200 rounded-2xl focus:border-brand-500 focus:ring-4 focus:ring-brand-500/5 outline-none transition-all font-bold text-gray-900"
                        placeholder="https://..."
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-8 flex justify-end">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-3 px-12 py-5 bg-gray-900 text-white font-black rounded-2xl hover:bg-brand-600 transition-all shadow-2xl shadow-gray-900/20 active:scale-95 disabled:opacity-50 uppercase tracking-widest text-sm"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                    Cập nhật hồ sơ
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
