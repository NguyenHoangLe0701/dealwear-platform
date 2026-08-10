import { useState, useEffect } from 'react';
import { 
  Search, Ticket, CheckCircle2, Clock, MessageSquare, ChevronDown, 
  ShieldCheck, Zap, ArrowRight, MessageSquarePlus, RefreshCw, Layers, Phone, Mail, MapPin
} from 'lucide-react';
import AiSupportWidget from '../../components/common/AiSupportWidget';

const LOCAL_STORAGE_KEY = 'dealwear_support_tickets:v1';

const submitTicketApi = async ({ subject, category, priority, message }) => {
  try {
    const ticketId = (window.crypto?.randomUUID?.() || Date.now().toString(36)).replaceAll('-', '').substring(0, 8).toUpperCase();
    
    const newTicket = {
      id: ticketId,
      subject,
      category,
      priority,
      message,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };
    const existing = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '[]');
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify([newTicket, ...existing]));
    
    // Lấy thông tin user hiện tại nếu có
    const userStr = localStorage.getItem('dealwear_user');
    let userEmail = 'user@dealwear.vn';
    let userName = 'Khách hàng (Từ Vé Hỗ Trợ)';
    if (userStr) {
      try {
        const u = JSON.parse(userStr);
        if (u.email) userEmail = u.email;
        if (u.fullName) userName = `${u.fullName} (Từ Vé Hỗ Trợ)`;
      } catch (e) {
        console.warn('Failed to parse user details', e);
      }
    }

    // Gửi tin nhắn về cho admin bằng cách thêm vào khiếu nại với cùng một ID
    const newComplaint = { 
      id: ticketId, 
      name: userName, 
      email: userEmail, 
      topic: `[Vé Hỗ Trợ: ${category}] ${subject}`, 
      message: message, 
      date: new Date().toISOString(), 
      read: false 
    };
    const complaints = JSON.parse(localStorage.getItem('dealwear_complaints:v1') || '[]');
    localStorage.setItem('dealwear_complaints:v1', JSON.stringify([newComplaint, ...complaints]));
    globalThis.dispatchEvent(new Event('complaint_added'));

    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
};

const apiFetchTickets = async () => {
  const tickets = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '[]');
  const complaints = JSON.parse(localStorage.getItem('dealwear_complaints:v1') || '[]');
  
  // Đồng bộ trạng thái và nội dung phản hồi từ Admin
  return tickets.map(ticket => {
    const adminComplaint = complaints.find(c => c.id === ticket.id);
    if (adminComplaint?.replies?.length > 0) {
      return {
        ...ticket,
        status: 'RESOLVED',
        adminReply: adminComplaint.replies[adminComplaint.replies.length - 1].message,
        replyDate: adminComplaint.replies[adminComplaint.replies.length - 1].date
      };
    }
    return ticket;
  });
};

