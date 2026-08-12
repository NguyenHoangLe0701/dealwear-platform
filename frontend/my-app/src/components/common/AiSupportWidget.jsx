import { useState, useRef, useEffect } from 'react';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { 
  Send, X, Ticket, ShieldCheck, User, MessageCircle, Check,
  Paperclip, ExternalLink, Tag
} from 'lucide-react';
import Select from '../ui/Select';
import api from '../../services/api';


const generateMsgId = (prefix) => `${prefix}-${Date.now()}-${(globalThis.crypto.getRandomValues(new Uint32Array(1))[0] / 4294967295).toString(36).substring(2, 7)}`;

// Sample rich product deal cards for chat answers
const SAMPLE_DEAL_CARD = {
  title: 'Áo Blazer Oversized Hàn Quốc Wool Blend',
  shopName: 'APHIAU GARMENTS',
  discount: 'GIẢM 35%',
  dealPrice: '380.000đ',
  originalPrice: '590.000đ',
  image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80',
  code: 'DEALWEAR35K',
  shopeeUrl: '/products'
};

const fetchSupportAnswer = async (question) => {
  const lowerQ = question.toLowerCase();
  
  try {
    const res = await api.post('/support/ai-assistant', { question });
    const data = res.data;
    if (data?.aiAnswer) {
      return {
        success: true,
        text: data.aiAnswer,
        card: lowerQ.includes('shopee') || lowerQ.includes('voucher') || lowerQ.includes('deal') ? SAMPLE_DEAL_CARD : null
      };
    }
  } catch (error) {
    console.error(error);
  }

  // Smart fallback response with natural language
  if (lowerQ.includes('shopee') || lowerQ.includes('mã') || lowerQ.includes('voucher')) {
    return {
      success: true,
      text: 'Dạ, bạn chỉ cần bấm nút "Sao chép mã" tại danh sách sản phẩm. DealWear sẽ tự động lưu mã ưu đãi vào bộ nhớ tạm và chuyển bạn sang Shopee để dán áp dụng khi thanh toán nhé!',
      card: SAMPLE_DEAL_CARD
    };
  } else if (lowerQ.includes('secondhand') || lowerQ.includes('ký gửi')) {
    return {
      success: true,
      text: 'Mọi sản phẩm ký gửi Secondhand trên DealWear đều phải trải qua 4 bước kiểm định tình trạng vải, phụ kiện và độ chính hãng (độ mới trên 90%). Bạn hoàn toàn yên tâm săn đồ nhé!'
    };
  } else if (lowerQ.includes('lỗi') || lowerQ.includes('hết hạn')) {
    return {
      success: true,
      text: 'Nếu bấm vào deal mà báo mã hết hạn sớm, bạn hãy dùng nút "Báo lỗi deal" trên bài viết. Hệ thống sẽ kiểm tra và ẩn bài ngay trong 5 phút.'
    };
  }

  return {
    success: true,
    text: 'Cảm ơn bạn đã liên hệ! Đội ngũ Hỗ trợ DealWear đã ghi nhận câu hỏi. Bạn cũng có thể liên hệ trực tiếp qua Zalo CSKH (0969 581 049) để được trợ giúp gấp nhé!'
  };
};

