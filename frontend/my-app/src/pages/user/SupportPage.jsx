import { useState, useEffect } from 'react';
import { 
  LifeBuoy, Search, Bot, Ticket, CheckCircle2, Clock, MessageSquare, ChevronDown, 
  Sparkles, ShieldCheck, Zap, ArrowRight, MessageSquarePlus, RefreshCw, Layers,
  AlertCircle, Mail, User, Shield
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import AiSupportWidget from '../../components/common/AiSupportWidget';

const submitTicketApi = async ({ subject, category, priority, message }) => {
  try {
    const res = await api.post('/products/support/tickets', {
      customerName: 'Khách hàng DealWear',
      customerEmail: 'customer@dealwear.vn',
      topic: `[${category}] ${subject}`,
      priority,
      message
    });
    return res.data || res;
  } catch (error) {
    console.warn('Real support ticket API failed or offline, saving to localStorage fallback:', error);
    const newComplaint = {
      id: Date.now(),
      ticketCode: `DW-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      name: 'Khách hàng DealWear',
      email: 'customer@dealwear.vn',
      topic: `[${category}] ${subject}`,
      message,
      priority,
      status: 'NEW',
      date: new Date().toISOString(),
      read: false,
      replies: []
    };
    const complaints = JSON.parse(localStorage.getItem('dealwear_complaints:v1') || '[]');
    localStorage.setItem('dealwear_complaints:v1', JSON.stringify([newComplaint, ...complaints]));
    globalThis.dispatchEvent(new Event('complaint_added'));
    return true;
  }
};

const apiFetchTickets = async () => {
  try {
    const res = await api.get('/products/support/tickets');
    const data = res.data || res;
    return Array.isArray(data) ? data : (data?.content || data?.tickets || []);
  } catch (error) {
    console.warn('Real support tickets get failed or offline, reading from localStorage:', error);
    const local = JSON.parse(localStorage.getItem('dealwear_complaints:v1') || '[]');
    return local.map(c => ({
      id: c.id,
      ticketCode: c.ticketCode || `DW-2026-${String(c.id).slice(-4)}`,
      subject: c.topic || c.subject || 'Phiếu hỗ trợ',
      category: 'VOUCHER',
      status: c.status || (c.read ? 'RESOLVED' : 'NEW'),
      priority: c.priority || 'MEDIUM',
      message: c.message,
      createdAt: c.date,
      replies: c.replies || []
    }));
  }
};

export default function SupportPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [ticketCategoryFilter, setTicketCategoryFilter] = useState('ALL');

  // Form tạo Ticket mới
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('VOUCHER');
  const [priority, setPriority] = useState('MEDIUM');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Tra cứu trạng thái phiếu hỗ trợ / Khiếu nại
  const [trackCode, setTrackCode] = useState('');
  const [trackEmail, setTrackEmail] = useState('');
  const [trackedTicket, setTrackedTicket] = useState(null);
  const [trackingError, setTrackingError] = useState(null);
  const [isTracking, setIsTracking] = useState(false);

  const handleTrackTicket = async (e) => {
    e.preventDefault();
    if (!trackCode.trim() || !trackEmail.trim()) {
      toast.error('Vui lòng nhập đầy đủ Mã số phiếu và Email!');
      return;
    }
    setIsTracking(true);
    setTrackingError(null);
    setTrackedTicket(null);
    try {
      const res = await api.get(`/products/support/tickets/track?code=${encodeURIComponent(trackCode.trim())}&email=${encodeURIComponent(trackEmail.trim())}`);
      const data = res.data || res;
      if (data && data.ticketCode) {
        setTrackedTicket(data);
      } else {
        throw new Error('Not found');
      }
    } catch (err) {
      console.warn('Real tracking API failed or offline, checking localStorage fallback:', err);
      const localComplaints = JSON.parse(localStorage.getItem('dealwear_complaints:v1') || '[]');
      const found = localComplaints.find(c => 
        (c.ticketCode === trackCode.trim() || String(c.id) === trackCode.trim() || (`DW-2026-${String(c.id).slice(-4)}`) === trackCode.trim() || (`TICK-${c.id}`) === trackCode.trim()) && 
        c.email?.toLowerCase() === trackEmail.trim().toLowerCase()
      );
      if (found) {
        setTrackedTicket({
          id: found.id,
          ticketCode: found.ticketCode || (`DW-2026-${String(found.id).slice(-4)}`),
          customerName: found.name || 'Khách hàng',
          customerEmail: found.email,
          topic: found.topic || found.subject || 'Phiếu hỗ trợ',
          message: found.message,
          status: found.status || (found.read ? 'RESOLVED' : 'NEW'),
          date: found.date,
          replies: found.replies || []
        });
      } else {
        setTrackingError('Không tìm thấy phiếu hỗ trợ với Mã số và Email này. Vui lòng kiểm tra lại!');
      }
    } finally {
      setIsTracking(false);
    }
  };

  const faqs = [
    {
      id: 'faq-1',
      category: 'VOUCHER',
      question: 'Cách lấy và dán mã giảm giá Shopee trên DealWear như thế nào?',
      answer: 'Bạn chỉ cần bấm nút "Sao chép mã" tại bất kỳ sản phẩm nào trên DealWear. Hệ thống sẽ tự động lưu mã voucher vào Bộ nhớ tạm (Clipboard), đồng thời mở trang chuyển hướng trực tiếp sang cửa hàng Shopee để bạn dán mã khi thanh toán.'
    },
    {
      id: 'faq-2',
      category: 'TECHNICAL',
      question: 'Tôi bấm vào deal nhưng bị báo link hỏng hoặc mã hết hạn?',
      answer: 'DealWear quét và tổng hợp dữ liệu liên tục. Nếu mã hết hạn sớm hơn dự kiến, bạn vui lòng bấm nút "Báo lỗi deal" để hệ thống tự động ẩn bài viết. Bạn cũng có thể dùng Trợ lý AI CSKH 24/7 để nhận gợi ý deal tương tự.'
    },
    {
      id: 'faq-3',
      category: 'PAYMENT',
      question: 'DealWear có trực tiếp bán hàng, thu tiền và giao hàng không?',
      answer: 'Không. DealWear đóng vai trò là Cổng tổng hợp thông tin khuyến mãi & tiếp thị liên kết (Traffic Aggregator). Toàn bộ thao tác thanh toán, vận chuyển và bảo hành sẽ do Shopee, Tiki, Lazada hoặc Cửa hàng thương hiệu trực tiếp thực hiện.'
    },
    {
      id: 'faq-4',
      category: 'ACCOUNT',
      question: 'Làm sao để nhận thông báo tự động khi có đợt Flash Sale bùng nổ?',
      answer: 'Bạn hãy bấm vào biểu tượng Chuông thông báo ở góc màn hình và cho phép nhận Web Push Notification. Hệ thống sẽ tự động gửi thông báo khi có các chuỗi sự kiện giảm sâu 50% - 90%.'
    }
  ];

  const fetchTickets = () => {
    setLoading(true);
    apiFetchTickets().then(tickets => {
      setTickets(tickets);
      setLoading(false);
    });
  };

  useEffect(() => {
    let active = true;
    apiFetchTickets().then(tickets => {
      if (!active) return;
      setTickets(tickets);
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;

    setSubmitting(true);
    const success = await submitTicketApi({ subject, category, priority, message });
    if (success) {
      setToastMessage('Đã gửi vé hỗ trợ thành công! Đội ngũ Admin sẽ phản hồi sớm nhất.');
      setShowCreateModal(false);
      setSubject('');
      setMessage('');
      fetchTickets();
    } else {
      setToastMessage('Đã ghi nhận vé hỗ trợ của bạn!');
    }
    setSubmitting(false);
    setTimeout(() => setToastMessage(null), 5000);
  };

  const filteredTickets = tickets.filter(t => 
    ticketCategoryFilter === 'ALL' || t.category === ticketCategoryFilter
  );

  const filteredFaqs = faqs.filter(f => 
    f.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-surface-950 text-gray-900 dark:text-surface-100 py-12 px-4 sm:px-6 lg:px-8 selection:bg-brand-500/20">
      <div className="max-w-6xl mx-auto space-y-12">
        
        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed top-24 right-6 z-50 p-4 bg-emerald-500/20 border border-emerald-500/40 backdrop-blur-xl rounded-2xl text-emerald-600 dark:text-emerald-300 text-xs font-bold shadow-2xl flex items-center gap-3 animate-slide-in">
            <ShieldCheck className="w-5 h-5 text-emerald-500" />
            {toastMessage}
          </div>
        )}

        {/* ── HERO BANNER ── */}
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-gray-950 via-brand-950/90 to-indigo-950 p-8 sm:p-14 border border-gray-800 text-white shadow-2xl">
          {/* Ambient Glows */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-500/10 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />

          <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-brand-500/20 border border-brand-500/30 rounded-full text-brand-300 text-xs font-bold uppercase tracking-wider">
                <LifeBuoy className="w-4 h-4 text-brand-400" />
                Trung Tâm Hỗ Trợ Khách Hàng DealWear
              </div>

              <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
                Giải đáp thắc mắc &{' '}
                <span className="bg-gradient-to-r from-brand-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                  Hỗ trợ 24/7
                </span>
              </h1>

              <p className="text-gray-300 text-sm sm:text-base max-w-xl leading-relaxed">
                Trò chuyện tức thì với Trợ lý AI CSKH, tìm kiếm câu hỏi thường gặp hoặc tạo vé hỗ trợ riêng cho đội ngũ Admin xử lý.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(true)}
                  className="px-6 py-3.5 bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs rounded-xl shadow-xl shadow-brand-500/25 transition duration-200 flex items-center gap-2 group"
                >
                  <MessageSquarePlus className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  Tạo Vé Hỗ Trợ Mới
                </button>

                <a
                  href="#faq-section"
                  className="px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl border border-white/20 transition flex items-center gap-2"
                >
                  <Zap className="w-4 h-4 text-amber-400" />
                  Xem FAQ Thường Gặp
                </a>
              </div>
            </div>

            {/* AI Assistant Banner Card */}
            <div className="lg:col-span-4 p-6 bg-gray-900/90 border border-gray-800 backdrop-blur-xl rounded-3xl space-y-4 shadow-xl text-white">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-brand-500/20 border border-brand-500/40 flex items-center justify-center text-brand-400 shadow-lg">
                  <Bot className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white flex items-center gap-2">
                    <span>AI CSKH Assistant 24/7</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  </h3>
                  <p className="text-[11px] text-gray-400">Trợ lý trí tuệ nhân tạo Gemini AI</p>
                </div>
              </div>

              <p className="text-xs text-gray-300 leading-relaxed">
                "Hỏi AI về cách lấy mã giảm giá Shopee, xử lý deal hỏng hoặc chính sách giao hàng!"
              </p>

              <div className="pt-1">
                <span className="text-[11px] text-brand-400 font-bold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  Bấm nút AI ở góc dưới bên phải màn hình để chat 24/7
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── SEARCH BAR ── */}
        <div className="relative max-w-2xl mx-auto">
          <Search className="absolute left-4 top-4 w-5 h-5 text-gray-400 dark:text-surface-400" />
          <input
            type="text"
            value={searchQuery}
            aria-label="Nhập từ khóa tìm kiếm hỗ trợ"
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Nhập từ khóa cần tìm kiếm (VD: Shopee, Voucher, Link lỗi...)"
            className="w-full pl-12 pr-4 py-3.5 bg-white dark:bg-surface-900 text-gray-900 dark:text-surface-100 placeholder:text-gray-400 dark:placeholder:text-surface-500 text-sm rounded-2xl border border-gray-200 dark:border-surface-800 focus:outline-none focus:border-brand-500 shadow-md transition"
          />
        </div>

        {/* ── TICKET STATUS TRACKER SECTION ── */}
        <div className="bg-white dark:bg-surface-900 border border-gray-200/80 dark:border-surface-800 rounded-3xl p-6 sm:p-8 shadow-lg shadow-gray-900/5">
          <div className="flex items-center gap-3.5 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 dark:bg-indigo-500/20 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-gray-900 dark:text-white leading-tight">Tra cứu trạng thái phiếu hỗ trợ / Khiếu nại</h2>
              <p className="text-xs text-gray-500 dark:text-surface-400 mt-0.5">Nhập mã số phiếu và email của bạn để xem tiến độ xử lý từ đội ngũ Admin</p>
            </div>
          </div>

          <form onSubmit={handleTrackTicket} className="grid sm:grid-cols-12 gap-4 items-end">
            <div className="sm:col-span-5">
              <label className="block text-xs font-bold text-gray-700 dark:text-surface-300 uppercase tracking-wider mb-2">Mã số phiếu (Ticket Code) *</label>
              <div className="relative">
                <Ticket className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={trackCode}
                  onChange={(e) => setTrackCode(e.target.value)}
                  placeholder="VD: DW-2026-1234 hoặc 1784..."
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-surface-800 text-gray-900 dark:text-surface-100 text-xs rounded-xl border border-gray-200 dark:border-surface-700 focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>

            <div className="sm:col-span-4">
              <label className="block text-xs font-bold text-gray-700 dark:text-surface-300 uppercase tracking-wider mb-2">Email liên hệ *</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  value={trackEmail}
                  onChange={(e) => setTrackEmail(e.target.value)}
                  placeholder="VD: email@example.com"
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-surface-800 text-gray-900 dark:text-surface-100 text-xs rounded-xl border border-gray-200 dark:border-surface-700 focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={isTracking}
                className="w-full py-3 px-5 bg-linear-to-r from-indigo-500 via-brand-600 to-cyan-500 hover:from-indigo-600 hover:via-brand-700 hover:to-cyan-600 text-white font-black text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isTracking ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    Tra cứu ngay
                  </>
                )}
              </button>
            </div>
          </form>

          {trackingError && (
            <div className="mt-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-600 dark:text-rose-400 text-xs font-bold animate-fade-in">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{trackingError}</span>
            </div>
          )}

          {trackedTicket && (
            <div className="mt-6 p-6 bg-gray-50 dark:bg-surface-800/60 border border-gray-200 dark:border-surface-700 rounded-2xl space-y-4 animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-200 dark:border-surface-700">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-black text-xs rounded-lg uppercase tracking-wider border border-indigo-500/20">
                    #{trackedTicket.ticketCode}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-surface-400">
                    Ngày gửi: {new Date(trackedTicket.date || trackedTicket.createdAt || Date.now()).toLocaleString('vi-VN')}
                  </span>
                </div>

                <span
                  className={`px-3 py-1 text-xs font-black rounded-xl flex items-center gap-1.5 ${
                    trackedTicket.status === 'RESOLVED' || trackedTicket.status === 'CLOSED'
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                      : trackedTicket.status === 'IN_PROGRESS'
                      ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30'
                      : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                  }`}
                >
                  {trackedTicket.status === 'RESOLVED' || trackedTicket.status === 'CLOSED' ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <Clock className="w-4 h-4" />
                  )}
                  {trackedTicket.status === 'NEW' ? 'Chờ xử lý (NEW)' :
                   trackedTicket.status === 'IN_PROGRESS' ? 'Đang xử lý (IN_PROGRESS)' :
                   trackedTicket.status === 'RESOLVED' ? 'Đã giải quyết (RESOLVED)' : 'Đã đóng (CLOSED)'}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-sm text-gray-900 dark:text-white mb-1">{trackedTicket.topic || trackedTicket.subject}</h3>
                <p className="text-xs text-gray-600 dark:text-surface-300 leading-relaxed bg-white dark:bg-surface-900 p-3.5 rounded-xl border border-gray-100 dark:border-surface-800">
                  {trackedTicket.message}
                </p>
              </div>

              {trackedTicket.replies && trackedTicket.replies.length > 0 && (
                <div className="space-y-3 pt-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 flex items-center gap-1.5">
                    <User className="w-4 h-4" /> Phản hồi từ Admin DealWear ({trackedTicket.replies.length})
                  </h4>
                  <div className="space-y-2.5">
                    {trackedTicket.replies.map((r, idx) => (
                      <div key={idx} className="p-4 bg-brand-500/5 dark:bg-brand-500/10 border border-brand-500/20 rounded-xl space-y-1">
                        <div className="flex items-center justify-between text-[11px] text-gray-500 dark:text-surface-400">
                          <span className="font-bold text-brand-600 dark:text-brand-300">Bộ phận CSKH DealWear</span>
                          <span>{r.date ? new Date(r.date).toLocaleString('vi-VN') : 'Vừa xong'}</span>
                        </div>
                        <p className="text-xs text-gray-800 dark:text-surface-200 leading-relaxed">{r.message || r.replyContent}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── SECTION 1: VÉ HỖ TRỢ CỦA TÔI (MY SUPPORT TICKETS) ── */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-surface-800 pb-4">
            <div>
              <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2.5">
                <Ticket className="w-6 h-6 text-brand-600 dark:text-brand-400" />
                Vé Hỗ Trợ Của Tôi
              </h2>
              <p className="text-xs text-gray-500 dark:text-surface-400 mt-1">Theo dõi các yêu cầu trợ giúp bạn đã gửi cho đội ngũ Admin DealWear</p>
            </div>

            <div className="flex items-center gap-2">
              {['ALL', 'VOUCHER', 'ACCOUNT', 'TECHNICAL'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setTicketCategoryFilter(cat)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${
                    ticketCategoryFilter === cat
                      ? 'bg-brand-500/15 text-brand-600 dark:text-brand-300 border border-brand-500/30'
                      : 'bg-white dark:bg-surface-900 text-gray-600 dark:text-surface-400 hover:text-gray-900 dark:hover:text-surface-200 border border-gray-200 dark:border-surface-800'
                  }`}
                >
                  {cat}
                </button>
              ))}

              <button
                type="button"
                onClick={fetchTickets}
                className="p-2 bg-white dark:bg-surface-900 hover:bg-gray-100 dark:hover:bg-surface-800 text-gray-600 dark:text-surface-400 rounded-xl border border-gray-200 dark:border-surface-800 transition"
                title="Làm mới"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {(() => {
            if (loading) {
              return (
                <div className="py-12 text-center text-gray-500 dark:text-surface-500 text-sm flex items-center justify-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-brand-500" />
                  Đang tải danh sách vé hỗ trợ...
                </div>
              );
            }
            if (filteredTickets.length === 0) {
              return (
                <div className="p-8 bg-white dark:bg-surface-900/60 border border-gray-200/80 dark:border-surface-800 rounded-3xl text-center space-y-3 shadow-sm">
                  <Layers className="w-10 h-10 text-gray-400 dark:text-surface-600 mx-auto" />
                  <h3 className="font-bold text-sm text-gray-800 dark:text-surface-200">Chưa có vé hỗ trợ nào</h3>
                  <p className="text-xs text-gray-500 dark:text-surface-400 max-w-sm mx-auto">
                    Nếu bạn gặp sự cố mã giảm giá hoặc cần góp ý cho hệ thống, hãy bấm "Tạo Vé Hỗ Trợ Mới".
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(true)}
                    className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs rounded-xl shadow-md transition"
                  >
                    Tạo Vé Hỗ Trợ Ngay
                  </button>
                </div>
              );
            }
            return (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredTickets.map((t) => (
                  <div
                    key={t.id}
                    className="p-5 bg-white dark:bg-surface-900 border border-gray-200/80 dark:border-surface-800 hover:border-brand-500/40 rounded-2xl transition space-y-3 shadow-sm hover:shadow-md group relative"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 bg-brand-500/10 text-brand-600 dark:text-brand-400 text-[10px] font-bold rounded-lg uppercase tracking-wider border border-brand-500/20">
                        {t.category}
                      </span>
                      <span
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-lg flex items-center gap-1 ${
                          t.status === 'RESOLVED'
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        {t.status === 'RESOLVED' ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                        {t.status}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-gray-900 dark:text-surface-100 line-clamp-2 group-hover:text-brand-600 dark:group-hover:text-brand-300 transition-colors">
                      {t.subject}
                    </h3>

                    <div className="pt-2 border-t border-gray-100 dark:border-surface-800/80 flex items-center justify-between text-[11px] text-gray-500 dark:text-surface-400">
                      <span>ID: #{t.id.substring(0, 8)}</span>
                      <span className="text-brand-600 dark:text-brand-400 font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                        Chi tiết <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>

        {/* ── SECTION 2: CÂU HỎI THƯỜNG GẶP (FAQ ACCORDIONS) ── */}
        <div id="faq-section" className="space-y-6 pt-6">
          <div className="border-b border-gray-200 dark:border-surface-800 pb-4">
            <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2.5">
              <MessageSquare className="w-6 h-6 text-brand-600 dark:text-purple-400" />
              Câu Hỏi Thường Gặp (FAQ Help Center)
            </h2>
            <p className="text-xs text-gray-500 dark:text-surface-400 mt-1">Giải đáp tức thì các thắc mắc phổ biến của người dùng DealWear</p>
          </div>

          <div className="space-y-3">
            {filteredFaqs.map((faq) => {
              const isExpanded = expandedFaq === faq.id;
              return (
                <div
                  key={faq.id}
                  className="bg-white dark:bg-surface-900 border border-gray-200/80 dark:border-surface-800 rounded-2xl overflow-hidden transition-all duration-200 shadow-sm hover:shadow-md hover:border-brand-500/30 dark:hover:border-surface-700"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedFaq(isExpanded ? null : faq.id)}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm text-gray-900 dark:text-surface-100 hover:text-brand-600 dark:hover:text-brand-300 transition-colors"
                  >
                    <span className="flex items-center gap-3">
                      <span className="w-2.5 h-2.5 rounded-full bg-brand-500 shrink-0" />
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-gray-400 dark:text-surface-400 transition-transform duration-300 shrink-0 ${
                        isExpanded ? 'rotate-180 text-brand-600 dark:text-brand-400' : ''
                      }`}
                    />
                  </button>

                  {isExpanded && (
                    <div className="px-5 pb-5 pt-2 text-xs text-gray-600 dark:text-surface-300 leading-relaxed border-t border-gray-100 dark:border-surface-800/60 bg-gray-50/60 dark:bg-surface-950/40">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── MODAL TẠO VÉ HỖ TRỢ ── */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-surface-900 border border-gray-200 dark:border-surface-700 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl animate-scale-up">
            <div className="flex items-center justify-between border-b border-gray-200 dark:border-surface-800 pb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Ticket className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                Tạo Vé Hỗ Trợ Cho Admin
              </h3>
              <button
                type="button"
                aria-label="Đóng form tạo vé hỗ trợ"
                onClick={() => setShowCreateModal(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-surface-800 transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div>
                <label htmlFor="ticket-subject" className="block text-xs font-bold text-gray-700 dark:text-surface-300 mb-1">Chủ đề hỗ trợ *</label>
                <input
                  id="ticket-subject"
                  type="text"
                  required
                  aria-label="Chủ đề hỗ trợ"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="VD: Mã giảm giá Shopee 50k bị lỗi hết hạn"
                  className="w-full bg-gray-50 dark:bg-surface-800 text-gray-900 dark:text-surface-100 text-xs px-4 py-3 rounded-xl border border-gray-200 dark:border-surface-700 focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ticket-category" className="block text-xs font-bold text-gray-700 dark:text-surface-300 mb-1">Danh mục *</label>
                  <select
                    id="ticket-category"
                    value={category}
                    aria-label="Danh mục hỗ trợ"
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-surface-800 text-gray-900 dark:text-surface-100 text-xs px-3 py-3 rounded-xl border border-gray-200 dark:border-surface-700 focus:border-brand-500 focus:outline-none"
                  >
                    <option value="VOUCHER">Lỗi Mã Giảm Giá</option>
                    <option value="ACCOUNT">Tài Khoản & Đăng Nhập</option>
                    <option value="TECHNICAL">Lỗi Kỹ Thuật Web</option>
                    <option value="FEEDBACK">Góp Ý & Yêu Cầu</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="ticket-priority" className="block text-xs font-bold text-gray-700 dark:text-surface-300 mb-1">Mức ưu tiên</label>
                  <select
                    id="ticket-priority"
                    value={priority}
                    aria-label="Mức ưu tiên"
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-surface-800 text-gray-900 dark:text-surface-100 text-xs px-3 py-3 rounded-xl border border-gray-200 dark:border-surface-700 focus:border-brand-500 focus:outline-none"
                  >
                    <option value="LOW">Bình thường (Low)</option>
                    <option value="MEDIUM">Vừa (Medium)</option>
                    <option value="HIGH">Cao (High)</option>
                    <option value="URGENT">Khẩn cấp (Urgent)</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="ticket-message" className="block text-xs font-bold text-gray-700 dark:text-surface-300 mb-1">Nội dung chi tiết *</label>
                <textarea
                  id="ticket-message"
                  required
                  rows={4}
                  aria-label="Nội dung chi tiết"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Mô tả cụ thể sự cố hoặc đề xuất của bạn..."
                  className="w-full bg-gray-50 dark:bg-surface-800 text-gray-900 dark:text-surface-100 text-xs px-4 py-3 rounded-xl border border-gray-200 dark:border-surface-700 focus:border-brand-500 focus:outline-none resize-none"
                />
              </div>

              <div className="pt-3 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-3 bg-gray-100 dark:bg-surface-800 hover:bg-gray-200 dark:hover:bg-surface-700 text-gray-700 dark:text-surface-300 font-bold text-xs rounded-xl transition"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {submitting ? 'Đang gửi...' : 'Gửi Vé Hỗ Trợ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating AI Support Chatbot 24/7 Widget */}
      <AiSupportWidget />
    </div>
  );
}
