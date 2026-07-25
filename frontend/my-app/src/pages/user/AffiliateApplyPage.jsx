import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { toast } from 'react-hot-toast';
import { ShieldCheck, CheckCircle2, XCircle, Clock } from 'lucide-react';

const getMyApplicationApi = async () => {
  try {
    const response = await api.get('/affiliates/applications/me');
    return response.data?.data || null;
  } catch (err) {
    console.error('Failed to fetch application:', err);
    return null;
  }
};

const submitApplicationApi = async (socialLinks, description) => {
  try {
    const response = await api.post('/affiliates/applications', {
      socialLinks,
      description
    });
    return { success: true, data: response.data?.data };
  } catch (err) {
    const msg = err.response?.data?.message || err.response?.data?.error || 'Có lỗi xảy ra';
    return { success: false, error: msg };
  }
};

const AffiliateApplyPage = () => {
  const [socialLinks, setSocialLinks] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [application, setApplication] = useState(null);
  const [fetching, setFetching] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    getMyApplicationApi().then((data) => {
      if (!active) return;
      if (data) {
        setApplication(data);
      }
      setFetching(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!socialLinks.trim() || !description.trim()) {
      toast.error('Vui lòng điền đầy đủ thông tin');
      return;
    }
    setLoading(true);
    const res = await submitApplicationApi(socialLinks, description);
    if (res.success) {
      setApplication(res.data);
      toast.success('Đã gửi đơn đăng ký thành công!');
    } else {
      toast.error(res.error);
    }
    setLoading(false);
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const renderStatus = () => {
    if (!application) return null;
    
    switch (application.status) {
      case 'PENDING':
        return (
          <div className="bg-warning-500/10 border border-warning-500/20 rounded-xl p-6 text-center">
            <Clock className="w-12 h-12 text-warning-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Đơn đăng ký đang được duyệt</h3>
            <p className="text-surface-300">
              Cảm ơn bạn đã đăng ký! Ban quản trị đang xem xét hồ sơ của bạn. 
              Quá trình này có thể mất từ 1-2 ngày làm việc.
            </p>
          </div>
        );
      case 'APPROVED':
        return (
          <div className="bg-success-500/10 border border-success-500/20 rounded-xl p-6 text-center">
            <CheckCircle2 className="w-12 h-12 text-success-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Chúc mừng!</h3>
            <p className="text-surface-300 mb-6">
              Bạn đã trở thành đối tác Affiliate chính thức của DealWear.
            </p>
            <Button onClick={() => navigate('/affiliate')}>Tới trang Quản lý Affiliate</Button>
          </div>
        );
      case 'REJECTED':
        return (
          <div className="bg-danger-500/10 border border-danger-500/20 rounded-xl p-6 text-center">
            <XCircle className="w-12 h-12 text-danger-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Đơn đăng ký chưa được duyệt</h3>
            <p className="text-surface-300 mb-6">
              Rất tiếc, kênh của bạn hiện tại chưa phù hợp với tiêu chí của chúng tôi. 
              Bạn có thể cập nhật lại thông tin và gửi lại đơn.
            </p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-500/10 mb-6">
          <ShieldCheck className="w-8 h-8 text-brand-500" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-4">Trở thành Đối tác Affiliate</h1>
        <p className="text-surface-300 text-lg max-w-2xl mx-auto">
          Tham gia mạng lưới đối tác của DealWear, chia sẻ sản phẩm chất lượng và nhận mức hoa hồng hấp dẫn lên đến 20% cho mỗi đơn hàng thành công.
        </p>
      </div>

      {application && application.status !== 'REJECTED' ? (
        renderStatus()
      ) : (
        <div className="bg-surface-800/50 backdrop-blur-sm border border-surface-700/50 rounded-2xl p-6 sm:p-8">
          {application?.status === 'REJECTED' && renderStatus()}
          
          <form onSubmit={handleSubmit} className="space-y-6 mt-6">
            <div>
              <label className="block text-sm font-medium text-surface-200 mb-2">
                Link kênh mạng xã hội (Tiktok, Youtube, FB...) <span className="text-danger-500">*</span>
              </label>
              <Input
                placeholder="VD: https://tiktok.com/@yourchannel"
                value={socialLinks}
                onChange={(e) => setSocialLinks(e.target.value)}
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-surface-200 mb-2">
                Giới thiệu về bạn và cách bạn quảng bá sản phẩm <span className="text-danger-500">*</span>
              </label>
              <textarea
                className="w-full bg-surface-900 border border-surface-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-500 transition-colors"
                rows="4"
                placeholder="Ví dụ: Mình là Reviewer thời trang trên Tiktok với 100k follower. Mình dự định làm video review..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              ></textarea>
            </div>

            <div className="pt-4">
              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? 'Đang gửi...' : 'Gửi đơn đăng ký'}
              </Button>
              <p className="text-center text-sm text-surface-400 mt-4">
                Bằng việc gửi đơn, bạn đồng ý với <a href="#" className="text-brand-400 hover:underline">Chính sách Affiliate</a> của chúng tôi.
              </p>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default AffiliateApplyPage;