const submitSupportTicketApi = async ({ subject, category, message }) => {
  try {
    const ticketId = (window.crypto?.randomUUID?.() || Date.now().toString(36)).replaceAll('-', '').substring(0, 8).toUpperCase();
    const newTicket = {
      id: ticketId,
      subject,
      category,
      priority: 'MEDIUM',
      message,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };
    const existing = JSON.parse(localStorage.getItem('dealwear_support_tickets:v1') || '[]');
    localStorage.setItem('dealwear_support_tickets:v1', JSON.stringify([newTicket, ...existing]));

    let userName = 'Khách hàng (Từ Chatbot)';
    let userEmail = 'user@dealwear.vn';
    const userStr = localStorage.getItem('dealwear_user');
    if (userStr) {
      try {
        const u = JSON.parse(userStr);
        if (u.email) userEmail = u.email;
        if (u.fullName) userName = `${u.fullName} (Từ Chatbot)`;
      } catch (e) {
        console.warn('Failed to parse user details in chatbot', e);
      }
    }

    const newComplaint = { 
      id: ticketId, 
      name: userName, 
      email: userEmail, 
      topic: `[Vé Hỗ Trợ AI: ${category}] ${subject}`, 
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

export default function AiSupportWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' | 'ticket'
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'support',
      text: 'Xin chào! 🖐️ Trung tâm Hỗ trợ DealWear có thể giúp gì cho bạn về mã giảm giá, sản phẩm ký gửi secondhand hoặc đơn hàng hôm nay?'
    }
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedCode, setCopiedCode] = useState(null);

  // Form vé hỗ trợ (Ticket Form)
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketCategory, setTicketCategory] = useState('VOUCHER');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketSuccess, setTicketSuccess] = useState(false);

  const messagesEndRef = useRef(null);
  const chipsScrollRef = useRef(null);

  // Drag to scroll state
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartX(e.pageX - chipsScrollRef.current.offsetLeft);
    setScrollLeft(chipsScrollRef.current.scrollLeft);
  };
  const handleMouseLeave = () => setIsDragging(false);
  const handleMouseUp = () => setIsDragging(false);
  const handleMouseMove = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - chipsScrollRef.current.offsetLeft;
    const walk = (x - startX) * 1.5; // Drag speed multiplier
    chipsScrollRef.current.scrollLeft = scrollLeft - walk;
  };

  const textareaRef = useRef(null);

  const handleTextareaInput = (e) => {
    const el = e.target;
    el.style.height = 'auto'; // Reset height
    // 40px is one line, 100px is roughly 4 lines max before scrolling
    const scrollHeight = el.scrollHeight;
    el.style.height = `${Math.min(scrollHeight, 100)}px`;
    setInputQuery(el.value);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault(); // Ngăn xuống dòng
      handleSendChat();
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const quickQuestions = [
    'Cách lấy mã Shopee?',
    'Kiểm định đồ Secondhand',
    'Báo lỗi deal hết hạn',
    'Tư vấn ký gửi đồ'
  ];

  const handleSendChat = async (queryText) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() || loading) return;

    const userMsg = { id: generateMsgId('user'), sender: 'user', text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    if (!queryText) setInputQuery('');
    setLoading(true);

    const res = await fetchSupportAnswer(textToSend);
    const supportMsg = {
      id: generateMsgId('support'),
      sender: 'support',
      text: res.text,
      card: res.card
    };
    setMessages(prev => [...prev, supportMsg]);
    setLoading(false);
  };

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 3000);
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketMessage.trim()) return;

    await submitSupportTicketApi({
      subject: ticketSubject,
      category: ticketCategory,
      message: ticketMessage
    });
    setTicketSuccess(true);
    setTicketSubject('');
    setTicketMessage('');
    setTimeout(() => setTicketSuccess(false), 5000);
  };

  return (
    <div className={`fixed z-50 transition-all duration-300 ${isOpen ? 'inset-0 sm:inset-auto sm:bottom-6 sm:right-6' : 'bottom-6 right-6'}`}>
      {isOpen ? (
        <div className="w-full h-full sm:w-[390px] sm:h-[550px] bg-white dark:bg-slate-900 sm:border border-slate-200/80 dark:border-slate-800 sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden sm:ring-1 ring-black/5">
            {/* Header Chat Widget (Commercial SaaS Style) */}
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center overflow-hidden shadow-sm">
                    <DotLottieReact
                      src="/assets/lottie/ai-assistant.lottie"
                      loop
                      autoplay
                      className="w-9 h-9"
                    />
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-slate-900" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-white flex items-center gap-2 leading-none">
                    Hỗ Trợ Khách Hàng DealWear
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span>Trực tuyến • Phản hồi tức thì</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Đóng hộp chat"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700 transition duration-200 flex items-center justify-center group cursor-pointer"
              >
                <X className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/90 p-1.5 gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition flex items-center justify-center gap-1.5 ${
                  activeTab === 'chat'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs border border-slate-200/60 dark:border-slate-700'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <MessageCircle className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                Trò Chuyện
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('ticket')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition flex items-center justify-center gap-1.5 ${
                  activeTab === 'ticket'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs border border-slate-200/60 dark:border-slate-700'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Ticket className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                Gửi Yêu Cầu
              </button>
            </div>

            {/* TAB 1: Live Chat */}
            {activeTab === 'chat' && (
              <div className="flex-1 flex flex-col min-h-0 bg-slate-50/30 dark:bg-slate-950/40">
                {/* Messages Stream */}
                <div className="flex-1 p-4 overflow-y-auto custom-scrollbar space-y-3.5">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      {msg.sender === 'support' && (
                        <div className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-slate-800 flex items-center justify-center shrink-0 mt-0.5 shadow-xs overflow-hidden">
                          <DotLottieReact
                            src="/assets/lottie/ai-assistant.lottie"
                            loop
                            autoplay
                            className="w-7 h-7"
                          />
                        </div>
                      )}
                      <div className="max-w-[84%] space-y-2">
                        <div
                          className={`p-3 rounded-2xl text-xs leading-relaxed ${
                            msg.sender === 'user'
                              ? 'bg-brand-600 text-white rounded-tr-xs shadow-xs font-medium'
                              : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200/70 dark:border-slate-700/80 rounded-tl-xs shadow-xs'
                          }`}
                        >
                          {msg.text}
                        </div>

                        {/* Interactive Result Card */}
                        {msg.card && (
                          <div className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl space-y-2 shadow-xs">
                            <div className="flex gap-2.5 items-center">
                              <img
                                src={msg.card.image}
                                alt={msg.card.title}
                                className="w-12 h-12 object-cover rounded-lg shrink-0 border border-slate-100 dark:border-slate-700"
                              />
                              <div className="min-w-0 flex-1">
                                <span className="px-1.5 py-0.5 bg-brand-50 dark:bg-brand-950/50 text-brand-600 dark:text-brand-300 text-[9px] font-bold rounded">
                                  {msg.card.discount}
                                </span>
                                <h4 className="font-semibold text-[11px] text-slate-900 dark:text-white truncate mt-0.5">
                                  {msg.card.title}
                                </h4>
                                <div className="flex items-center gap-1.5 text-[11px] mt-0.5">
                                  <span className="font-bold text-brand-600 dark:text-brand-400">{msg.card.dealPrice}</span>
                                  <span className="line-through text-slate-400 text-[10px]">{msg.card.originalPrice}</span>
                                </div>
                              </div>
                            </div>

                            <div className="pt-2 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => handleCopyCode(msg.card.code)}
                                className="flex-1 py-1.5 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-[11px] font-semibold rounded-lg transition flex items-center justify-center gap-1"
                              >
                                <Tag className="w-3 h-3 text-brand-600 dark:text-brand-400" />
                                {copiedCode === msg.card.code ? 'Đã chép mã!' : `Mã: ${msg.card.code}`}
                              </button>
                              <a
                                href={msg.card.shopeeUrl}
                                className="px-3 py-1.5 bg-brand-600 hover:bg-brand-500 text-white text-[11px] font-semibold rounded-lg transition flex items-center gap-1 shrink-0"
                              >
                                Xem Deal <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          </div>
                        )}
                      </div>

                      {msg.sender === 'user' && (
                        <div className="w-6 h-6 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                          <User className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Typing Bouncing Dots Indicator */}
                  {loading && (
                    <div className="flex gap-2 items-center text-slate-400 text-xs py-1">
                      <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center shrink-0 overflow-hidden">
                        <DotLottieReact
                          src="/assets/lottie/ai-assistant.lottie"
                          loop
                          autoplay
                          className="w-7 h-7"
                        />
                      </div>
                      <div className="p-3 bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/80 rounded-2xl rounded-tl-xs flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Quick Action Chips */}
                <div 
                  ref={chipsScrollRef}
                  className={`px-4 py-3 border-t border-slate-100 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 flex items-center gap-2 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] shrink-0 ${isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'}`}
                  onWheel={(e) => {
                    if (e.deltaY !== 0) {
                      e.preventDefault();
                      e.currentTarget.scrollLeft += e.deltaY;
                    }
                  }}
                  onMouseDown={handleMouseDown}
                  onMouseLeave={handleMouseLeave}
                  onMouseUp={handleMouseUp}
                  onMouseMove={handleMouseMove}
                >
                  {quickQuestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSendChat(q)}
                      className="px-2.5 py-1 text-[11px] font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg whitespace-nowrap border border-slate-200/60 dark:border-slate-700 transition shrink-0"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                {/* Input Chat */}
                <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-3 shrink-0">
                  <div className="flex-1 relative flex items-center">
                    <textarea
                      id="ai-chat-input"
                      ref={textareaRef}
                      value={inputQuery}
                      onChange={handleTextareaInput}
                      onKeyDown={handleKeyDown}
                      placeholder="Nhập tin nhắn..."
                      aria-label="Nhắn tin cho hỗ trợ"
                      rows={1}
                      className="w-full bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 placeholder-slate-400 text-xs px-3.5 py-2.5 pr-8 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-brand-500 transition resize-none custom-scrollbar"
                      style={{ minHeight: '40px', maxHeight: '100px' }}
                    />
                    <button
                      type="button"
                      title="Đính kèm tệp"
                      className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      <Paperclip className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    aria-label="Gửi tin nhắn"
                    onClick={() => handleSendChat()}
                    disabled={loading || !inputQuery.trim()}
                    className="p-2.5 bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white rounded-xl transition shadow-xs"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* TAB 2: Gửi Ticket Hỗ Trợ */}
            {activeTab === 'ticket' && (
              <form onSubmit={handleCreateTicket} className="flex-1 p-4 flex flex-col justify-between overflow-y-auto custom-scrollbar bg-slate-50/30 dark:bg-slate-950/40">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 text-xs font-semibold">
                    <Ticket className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    Gửi Yêu Cầu Hỗ Trợ Cho Đội Nữ Admin
                  </div>

                  {ticketSuccess && (
                    <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
                      <Check className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      Đã gửi yêu cầu thành công! Admin sẽ phản hồi sớm nhất.
                    </div>
                  )}

                  <div>
                    <label htmlFor="ticket-subject" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">Chủ đề cần hỗ trợ *</label>
                    <input
                      id="ticket-subject"
                      type="text"
                      required
                      value={ticketSubject}
                      onChange={(e) => setTicketSubject(e.target.value)}
                      placeholder="VD: Cần hỗ trợ lấy mã voucher Shopee"
                      className="w-full bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:border-brand-500 focus:outline-none"
                    />
                  </div>

                  <div className="pt-1">
                    <Select
                      id="ticket-category"
                      label="Danh mục *"
                      value={ticketCategory}
                      onChange={setTicketCategory}
                      options={[
                        { value: "VOUCHER", label: "Lỗi mã giảm giá / Voucher" },
                        { value: "ACCOUNT", label: "Tài khoản & Đăng nhập" },
                        { value: "TECHNICAL", label: "Lỗi kỹ thuật Web" },
                        { value: "FEEDBACK", label: "Góp ý hệ thống" }
                      ]}
                    />
                  </div>

                  <div>
                    <label htmlFor="ticket-message" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">Nội dung chi tiết *</label>
                    <textarea
                      id="ticket-message"
                      required
                      rows={4}
                      value={ticketMessage}
                      onChange={(e) => setTicketMessage(e.target.value)}
                      placeholder="Mô tả cụ thể thắc mắc hoặc câu hỏi của bạn..."
                      className="w-full bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:border-brand-500 focus:outline-none resize-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-4 w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4 text-brand-400" />
                  Gửi Yêu Cầu Hỗ Trợ
                </button>
              </form>
            )}
        </div>
      ) : (
        /* Floating Toggle Button (Hidden when chatbox is open) */
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center shadow-xl transition duration-200 relative border border-slate-700/60 group cursor-pointer"
          aria-label="Mở hộp thoại hỗ trợ"
        >
          <div className="w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center">
            <DotLottieReact
              src="/assets/lottie/ai-assistant.lottie"
              loop
              autoplay
              className="w-12 h-12 scale-110"
            />
          </div>
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full ring-[3px] ring-slate-950 z-10" />
        </button>
      )}
    </div>
  );
}
