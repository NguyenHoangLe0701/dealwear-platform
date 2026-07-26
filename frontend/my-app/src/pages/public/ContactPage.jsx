/**
 * ContactPage — Trang Liên hệ phong cách Premium, tối ưu thẩm mỹ & UX/UI.
 */
import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  Mail, Phone, MapPin, Clock, Send, MessageCircle,
  CheckCircle, ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';

// Custom social icons
function FacebookIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />
    </svg>
  );
}
FacebookIcon.propTypes = { className: PropTypes.string };

function ZaloIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15H9v-2h2v2zm4-4H9V7h6v6z" />
    </svg>
  );
}
ZaloIcon.propTypes = { className: PropTypes.string };

const SUPPORT_TOPICS = [
  'Hỏi về thông tin sản phẩm',
  'Hỗ trợ đơn hàng & vận chuyển',
  'Yêu cầu đổi trả & bảo hành',
  'Hợp tác kinh doanh & Đại lý',
  'Báo cáo lỗi website / Ứng dụng',
  'Góp ý & Các vấn đề khác',
];

const INPUT_CLS = 'w-full px-5 py-4 bg-gray-50/80 dark:bg-surface-800 border border-gray-200 dark:border-surface-700 rounded-2xl text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition duration-300 shadow-sm';

