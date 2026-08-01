import { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../store/AuthContext';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { 
  Rocket, ShieldCheck, CheckCircle2, AlertCircle, 
  ArrowRight, Globe, MessageSquare, Loader2, Link as LinkIcon
} from 'lucide-react';
import Button from '../../components/ui/Button';

export default function AffiliateApplyPage() {
  const { user, isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState('NONE'); // NONE, PENDING, APPROVED, REJECTED
  
  const [form, setForm] = useState({
    socialLinks: '',
    description: ''
  });

  useEffect(() => {
    let isMounted = true;
    const checkApplicationStatus = async () => {
      try {
        setLoading(true);
        const res = await api.get('/affiliates/applications/me');
        if (res.data?.data) {
          setApplicationStatus(res.data.data.status);
          if (res.data.data.status === 'APPROVED') {
            // If already approved, redirect to affiliate dashboard or home
            // Assuming /affiliate doesn't exist for users yet, redirect to home
            if (user?.role === 'ROLE_AFFILIATE') {
              toast.success('Bạn đã là đối tác Affiliate!');
              navigate('/');
            }
          }
        } else {
          if (isMounted) setApplicationStatus('NONE');
        }
        if (isMounted) setLoading(false);
      } catch (error) {
        if (error.response?.status !== 404) {
          console.error('Lỗi khi kiểm tra trạng thái đăng ký:', error);
        }
        if (isMounted) setApplicationStatus('NONE');
        if (isMounted) setLoading(false);
      }
    };

    let timerId = null;
    if (isAuthenticated) {
      checkApplicationStatus();
    } else {
      timerId = setTimeout(() => {
        if (isMounted) setLoading(false);
      }, 0);
    }

    return () => {
      isMounted = false;
      if (timerId) clearTimeout(timerId);
    };
  }, [isAuthenticated, user?.role, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.socialLinks.trim()) {
      toast.error('Vui lòng cung cấp link mạng xã hội của bạn');
      return;
    }
    if (!form.description.trim()) {
      toast.error('Vui lòng nhập giới thiệu ngắn về bạn');
      return;
    }

    try {
      setSubmitLoading(true);
      await api.post('/affiliates/applications', form);
      toast.success('Đã gửi đơn đăng ký thành công!');
      setApplicationStatus('PENDING');
      setSubmitLoading(false);
    } catch (error) {
      const msg = error.response?.data?.message || 'Có lỗi xảy ra khi gửi đơn đăng ký';
      toast.error(msg);
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-surface-900 flex items-center justify-center pt-[72px]">
        <Loader2 className="w-10 h-10 animate-spin text-brand-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-surface-900 pt-[72px] pb-20 selection:bg-brand-500/30">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-white dark:bg-surface-900 border-b border-gray-100 dark:border-surface-800">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-50/80 via-white to-transparent dark:from-brand-900/10 dark:via-surface-900 dark:to-surface-900" />
          <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/3 w-96 h-96 bg-brand-400/10 dark:bg-brand-500/10 rounded-full blur-3xl opacity-60" />
        </div>
        
        <div className="relative max-w-5xl mx-auto px-4 py-16 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-50 dark:bg-brand-500/10 border border-brand-100 dark:border-brand-500/20 text-brand-600 dark:text-brand-400 text-sm font-bold uppercase tracking-widest mb-6">
            <Rocket className="w-4 h-4" /> Chương trình đối tác
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-gray-900 dark:text-white tracking-tight mb-6 leading-[1.1]">
            Trở Thành <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-indigo-500 dark:from-brand-400 dark:to-indigo-400">DealWear Affiliate</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 dark:text-surface-400 max-w-2xl mx-auto font-medium">
            Chia sẻ các sản phẩm chất lượng cao, nhận mức hoa hồng hấp dẫn. Bắt đầu hành trình tạo thu nhập thụ động ngay hôm nay cùng DealWear.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 -mt-8 relative z-10">
        {!isAuthenticated ? (
          <div className="bg-white dark:bg-surface-800 rounded-3xl p-10 text-center shadow-xl shadow-gray-900/5 border border-gray-100 dark:border-surface-700 backdrop-blur-xl">
            <ShieldCheck className="w-16 h-16 text-brand-500 mx-auto mb-5 opacity-80" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Tham gia ngay!</h2>
            <p className="text-gray-500 dark:text-surface-400 mb-8 max-w-md mx-auto">
              Vui lòng đăng nhập để có thể gửi đơn đăng ký tham gia mạng lưới Affiliate của chúng tôi.
            </p>
            <Link to="/login?redirect=/affiliate-apply">
              <Button size="lg" className="px-10 rounded-2xl shadow-brand-500/25 shadow-lg">
                Đăng nhập để tiếp tục <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
            
            {/* Form Section */}
            <div className="md:col-span-3">
              <div className="bg-white dark:bg-surface-800 rounded-3xl p-8 sm:p-10 shadow-xl shadow-gray-900/5 border border-gray-100 dark:border-surface-700">
                {applicationStatus === 'PENDING' ? (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 bg-amber-50 dark:bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-6">
                      <AlertCircle className="w-10 h-10" />
                    </div>
                    <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-3">Đơn đang được xét duyệt</h3>
                    <p className="text-gray-500 dark:text-surface-400 max-w-sm mx-auto font-medium">
                      Chúng tôi đã nhận được đơn đăng ký của bạn. Vui lòng chờ phản hồi trong vòng 24-48 giờ làm việc.
                    </p>
                    <Link to="/" className="inline-block mt-8">
                      <Button variant="outline" className="rounded-xl">Về trang chủ</Button>
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className="mb-8">
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Gửi đơn đăng ký</h2>
                      <p className="text-gray-500 dark:text-surface-400 text-sm mt-1">Điền thông tin bên dưới để nhóm quản trị xét duyệt.</p>
                    </div>

                    {applicationStatus === 'REJECTED' && (
                      <div className="mb-6 px-4 py-3 rounded-2xl bg-rose-50 border border-rose-100 dark:bg-rose-500/10 dark:border-rose-500/20 text-sm text-rose-600 dark:text-rose-400 font-medium flex gap-3 items-start">
                        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                        <div>Đơn đăng ký trước đó của bạn đã không được duyệt. Bạn có thể cập nhật thông tin và nộp lại.</div>
                      </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="space-y-2">
                        <label htmlFor="socialLinks" className="text-sm font-bold text-gray-700 dark:text-surface-300">Link mạng xã hội <span className="text-rose-500">*</span></label>
                        <div className="relative group">
                          <LinkIcon className="absolute left-4 top-4 w-5 h-5 text-gray-400 group-focus-within:text-brand-500 transition-colors" />
                          <textarea
                            id="socialLinks"
                            value={form.socialLinks}
                            onChange={(e) => setForm(p => ({...p, socialLinks: e.target.value}))}
                            placeholder="Nhập link Tiktok, Youtube, Facebook hoặc Website của bạn..."
                            className="w-full pl-12 pr-4 py-3 min-h-[100px] bg-gray-50 dark:bg-surface-900 border border-gray-200 dark:border-surface-600 rounded-2xl focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 outline-none transition text-gray-900 dark:text-white resize-y text-sm font-medium"
                            required
                          />
                        </div>
                        <p className="text-xs text-gray-500 dark:text-surface-400 font-medium">Bạn có thể dán nhiều link, mỗi link một dòng.</p>
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="description" className="text-sm font-bold text-gray-700 dark:text-surface-300">Giới thiệu ngắn <span className="text-rose-500">*</span></label>
                        <div className="relative group">
                          <MessageSquare className="absolute left-4 top-4 w-5 h-5 text-gray-400 group-focus-within:text-brand-500 transition-colors" />
                          <textarea
                            id="description"
                            value={form.description}
                            onChange={(e) => setForm(p => ({...p, description: e.target.value}))}
                            placeholder="Bạn có bao nhiêu follower? Bạn định quảng bá sản phẩm DealWear như thế nào?"
                            className="w-full pl-12 pr-4 py-3 min-h-[120px] bg-gray-50 dark:bg-surface-900 border border-gray-200 dark:border-surface-600 rounded-2xl focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 outline-none transition text-gray-900 dark:text-white resize-y text-sm font-medium"
                            required
                          />
                        </div>
                      </div>

                      <div className="pt-2">
                        <Button 
                          type="submit" 
                          loading={submitLoading} 
                          className="w-full rounded-2xl py-4 shadow-brand-500/25 shadow-lg"
                        >
                          Gửi Yêu Cầu Xét Duyệt
                        </Button>
                        <p className="text-center text-xs text-gray-400 dark:text-surface-500 mt-4 font-medium">
                          Bằng việc nhấp "Gửi Yêu Cầu", bạn đồng ý với Điều khoản Affiliate của chúng tôi.
                        </p>
                      </div>
                    </form>
                  </>
                )}
              </div>
            </div>

            {/* Side Info Section */}
            <div className="md:col-span-2 space-y-6">
              <div className="bg-gradient-to-br from-brand-600 to-indigo-600 rounded-3xl p-8 text-white shadow-xl shadow-brand-500/20">
                <h3 className="text-xl font-bold mb-6">Tại sao nên tham gia?</h3>
                <ul className="space-y-5">
                  <li className="flex gap-4 items-start">
                    <div className="bg-white/20 p-2 rounded-xl shrink-0 mt-0.5">
                      <CheckCircle2 className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white mb-0.5">Hoa hồng hấp dẫn</h4>
                      <p className="text-brand-100 text-sm">Lên đến 15% cho mỗi đơn hàng thành công qua link của bạn.</p>
                    </div>
                  </li>
                  <li className="flex gap-4 items-start">
                    <div className="bg-white/20 p-2 rounded-xl shrink-0 mt-0.5">
                      <Globe className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white mb-0.5">Mạng lưới rộng lớn</h4>
                      <p className="text-brand-100 text-sm">Hàng ngàn deal hot từ Shopee, Lazada cập nhật liên tục.</p>
                    </div>
                  </li>
                  <li className="flex gap-4 items-start">
                    <div className="bg-white/20 p-2 rounded-xl shrink-0 mt-0.5">
                      <Rocket className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white mb-0.5">Công cụ hỗ trợ</h4>
                      <p className="text-brand-100 text-sm">Dashboard thống kê chi tiết, dễ dàng tạo link và banner chuyên nghiệp.</p>
                    </div>
                  </li>
                </ul>
              </div>

              <div className="bg-white dark:bg-surface-800 rounded-3xl p-8 shadow-sm border border-gray-100 dark:border-surface-700">
                <h3 className="font-bold text-gray-900 dark:text-white mb-3">Quy trình xét duyệt</h3>
                <ol className="relative border-l border-gray-200 dark:border-surface-700 ml-3 space-y-6">
                  <li className="pl-6 relative">
                    <div className="absolute w-3 h-3 bg-brand-500 rounded-full -left-[6.5px] top-1.5 ring-4 ring-white dark:ring-surface-800" />
                    <h4 className="text-sm font-bold text-gray-900 dark:text-white">1. Nộp đơn</h4>
                    <p className="text-xs text-gray-500 dark:text-surface-400 mt-1">Cung cấp thông tin kênh của bạn.</p>
                  </li>
                  <li className="pl-6 relative">
                    <div className="absolute w-3 h-3 bg-gray-300 dark:bg-surface-600 rounded-full -left-[6.5px] top-1.5 ring-4 ring-white dark:ring-surface-800" />
                    <h4 className="text-sm font-bold text-gray-900 dark:text-white">2. Chờ xét duyệt</h4>
                    <p className="text-xs text-gray-500 dark:text-surface-400 mt-1">Quá trình này mất khoảng 1-2 ngày.</p>
                  </li>
                  <li className="pl-6 relative">
                    <div className="absolute w-3 h-3 bg-gray-300 dark:bg-surface-600 rounded-full -left-[6.5px] top-1.5 ring-4 ring-white dark:ring-surface-800" />
                    <h4 className="text-sm font-bold text-gray-900 dark:text-white">3. Bắt đầu kiếm tiền</h4>
                    <p className="text-xs text-gray-500 dark:text-surface-400 mt-1">Trở thành đối tác chính thức.</p>
                  </li>
                </ol>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
