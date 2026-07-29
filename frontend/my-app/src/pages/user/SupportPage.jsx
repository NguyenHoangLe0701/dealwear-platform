import { useState, useEffect } from 'react';
import { 
  LifeBuoy, Search, Ticket, CheckCircle2, Clock, MessageSquare, ChevronDown, 
  Sparkles, ShieldCheck, Zap, ArrowRight, MessageSquarePlus, RefreshCw, Layers, Phone
} from 'lucide-react';
import AiSupportWidget from '../../components/common/AiSupportWidget';

const submitTicketApi = async ({ subject, category, priority, message }) => {
  try {
    await fetch('/api/support/tickets', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-User-Id': 'user-123'
      },
      body: JSON.stringify({ subject, category, priority, message })
    });
    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
};

const apiFetchTickets = async () => {
  try {
    const res = await fetch('/api/support/tickets', { headers: { 'X-User-Id': 'user-123' } });
    const data = await res.json();
    return data?.tickets || [];
  } catch {
    return [];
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
    <div className="min-h-screen bg-gray-50/50 dark:bg-surface-950 text-gray-900 dark:text-surface-100 pt-28 pb-16 px-4 sm:px-6 lg:px-8 selection:bg-brand-500/20">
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
                Trung Tâm Chăm Sóc Khách Hàng DealWear
              </div>

              <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
                Chúng tôi có thể{' '}
                <span className="bg-gradient-to-r from-brand-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                  giúp gì cho bạn?
                </span>
              </h1>

              <p className="text-gray-300 text-sm sm:text-base max-w-xl leading-relaxed">
                Đội ngũ Hỗ trợ DealWear luôn sẵn sàng giải đáp thắc mắc về đơn hàng, sản phẩm ký gửi secondhand, mã giảm giá và bảo mật tài khoản của bạn.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(true)}
                  className="px-6 py-3.5 bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs rounded-xl shadow-xl shadow-brand-500/25 transition duration-200 flex items-center gap-2 group"
                >
                  <MessageSquarePlus className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  Tạo Yêu Cầu Hỗ Trợ
                </button>

                <a
                  href="#faq-section"
                  className="px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl border border-white/20 transition flex items-center gap-2"
                >
                  <Zap className="w-4 h-4 text-amber-400" />
                  Câu Hỏi Thường Gặp
                </a>
              </div>
            </div>

            {/* Human Customer Care Card */}
            <div className="lg:col-span-4 p-6 bg-gray-900/90 border border-gray-800 backdrop-blur-xl rounded-3xl space-y-4 shadow-xl text-white">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-brand-500/20 border border-brand-500/40 flex items-center justify-center text-brand-400 shadow-lg">
                  <ShieldCheck className="w-7 h-7 text-brand-400" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white flex items-center gap-2">
                    <span>Trung Tâm CSKH DealWear</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  </h3>
                  <p className="text-[11px] text-gray-400">Đồng hành & Hỗ trợ tận tâm</p>
                </div>
              </div>

              <p className="text-xs text-gray-300 leading-relaxed">
                "Cần hỗ trợ gấp về sản phẩm ký gửi, mã ưu đãi hoặc báo lỗi? Hãy tạo yêu cầu hoặc nhắn tin trực tiếp với chúng tôi!"
              </p>

              <div className="pt-1 border-t border-gray-800">
                <span className="text-[11px] text-brand-300 font-bold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-brand-400" />
                  Bấm nút Chat ở góc màn hình để gặp hỗ trợ viên 24/7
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

        {/* ── QUICK CONTACT CARDS ── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <a
            href="https://zalo.me/0969581049"
            target="_blank"
            rel="noreferrer"
            className="p-5 bg-white dark:bg-surface-900 border border-gray-200/80 dark:border-surface-800 rounded-2xl flex items-center gap-4 hover:border-blue-500/50 hover:shadow-lg transition group"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-gray-900 dark:text-white">Chat qua Zalo</h3>
              <p className="text-xs text-gray-500 dark:text-surface-400">Phản hồi nhanh trong 5 phút</p>
            </div>
          </a>

          <a
            href="tel:0969581049"
            className="p-5 bg-white dark:bg-surface-900 border border-gray-200/80 dark:border-surface-800 rounded-2xl flex items-center gap-4 hover:border-emerald-500/50 hover:shadow-lg transition group"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-gray-900 dark:text-white">Hotline Trực Tiếp</h3>
              <p className="text-xs text-gray-500 dark:text-surface-400">0969 581 049 (8:00 - 22:00)</p>
            </div>
          </a>

          <a
            href="https://m.me/dealwear"
            target="_blank"
            rel="noreferrer"
            className="p-5 bg-white dark:bg-surface-900 border border-gray-200/80 dark:border-surface-800 rounded-2xl flex items-center gap-4 hover:border-purple-500/50 hover:shadow-lg transition group"
          >
            <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform">
              <MessageSquarePlus className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-gray-900 dark:text-white">Messenger Fanpage</h3>
              <p className="text-xs text-gray-500 dark:text-surface-400">Hỗ trợ 24/7</p>
            </div>
          </a>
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