export default function ContactPage() {
  const savedSettingsStr = localStorage.getItem('dealwear_general_settings:v1');
  const gs = savedSettingsStr ? JSON.parse(savedSettingsStr) : {
    email: 'support@dealwear.vn',
    phone: '0969 581 049',
    address: 'UTH Cơ sở 3, Quận 12, TP.HCM',
    workingHours: '8:00 - 22:00',
  };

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

  const [formData, setFormData] = useState({ name: '', email: '', topic: '', message: '', websiteHoneypot: '' });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    const lastSubmit = localStorage.getItem('dealwear_contact_last_submit');
    if (lastSubmit) {
      const elapsed = Math.floor((Date.now() - parseInt(lastSubmit, 10)) / 1000);
      if (elapsed < 60) {
        setCooldown(60 - elapsed);
      }
    }
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cooldown > 0) {
      toast.error(`Vui lòng đợi ${cooldown} giây trước khi gửi yêu cầu mới để tránh gửi lặp lại.`);
      return;
    }
    const { name, email, topic, message, websiteHoneypot } = formData;
    setIsSubmitting(true);
    try {
      await api.post('/products/support/tickets', {
        customerName: name,
        customerEmail: email,
        topic,
        message,
        websiteHoneypot: websiteHoneypot || ''
      });
    } catch (err) {
      console.warn('Real support ticket API failed or offline, falling back to notification API & localStorage:', err);
      try {
        await api.post('/notifications/public/contact', { name, email, topic, message });
      } catch (e) {
        console.error('Contact email error:', e);
      }
    }
    const newComplaint = { id: Date.now(), name, email, topic, message, date: new Date().toISOString(), read: false };
    const complaints = JSON.parse(localStorage.getItem('dealwear_complaints:v1') || '[]');
    localStorage.setItem('dealwear_complaints:v1', JSON.stringify([newComplaint, ...complaints]));
    globalThis.dispatchEvent(new Event('complaint_added'));
    
    localStorage.setItem('dealwear_contact_last_submit', Date.now().toString());
    setCooldown(60);
    setSubmitted(true);
    setIsSubmitting(false);
    setTimeout(() => setSubmitted(false), 6000);
    setFormData({ name: '', email: '', topic: '', message: '', websiteHoneypot: '' });
  };

  return (
    <div className="bg-white dark:bg-surface-900 min-h-dvh selection:bg-brand-500/20 selection:text-brand-600 dark:selection:text-brand-400">

      {/* ── HERO BANNER ── */}
      <section className="relative overflow-hidden bg-linear-to-br from-gray-950 via-gray-900 to-gray-950 pt-16 pb-32 lg:pt-20 lg:pb-44">
        {/* Background glow effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-brand-600/15 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan-600/15 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-purple-600/15 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Section label */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <span className="h-px w-10 bg-linear-to-r from-transparent to-brand-400" />
            <span className="text-brand-300 text-xs font-black tracking-[0.3em] uppercase">
              Liên hệ với chúng tôi
            </span>
            <span className="h-px w-10 bg-linear-to-l from-transparent to-brand-400" />
          </div>

          {/* Main Title */}
          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black text-white leading-tight tracking-tight mb-6">
            Chúng tôi luôn ở đây để{' '}
            <span className="block bg-linear-to-r from-brand-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent pb-2">
              lắng nghe bạn
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg lg:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
            Bạn có câu hỏi, đề xuất hay cần hỗ trợ kỹ thuật? Đội ngũ chuyên gia của DealWear 
            luôn sẵn sàng đồng hành cùng bạn trên mỗi chặng đường.
          </p>
        </div>
      </section>

      {/* ── FLOATING CONTACT INFO CARDS ── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 lg:-mt-24 relative z-20 mb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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
                className={`group flex flex-col items-center text-center p-7 rounded-3xl bg-white dark:bg-surface-800 border ${info.border} shadow-xl shadow-gray-900/5 dark:shadow-none hover:shadow-2xl ${info.glow} transition duration-500 hover:-translate-y-2`}
              >
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-5 ${info.bg} border ${info.border} group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500 shadow-md shadow-gray-900/5`}>
                  <Icon className={`w-6 h-6 ${info.color}`} />
                </div>
                <span className="text-[11px] font-black text-gray-400 dark:text-surface-400 uppercase tracking-widest mb-1.5">{info.title}</span>
                <span className="text-lg font-bold text-gray-900 dark:text-white leading-snug mb-1 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">{info.value}</span>
                <span className="text-xs text-gray-500 dark:text-surface-400">{info.sub}</span>
              </Wrapper>
            );
          })}
        </div>
      </section>

      {/* ── MAIN CONTENT (FORM + EXTRA INFO) ── */}
      <section className="py-12 lg:py-20 bg-gray-50/50 dark:bg-surface-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">

            {/* ── LEFT: MAIN FORM (7 COLS) ── */}
            <div className="lg:col-span-7 bg-white dark:bg-surface-800/80 backdrop-blur-xl rounded-[2.5rem] border border-gray-100 dark:border-surface-700/80 shadow-2xl shadow-gray-900/10 dark:shadow-none overflow-hidden h-fit self-start">
              {/* Form Header */}
              <div className="px-8 py-6 lg:px-10 lg:py-8 border-b border-gray-100 dark:border-surface-700/80 bg-linear-to-r from-gray-50/50 to-white dark:from-surface-800 dark:to-surface-800/50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-linear-to-br from-brand-500 via-brand-600 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg shadow-brand-500/30 text-white shrink-0">
                    <Send className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Gửi tin nhắn cho chúng tôi</h2>
                    <p className="text-xs text-gray-500 dark:text-surface-400 mt-1">Đội ngũ hỗ trợ sẽ phản hồi trực tiếp qua Email trong vòng 24 giờ</p>
                  </div>
                </div>
              </div>

              {/* Form Body */}
              <div className="p-8 lg:p-10">
                {submitted ? (
                  <div className="text-center py-16 animate-fade-in">
                    <div className="w-24 h-24 bg-emerald-50 dark:bg-emerald-950/40 rounded-full flex items-center justify-center mx-auto mb-6 ring-8 ring-emerald-100 dark:ring-emerald-900/30">
                      <CheckCircle className="w-12 h-12 text-emerald-500 transition-transform duration-500 ease-out" style={{ transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)' }} />
                    </div>
                    <h3 className="text-3xl font-black text-gray-900 dark:text-white mb-3">Gửi tin nhắn thành công!</h3>
                    <p className="text-gray-600 dark:text-surface-300 max-w-md mx-auto text-base leading-relaxed mb-8">
                      Cảm ơn bạn đã liên hệ với DealWear. Yêu cầu của bạn đã được chuyển đến bộ phận chuyên trách. Chúng tôi sẽ phản hồi sớm nhất có thể.
                    </p>
                    <button type="button" 
                      onClick={() => setSubmitted(false)} 
                      className="inline-flex items-center gap-2 px-8 py-3.5 bg-gray-100 hover:bg-gray-200 dark:bg-surface-700 dark:hover:bg-surface-600 text-gray-800 dark:text-surface-200 font-bold rounded-2xl transition duration-200 text-sm"
                    >
                      Gửi tin nhắn khác
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid sm:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="nameInput" className="block text-xs font-bold text-gray-700 dark:text-surface-200 uppercase tracking-widest mb-2.5">
                          Họ và tên <span className="text-rose-500">*</span>
                        </label>
                        <input id="nameInput" type="text" name="name" required value={formData.name} onChange={handleChange} placeholder="Nguyễn Văn A" className={INPUT_CLS} />
                      </div>
                      <div>
                        <label htmlFor="emailInput" className="block text-xs font-bold text-gray-700 dark:text-surface-200 uppercase tracking-widest mb-2.5">
                          Email liên hệ <span className="text-rose-500">*</span>
                        </label>
                        <input id="emailInput" type="email" name="email" required value={formData.email} onChange={handleChange} placeholder="email@example.com" className={INPUT_CLS} />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="topicInput" className="block text-xs font-bold text-gray-700 dark:text-surface-200 uppercase tracking-widest mb-2.5">
                        Chủ đề cần hỗ trợ <span className="text-rose-500">*</span>
                      </label>
                      <select id="topicInput" name="topic" required value={formData.topic} onChange={handleChange} className={INPUT_CLS}>
                        <option value="">-- Chọn chủ đề phù hợp nhất --</option>
                        {SUPPORT_TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="messageInput" className="block text-xs font-bold text-gray-700 dark:text-surface-200 uppercase tracking-widest mb-2.5">
                        Nội dung chi tiết <span className="text-rose-500">*</span>
                      </label>
                      <textarea id="messageInput" name="message" required rows={6} value={formData.message} onChange={handleChange} placeholder="Vui lòng mô tả chi tiết vấn đề, đơn hàng hoặc câu hỏi của bạn để chúng tôi có thể hỗ trợ nhanh chóng nhất..." className={`${INPUT_CLS} resize-none`} />
                    </div>

                    {/* Anti-spam Honeypot Field (invisible to normal users, traps bots) */}
                    <input
                      type="text"
                      name="websiteHoneypot"
                      value={formData.websiteHoneypot || ''}
                      onChange={handleChange}
                      style={{ display: 'none' }}
                      tabIndex={-1}
                      autoComplete="off"
                    />

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={isSubmitting || cooldown > 0}
                        className="w-full flex items-center justify-center gap-3 px-8 py-5 bg-linear-to-r from-brand-500 via-brand-600 to-cyan-500 hover:from-brand-600 hover:via-brand-700 hover:to-cyan-600 text-white font-black rounded-2xl shadow-xl shadow-brand-500/25 transition duration-300 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed group text-base"
                      >
                        {isSubmitting ? (
                          <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : cooldown > 0 ? (
                          <>
                            <Clock className="w-5 h-5 animate-pulse" />
                            Vui lòng đợi ({cooldown}s)
                          </>
                        ) : (
                          <>
                            <Send className="w-5 h-5 group-hover:scale-110 transition-transform" /> 
                            Gửi yêu cầu hỗ trợ
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* ── RIGHT: MAP & QUICK CHANNELS (5 COLS) ── */}
            <div className="lg:col-span-5 space-y-6 flex flex-col justify-between">
              
              {/* Google Map Container */}
              <div className="rounded-[2.5rem] overflow-hidden border border-gray-100 dark:border-surface-700/80 shadow-2xl shadow-gray-900/10 dark:shadow-none relative group h-72 sm:h-80 lg:h-72">
                <iframe
                  title="Google Map Location"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3918.4749216172674!2d106.61553537583648!3d10.851445757805193!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752b2a11844fb9%3A0xbed3d5f0a6d6e0fe!2zVHLGsOG7nW5nIMSQ4bqhaSBI4buNYyBHaWFvIFRow7RuZyBW4bqtbiBU4bqjaSBUaMOgbmggUGjhu5EgSOG7kyBDaMOtIE1pbmggKFVUSCkgLSBDxqEgc-G7nyAz!5e0!3m2!1svi!2s!4v1714223600000!5m2!1svi!2s"
                  className="w-full h-full grayscale-[0.2] contrast-105 group-hover:grayscale-0 transition duration-700"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  sandbox="allow-scripts allow-same-origin"
                />
                {/* Overlay Info Card */}
                <div className="absolute bottom-4 left-4 right-4 p-4 bg-gray-900/90 backdrop-blur-md rounded-3xl border border-white/10 shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 bg-brand-500 rounded-2xl flex items-center justify-center shrink-0 shadow-md shadow-brand-500/30">
                      <MapPin className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-white font-bold text-sm leading-tight mb-0.5">Trụ sở DealWear Việt Nam</p>
                      <p className="text-gray-400 text-[11px] leading-snug">ĐH Giao Thông Vận Tải (UTH) Cơ sở 3, Q.12, TP.HCM</p>
                    </div>
                  </div>
                </div>
              </div>


              {/* FAQ Section Card */}
              <div className="bg-white dark:bg-surface-800 border border-gray-200/80 dark:border-surface-700/80 rounded-3xl p-7 shadow-xl shadow-gray-900/5 hover:border-brand-500/40 transition duration-300">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-brand-500/10 dark:bg-brand-500/20 border border-brand-500/20 flex items-center justify-center text-brand-600 dark:text-brand-400 shrink-0">
                    <MessageCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white leading-tight">Câu Hỏi Thường Gặp (FAQ)</h3>
                    <p className="text-xs text-gray-500 dark:text-surface-400 mt-0.5">Tổng hợp giải đáp thắc mắc săn deal & voucher</p>
                  </div>
                </div>

                <p className="text-xs text-gray-600 dark:text-surface-300 leading-relaxed mb-6">
                  Bạn cần tìm hiểu cách sao chép mã giảm giá, cách xử lý mã hết hạn hoặc chính sách giao hàng từ các đối tác?
                </p>

                <Link 
                  to="/faq" 
                  className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-5 bg-gray-100 hover:bg-gray-200 dark:bg-surface-700 dark:hover:bg-surface-600 text-gray-900 dark:text-surface-100 font-bold text-xs rounded-2xl transition duration-200 group"
                >
                  Xem câu hỏi thường gặp
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

              {/* Dedicated Support Center Card */}
              <div className="bg-white dark:bg-surface-800 border border-gray-200/80 dark:border-surface-700/80 rounded-3xl p-7 shadow-xl shadow-gray-900/5 hover:border-indigo-500/40 transition duration-300">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 dark:bg-indigo-500/20 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                    <MessageCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white leading-tight">Trung Tâm Hỗ Trợ & CSKH 24/7</h3>
                    <p className="text-xs text-gray-500 dark:text-surface-400 mt-0.5">AI Chatbot 24/7 & Tạo vé hỗ trợ Ticket cho Admin</p>
                  </div>
                </div>

                <p className="text-xs text-gray-600 dark:text-surface-300 leading-relaxed mb-6">
                  Trò chuyện tức thì với Trợ lý AI CSKH để giải đáp vấn đề hoặc gửi yêu cầu hỗ trợ trực tiếp đến đội ngũ quản trị DealWear.
                </p>

                <Link
                  to="/support"
                  className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-5 bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs rounded-2xl shadow-lg shadow-brand-500/20 transition duration-200 group"
                >
                  Truy Cập Trung Tâm Hỗ Trợ
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
