import { useState } from 'react';
import { 
  Bot, Send, X, Sparkles, MessageSquarePlus, Ticket, ShieldCheck, HelpCircle, User
} from 'lucide-react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';

const generateMsgId = (prefix) => `${prefix}-${Date.now()}-${(globalThis.crypto.getRandomValues(new Uint32Array(1))[0] / 4294967295).toString(36).substring(2, 7)}`;

const fetchAiAssistantAnswer = async (question) => {
  try {
    const res = await fetch('/api/support/ai-assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question })
    });
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const data = await res.json();
    return {
      success: true,
      text: data.aiAnswer || 'DealWear AI đã ghi nhận thắc mắc của bạn!'
    };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      text: 'Để lấy mã giảm giá Shopee, bạn chỉ cần bấm nút "Sao chép mã" tại danh sách deal. Hệ thống sẽ tự lưu mã vào Bộ nhớ tạm và chuyển hướng sang Shopee để bạn dán thanh toán nhé!'
    };
  }
};

const submitSupportTicketApi = async ({ subject, category, message }) => {
  try {
    await fetch('/api/support/tickets', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'X-User-Id': 'user-123'
      },
      body: JSON.stringify({
        subject,
        category,
        priority: 'MEDIUM',
        message
      })
    });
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
      sender: 'ai',
      text: 'Xin chào! Tôi là Trợ lý AI CSKH DealWear 24/7 🤖. Bạn cần hỗ trợ gì về mã giảm giá Shopee hoặc sản phẩm hôm nay?'
    }
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);

  // Form vé hỗ trợ (Ticket Form)
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketCategory, setTicketCategory] = useState('VOUCHER');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketSuccess, setTicketSuccess] = useState(false);

  const quickQuestions = [
    'Cách lấy mã Shopee?',
    'Báo lỗi deal hết hạn',
    'Chính sách thanh toán',
    'Mã giảm giá độc quyền'
  ];

  const handleSendChat = async (queryText) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() || loading) return;

    const userMsg = { id: generateMsgId('user'), sender: 'user', text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    if (!queryText) setInputQuery('');
    setLoading(true);

    const res = await fetchAiAssistantAnswer(textToSend);
    const aiMsg = {
      id: generateMsgId('ai'),
      sender: 'ai',
      text: res.text
    };
    setMessages(prev => [...prev, aiMsg]);
    setLoading(false);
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
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="mb-4 w-80 sm:w-96 h-[540px] bg-surface-950/95 border border-surface-700/80 rounded-3xl shadow-2xl flex flex-col overflow-hidden backdrop-blur-2xl ring-1 ring-white/10"
          >
            {/* Header Chat Widget */}
            <div className="p-4 bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 text-white flex items-center justify-between shadow-xl relative overflow-hidden">
              <div className="absolute -right-8 -top-8 w-24 h-24 bg-white/10 rounded-full blur-xl pointer-events-none" />
              
              <div className="flex items-center gap-3 relative z-10">
                <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-inner">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-black text-sm leading-tight flex items-center gap-1.5">
                    DealWear AI Support{' '}
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  </h3>
                  <p className="text-[11px] text-white/80">Trợ lý CSKH 24/7 & Hỗ trợ Ticket</p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Đóng hộp chat"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-xl hover:bg-white/20 transition-colors text-white/90 relative z-10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sub-Header Tabs */}
            <div className="flex border-b border-surface-800 bg-surface-900/80 p-1.5 gap-1">
              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 ${
                  activeTab === 'chat'
                    ? 'bg-gradient-to-r from-brand-500/20 to-purple-500/20 text-brand-300 border border-brand-500/40 shadow-sm'
                    : 'text-surface-400 hover:text-surface-200'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Chat Với AI 24/7
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('ticket')}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 ${
                  activeTab === 'ticket'
                    ? 'bg-gradient-to-r from-brand-500/20 to-purple-500/20 text-brand-300 border border-brand-500/40 shadow-sm'
                    : 'text-surface-400 hover:text-surface-200'
                }`}
              >
                <Ticket className="w-3.5 h-3.5" />
                Gửi Vé Hỗ Trợ
              </button>
            </div>

            {/* TAB 1: Chat với AI CSKH 24/7 */}
            {activeTab === 'chat' && (
              <div className="flex-1 flex flex-col min-h-0 bg-surface-950/80">
                <div className="flex-1 p-4 overflow-y-auto custom-scrollbar space-y-3">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      {msg.sender === 'ai' && (
                        <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-brand-500 to-indigo-600 text-white flex items-center justify-center shrink-0 mt-1 shadow-md">
                          <Bot className="w-4 h-4" />
                        </div>
                      )}
                      <div
                        className={`max-w-[82%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                          msg.sender === 'user'
                            ? 'bg-gradient-to-r from-brand-600 to-indigo-600 text-white rounded-br-none shadow-lg'
                            : 'bg-surface-900/90 text-surface-100 border border-surface-800 rounded-bl-none shadow-md'
                        }`}
                      >
                        {msg.text}
                      </div>
                      {msg.sender === 'user' && (
                        <div className="w-7 h-7 rounded-xl bg-surface-800 text-surface-300 flex items-center justify-center shrink-0 mt-1 border border-surface-700">
                          <User className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                  ))}

                  {loading && (
                    <div className="flex gap-2.5 items-center text-brand-400 text-xs py-2 animate-pulse">
                      <div className="w-7 h-7 rounded-xl bg-brand-500/20 text-brand-400 flex items-center justify-center">
                        <Bot className="w-4 h-4 animate-spin" />
                      </div>
                      AI đang soạn câu trả lời...
                    </div>
                  )}
                </div>

                {/* Quick Action Chips */}
                <div className="px-3 py-2 border-t border-surface-800/80 bg-surface-900/40 flex items-center gap-1.5 overflow-x-auto custom-scrollbar">
                  {quickQuestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSendChat(q)}
                      className="px-2.5 py-1 text-[11px] font-medium bg-surface-800 hover:bg-brand-500/20 text-surface-300 hover:text-brand-300 rounded-full whitespace-nowrap border border-surface-700/60 transition shrink-0 hover:border-brand-500/40"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                {/* Input Chat */}
                <div className="p-3 border-t border-surface-800/80 bg-surface-900/90 flex items-center gap-2">
                <label htmlFor="ai-chat-input" className="sr-only">Nhắn tin cho AI</label>
                  <input
                    id="ai-chat-input"
                    type="text"
                    value={inputQuery}
                    onChange={(e) => setInputQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                    placeholder="Hỏi AI về mã giảm giá hoặc sản phẩm..."
                    aria-label="Nhắn tin cho AI"
                    className="flex-1 bg-surface-800 text-surface-100 placeholder-surface-500 text-xs px-3.5 py-2.5 rounded-xl border border-surface-700 focus:outline-none focus:border-brand-500 transition"
                  />
                  <button
                    type="button"
                    aria-label="Gửi tin nhắn"
                    onClick={() => handleSendChat()}
                    disabled={loading || !inputQuery.trim()}
                    className="p-2.5 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 disabled:opacity-50 text-white rounded-xl transition shadow-lg"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* TAB 2: Gửi Ticket Hỗ Trợ */}
            {activeTab === 'ticket' && (
              <form onSubmit={handleCreateTicket} className="flex-1 p-4 flex flex-col justify-between overflow-y-auto custom-scrollbar bg-surface-950/80">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-brand-400 text-xs font-bold">
                    <HelpCircle className="w-4 h-4" />
                    Tạo Yêu Cầu Hỗ Trợ Trực Tiếp Cho Admin
                  </div>

                  {ticketSuccess && (
                    <div className="p-3 bg-emerald-500/15 border border-emerald-500/40 rounded-2xl text-emerald-300 text-xs flex items-center gap-2 shadow-lg">
                      <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-400" />
                      Gửi vé hỗ trợ thành công! Admin sẽ phản hồi trong 24h.
                    </div>
                  )}

                  <div>
                    <label htmlFor="ticket-subject" className="block text-[11px] font-bold text-surface-300 mb-1">Chủ đề hỗ trợ *</label>
                    <input
                      id="ticket-subject"
                      type="text"
                      required
                      value={ticketSubject}
                      onChange={(e) => setTicketSubject(e.target.value)}
                      placeholder="VD: Không dán được mã giảm giá Shopee"
                      className="w-full bg-surface-900 text-surface-100 text-xs px-3.5 py-2.5 rounded-xl border border-surface-800 focus:border-brand-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="ticket-category" className="block text-[11px] font-bold text-surface-300 mb-1">Danh mục *</label>
                    <select
                      id="ticket-category"
                      value={ticketCategory}
                      onChange={(e) => setTicketCategory(e.target.value)}
                      className="w-full bg-surface-900 text-surface-100 text-xs px-3.5 py-2.5 rounded-xl border border-surface-800 focus:border-brand-500 focus:outline-none"
                    >
                      <option value="VOUCHER">Lỗi mã giảm giá / Voucher</option>
                      <option value="ACCOUNT">Tài khoản & Đăng nhập</option>
                      <option value="TECHNICAL">Lỗi kỹ thuật Web</option>
                      <option value="FEEDBACK">Góp ý hệ thống</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="ticket-message" className="block text-[11px] font-bold text-surface-300 mb-1">Nội dung chi tiết *</label>
                    <textarea
                      id="ticket-message"
                      required
                      rows={4}
                      value={ticketMessage}
                      onChange={(e) => setTicketMessage(e.target.value)}
                      placeholder="Mô tả cụ thể sự cố bạn gặp phải..."
                      className="w-full bg-surface-900 text-surface-100 text-xs px-3.5 py-2.5 rounded-xl border border-surface-800 focus:border-brand-500 focus:outline-none resize-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-4 w-full py-3 bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 hover:from-brand-600 hover:to-purple-500 text-white font-black text-xs rounded-xl shadow-xl transition flex items-center justify-center gap-2"
                >
                  <MessageSquarePlus className="w-4 h-4" />
                  Gửi Yêu Cầu Hỗ Trợ
                </button>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-2xl bg-gradient-to-r from-brand-500 via-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-2xl hover:shadow-brand-500/30 transition relative border border-white/20 group"
      >
        <Bot className="w-7 h-7 group-hover:rotate-12 transition-transform" />
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full ring-4 ring-surface-950 flex items-center justify-center">
          <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
        </span>
      </motion.button>
    </div>
  );
}