export default function SupportPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [ticketCategoryFilter, setTicketCategoryFilter] = useState('ALL');
  const [selectedTicket, setSelectedTicket] = useState(null);

  // Form tạo Ticket mới
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('VOUCHER');
  const [priority, setPriority] = useState('MEDIUM');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [ticketToDelete, setTicketToDelete] = useState(null);

  const faqs = [
    {
      id: 'faq-1',
      category: 'VOUCHER',
      question: 'Cách lấy và áp dụng mã giảm giá trên DealWear như thế nào?',
      answer: 'Bạn chỉ cần bấm nút "Mua ngay" hoặc "Sao chép mã" tại sản phẩm yêu thích. Hệ thống sẽ tự động lưu mã giảm giá và chuyển bạn đến gian hàng chính hãng (Shopee, Lazada, TikTok Shop hoặc Shop đối tác) để dán mã áp dụng ngay khi thanh toán.'
    },
    {
      id: 'faq-2',
      category: 'SECONDHAND',
      question: 'Sản phẩm ký gửi Secondhand trên DealWear được kiểm định ra sao?',
      answer: 'Tất cả sản phẩm secondhand trên DealWear đều phải trải qua quy trình kiểm tra kỹ lưỡng về chất lượng vải, đường may, độ mới (trên 90%) và độ chính hãng. Bạn còn có thể nhắn Zalo trực tiếp với chủ shop để trao đổi thêm.'
    },
    {
      id: 'faq-3',
      category: 'PAYMENT',
      question: 'DealWear có thu bất kỳ khoản phí nào từ người mua hàng không?',
      answer: 'Hoàn toàn KHÔNG. DealWear cung cấp dịch vụ hoàn toàn miễn phí 100% cho người mua. Mục tiêu của chúng tôi là giúp bạn săn được thời trang chất lượng cao với mức giá ưu đãi nhất.'
    },
    {
      id: 'faq-4',
      category: 'TECHNICAL',
      question: 'Tôi bấm vào deal nhưng thấy báo hết hạn hoặc sai giá?',
      answer: 'DealWear cập nhật thông tin khuyến mãi liên tục theo từng giờ. Nếu mã bị hết lượt sớm do lượng người mua quá đông, bạn vui lòng bấm nút "Báo lỗi deal" để hệ thống ẩn bài viết hoặc liên hệ đội ngũ hỗ trợ để tìm deal tương tự.'
    },
    {
      id: 'faq-5',
      category: 'PARTNER',
      question: 'Làm sao để tôi có thể đăng ký bán đồ secondhand hoặc mở Shop đối tác?',
      answer: 'Rất đơn giản! Bạn bấm nút "Tạo Vé Hỗ Trợ Mới" ở trên hoặc liên hệ Hotline/Zalo CSKH. Đội ngũ DealWear sẽ tư vấn và hỗ trợ bạn tạo gian hàng ký gửi nhanh chóng trong 24h.'
    },
    {
      id: 'faq-6',
      category: 'ACCOUNT',
      question: 'Làm sao để nhận thông báo nhanh nhất khi có đợt Flash Sale bùng nổ?',
      answer: 'Bạn hãy đăng ký tài khoản DealWear và cho phép nhận thông báo trình duyệt. Chúng tôi sẽ gửi thông báo ưu tiên ngay khi có các chương trình giảm giá sâu 50% - 70% từ các thương hiệu hàng đầu.'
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
    const loadTickets = () => {
      apiFetchTickets().then(tickets => {
        if (!active) return;
        setTickets(tickets);
        setLoading(false);
      });
    };
    
    loadTickets();
    
    const handleComplaintAdded = () => loadTickets();
    globalThis.addEventListener('complaint_added', handleComplaintAdded);

    return () => { 
      active = false; 
      globalThis.removeEventListener('complaint_added', handleComplaintAdded);
    };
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

  const confirmDelete = (id) => {
    const existingTickets = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '[]');
    const updatedTickets = existingTickets.filter(t => t.id !== id);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedTickets));
    
    const existingComplaints = JSON.parse(localStorage.getItem('dealwear_complaints:v1') || '[]');
    const updatedComplaints = existingComplaints.filter(c => c.id !== id);
    localStorage.setItem('dealwear_complaints:v1', JSON.stringify(updatedComplaints));
    
    fetchTickets();
    setTicketToDelete(null);
    setToastMessage('Đã xóa vé hỗ trợ thành công!');
    setTimeout(() => setToastMessage(null), 3000);
  };

  const filteredTickets = tickets.filter(t => 
    ticketCategoryFilter === 'ALL' || t.category === ticketCategoryFilter
  );

  const filteredFaqs = faqs.filter(f => 
    f.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const savedSettingsStr = localStorage.getItem('dealwear_general_settings:v1') || localStorage.getItem('dealwear_general_settings');
  const gs = (() => {
    const defaults = {
      email: 'dealwearaffiliate@gmail.com',
      phone: '0969 581 049',
      address: 'UTH Cơ sở 3, Quận 12, TP.HCM',
      workingHours: '8:00 - 22:00',
    };
    if (savedSettingsStr) {
      try {
        const parsed = JSON.parse(savedSettingsStr);
        if (!parsed.email || parsed.email === 'support@dealwear.vn' || parsed.email === 'dealwearaffilate@gmail.com') {
          parsed.email = 'dealwearaffiliate@gmail.com';
        }
        return { ...defaults, ...parsed };
      } catch {
        // ignore
      }
    }
    return defaults;
  })();

  const CONTACT_INFO = [
    { 
      icon: Mail, 
      title: 'Email hỗ trợ', 
      value: gs.email, 
      sub: 'Phản hồi nhanh trong 24h', 
      href: `mailto:${gs.email}`, 
      color: 'text-blue-500', 
      bg: 'bg-blue-50 dark:bg-blue-950/40', 
      border: 'border-blue-100 dark:border-blue-900/30',
      glow: 'hover:shadow-blue-500/10'
    },
    { 
      icon: Phone, 
      title: 'Hotline trực tiếp', 
      value: gs.phone, 
      sub: 'T2 – T7 (8:00 – 22:00)', 
      href: `tel:${gs.phone.replace(/\D/g,'')}`, 
      color: 'text-emerald-500', 
      bg: 'bg-emerald-50 dark:bg-emerald-950/40', 
      border: 'border-emerald-100 dark:border-emerald-900/30',
      glow: 'hover:shadow-emerald-500/10'
    },
    { 
      icon: MapPin, 
      title: 'Văn phòng chính', 
      value: 'UTH Cơ sở 3', 
      sub: 'Quận 12, TP. Hồ Chí Minh', 
      href: 'https://www.google.com/maps', 
      color: 'text-amber-500', 
      bg: 'bg-amber-50 dark:bg-amber-950/40', 
      border: 'border-amber-100 dark:border-amber-900/30',
      glow: 'hover:shadow-amber-500/10'
    },
    { 
      icon: Clock, 
      title: 'Thời gian làm việc', 
      value: gs.workingHours, 
      sub: 'Thứ 2 – Thứ 7 hàng tuần', 
      href: null, 
      color: 'text-purple-500', 
      bg: 'bg-purple-50 dark:bg-purple-950/40', 
      border: 'border-purple-100 dark:border-purple-900/30',
      glow: 'hover:shadow-purple-500/10'
    },
  ];

  return (
    <div className="bg-white dark:bg-surface-900 min-h-dvh selection:bg-brand-500/20 selection:text-brand-600 dark:selection:text-brand-400">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 right-6 z-50 p-4 bg-emerald-500/20 border border-emerald-500/40 backdrop-blur-xl rounded-2xl text-emerald-600 dark:text-emerald-300 text-xs font-bold shadow-2xl flex items-center gap-3 animate-slide-in">
          <ShieldCheck className="w-5 h-5 text-emerald-500" />
          {toastMessage}
        </div>
      )}

      {/* ── HERO BANNER ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 pt-28 pb-32 lg:pt-32 lg:pb-44">
        {/* Background glow effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-brand-600/15 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan-600/15 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-purple-600/15 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Section label */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-brand-400" />
            <span className="text-brand-300 text-xs font-black tracking-[0.3em] uppercase">
              Trung Tâm Hỗ Trợ Khách Hàng
            </span>
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-brand-400" />
          </div>

          {/* Main Title */}
          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black text-white leading-tight tracking-tight mb-6">
            Chúng tôi có thể{' '}
            <span className="block bg-gradient-to-r from-brand-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent pb-2">
              giúp gì cho bạn?
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg lg:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed mb-10">
            Đội ngũ Hỗ trợ DealWear luôn sẵn sàng giải đáp thắc mắc về đơn hàng, sản phẩm ký gửi secondhand, mã giảm giá và bảo mật tài khoản của bạn.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 relative z-20">
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-3.5 bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm rounded-xl shadow-xl shadow-brand-500/25 transition duration-200 flex items-center gap-2 group cursor-pointer"
            >
              <MessageSquarePlus className="w-5 h-5 group-hover:scale-110 transition-transform" />
              Tạo Yêu Cầu Hỗ Trợ
            </button>

            <a
              href="#faq-section"
              className="px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold text-sm rounded-xl border border-white/20 transition flex items-center gap-2"
            >
              <Zap className="w-5 h-5 text-amber-400" />
              Câu Hỏi Thường Gặp
            </a>
          </div>
        </div>
      </section>

      {/* ── FLOATING CONTACT INFO CARDS ── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 lg:-mt-24 relative z-20 mb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {CONTACT_INFO.map((info) => {
            const Icon = info.icon;
            const Wrapper = info.href ? 'a' : 'div';
            const wrapperProps = info.href
              ? { href: info.href, target: info.href.startsWith('http') ? '_blank' : undefined, rel: 'noopener noreferrer' }
              : {};
            return (
              <Wrapper
                key={info.title}
                {...wrapperProps}
                className={`group flex flex-row sm:flex-col items-center sm:text-center p-4 sm:p-7 rounded-2xl sm:rounded-3xl bg-white dark:bg-surface-800 border ${info.border} shadow-lg shadow-gray-900/5 dark:shadow-none hover:shadow-2xl ${info.glow} transition duration-500 hover:-translate-y-1 sm:hover:-translate-y-2`}
              >
                <div className={`w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-xl flex items-center justify-center mr-4 sm:mr-0 sm:mb-5 ${info.bg} border ${info.border} group-hover:scale-110 sm:group-hover:rotate-3 transition-transform duration-500 shadow-md shadow-gray-900/5`}>
                  <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${info.color}`} />
                </div>
                <div className="flex-1 min-w-0 text-left sm:text-center">
                  <div className="text-[10px] sm:text-[11px] font-black text-gray-400 dark:text-surface-400 uppercase tracking-widest mb-0.5 sm:mb-1.5">{info.title}</div>
                  <div className="text-sm sm:text-lg font-bold text-gray-900 dark:text-white leading-snug truncate mb-0.5 sm:mb-1 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">{info.value}</div>
                  <div className="text-[10px] sm:text-xs text-gray-500 dark:text-surface-400 truncate">{info.sub}</div>
                </div>
              </Wrapper>
            );
          })}
        </div>
      </section>

      {/* ── MAIN CONTENT (SEARCH, TICKETS, FAQ) ── */}
      <section className="py-12 lg:py-16 bg-gray-50/50 dark:bg-surface-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          {/* ── SEARCH BAR ── */}
          <div className="relative max-w-2xl mx-auto -mt-6">
            <Search className="absolute left-4 top-4 w-5 h-5 text-gray-400 dark:text-surface-400" />
            <input
              type="text"
              value={searchQuery}
              aria-label="Nhập từ khóa tìm kiếm hỗ trợ"
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Nhập từ khóa cần tìm kiếm (VD: Shopee, Voucher, Link lỗi...)"
              className="w-full pl-12 pr-4 py-4 bg-white dark:bg-surface-800 text-gray-900 dark:text-surface-100 placeholder:text-gray-400 dark:placeholder:text-surface-500 text-sm rounded-2xl border border-gray-200 dark:border-surface-700 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 shadow-lg shadow-gray-900/5 transition"
            />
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
              {[
                { key: 'ALL', label: 'Tất cả' },
                { key: 'VOUCHER', label: 'Mã giảm giá' },
                { key: 'ACCOUNT', label: 'Tài khoản' },
                { key: 'TECHNICAL', label: 'Kỹ thuật' },
              ].map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTicketCategoryFilter(key)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${
                    ticketCategoryFilter === key
                      ? 'bg-brand-500/15 text-brand-600 dark:text-brand-300 border border-brand-500/30'
                      : 'bg-white dark:bg-surface-900 text-gray-600 dark:text-surface-400 hover:text-gray-900 dark:hover:text-surface-200 border border-gray-200 dark:border-surface-800'
                  }`}
                >
                  {label}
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
                      <div className="flex items-center gap-3">
                        <button 
                          type="button" 
                          onClick={() => setTicketToDelete(t.id)}
                          className="text-rose-500 hover:text-rose-600 font-bold flex items-center transition-colors cursor-pointer"
                        >
                          Xóa
                        </button>
                        <button 
                          type="button" 
                          onClick={() => setSelectedTicket(t)}
                          className="text-brand-600 dark:text-brand-400 font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform cursor-pointer"
                        >
                          Chi tiết <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {t.adminReply && (
                      <div className="mt-3 p-3 bg-brand-50/50 dark:bg-brand-500/10 rounded-xl border border-brand-100 dark:border-brand-500/20">
                        <div className="flex items-center gap-1.5 mb-1 text-[10px] font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wider">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Admin Phản Hồi
                        </div>
                        <p className="text-xs text-gray-700 dark:text-surface-200 leading-relaxed italic border-l-2 border-brand-300 dark:border-brand-600 pl-2">
                          "{t.adminReply}"
                        </p>
                      </div>
                    )}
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
      </section>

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

      {/* ── MODAL CHI TIẾT VÉ HỖ TRỢ ── */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-surface-900 border border-gray-200 dark:border-surface-700 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl animate-scale-up">
            <div className="flex items-center justify-between border-b border-gray-200 dark:border-surface-800 pb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Ticket className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                Chi Tiết Vé Hỗ Trợ
              </h3>
              <button
                type="button"
                aria-label="Đóng chi tiết vé hỗ trợ"
                onClick={() => setSelectedTicket(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-surface-800 transition"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2.5 py-1 bg-brand-500/10 text-brand-600 dark:text-brand-400 text-[10px] font-bold rounded-lg uppercase tracking-wider border border-brand-500/20">
                    {selectedTicket.category}
                  </span>
                  <span
                    className={`px-2.5 py-1 text-[10px] font-bold rounded-lg flex items-center gap-1 ${
                      selectedTicket.status === 'RESOLVED'
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                        : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                    }`}
                  >
                    {selectedTicket.status === 'RESOLVED' ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                    {selectedTicket.status}
                  </span>
                </div>
                <h4 className="font-bold text-base text-gray-900 dark:text-surface-100">{selectedTicket.subject}</h4>
                <div className="text-xs text-gray-500 dark:text-surface-400 mt-1 flex gap-4">
                  <span>ID: #{selectedTicket.id}</span>
                  <span>Ngày tạo: {new Date(selectedTicket.createdAt).toLocaleString('vi-VN')}</span>
                </div>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-surface-800 rounded-xl border border-gray-200 dark:border-surface-700">
                <p className="text-sm text-gray-700 dark:text-surface-200 whitespace-pre-wrap leading-relaxed">
                  {selectedTicket.message}
                </p>
              </div>

              {selectedTicket.adminReply && (
                <div className="mt-4 p-4 bg-brand-50/50 dark:bg-brand-500/10 rounded-xl border border-brand-100 dark:border-brand-500/20">
                  <div className="flex items-center gap-1.5 mb-2 text-xs font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wider">
                    <ShieldCheck className="w-4 h-4" />
                    Phản hồi từ Ban Quản Trị
                  </div>
                  <p className="text-sm text-gray-800 dark:text-surface-100 leading-relaxed italic">
                    "{selectedTicket.adminReply}"
                  </p>
                  {selectedTicket.replyDate && (
                    <div className="mt-2 text-[10px] text-brand-600/70 dark:text-brand-400/70 text-right">
                      Vào lúc: {new Date(selectedTicket.replyDate).toLocaleString('vi-VN')}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="pt-3">
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="w-full py-3 bg-gray-100 dark:bg-surface-800 hover:bg-gray-200 dark:hover:bg-surface-700 text-gray-700 dark:text-surface-300 font-bold text-xs rounded-xl transition"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL XÁC NHẬN XÓA VÉ HỖ TRỢ ── */}
      {ticketToDelete && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white dark:bg-surface-900 border border-gray-200 dark:border-surface-700 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl animate-scale-up text-center">
            <div className="w-16 h-16 bg-rose-50 dark:bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-100 dark:border-rose-500/20">
              <Ticket className="w-8 h-8 text-rose-500" />
            </div>
            
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              Xóa vé hỗ trợ?
            </h3>
            
            <p className="text-sm text-gray-500 dark:text-surface-400 mb-6 leading-relaxed">
              Bạn có chắc chắn muốn xóa vé hỗ trợ này? Hành động này sẽ xóa vé khỏi hệ thống và không thể hoàn tác.
            </p>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setTicketToDelete(null)}
                className="flex-1 py-3 bg-gray-100 dark:bg-surface-800 hover:bg-gray-200 dark:hover:bg-surface-700 text-gray-700 dark:text-surface-300 font-bold text-xs rounded-xl transition"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={() => confirmDelete(ticketToDelete)}
                className="flex-1 py-3 bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-500/20 transition flex items-center justify-center gap-2"
              >
                Xóa ngay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating AI Support Chatbot 24/7 Widget */}
      <AiSupportWidget />
    </div>
  );
}
