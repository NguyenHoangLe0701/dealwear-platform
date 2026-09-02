/**
 * ContactPage — Trang Liên hệ phong cách Premium, tối ưu thẩm mỹ & UX/UI.
 */
import { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import {
  Mail, Phone, MapPin, Clock, Send, MessageCircle,
  CheckCircle, ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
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

  const [formData, setFormData] = useState({ name: '', email: '', topic: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cooldownLeft, setCooldownLeft] = useState(0);
  const [submitError, setSubmitError] = useState('');

  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || cooldownLeft > 0) return;
    const { name, email, topic, message } = formData;
    setIsSubmitting(true);
    setSubmitError('');
    try {
      // 1. Gửi qua endpoint public contact email
      await api.post('/notifications/public/contact', { name, email, topic, message }).catch(() => {});
      
      // 2. Tạo Ticket lưu vào Database PostgreSQL
      await api.post('/notifications/support/tickets', {
        subject: `[Liên Hệ - ${name}]: ${topic}`,
        category: 'GENERAL',
        priority: 'MEDIUM',
        message: `Từ: ${name} (${email})\nChủ đề: ${topic}\n\nNội dung: ${message}`
      });
    } catch (err) {
      const status = err?.response?.status;
      const msg = err?.response?.data?.message;
      if (status === 429) {
        setSubmitError(msg || 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng chờ trước khi gửi lại.');
      } else if (status === 400) {
        setSubmitError(msg || 'Bạn đã đạt giới hạn vé hỗ trợ đang mở. Vui lòng chờ Admin xử lý vé cũ.');
      } else {
        setSubmitError('Không thể gửi yêu cầu hỗ trợ. Vui lòng thử lại sau.');
      }
      setIsSubmitting(false);
      return;
    }
    
    setSubmitted(true);
    setIsSubmitting(false);
    setFormData({ name: '', email: '', topic: '', message: '' });

    // Cooldown 30 giây — ngăn spam gửi liên tục
    let seconds = 30;
    setCooldownLeft(seconds);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      seconds -= 1;
      setCooldownLeft(seconds);
      if (seconds <= 0) {
        if (timerRef.current) clearInterval(timerRef.current);
        setSubmitted(false);
      }
    }, 1000);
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

      {/* ── MAIN CONTENT (FORM + EXTRA INFO) ── */}
      <section className="py-12 lg:py-20 bg-gray-50/50 dark:bg-surface-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">

            {/* ── LEFT: MAIN FORM (7 COLS) ── */}
            <div className="lg:col-span-7 bg-white dark:bg-surface-800/80 backdrop-blur-xl rounded-[2.5rem] border border-gray-100 dark:border-surface-700/80 shadow-2xl shadow-gray-900/10 dark:shadow-none overflow-hidden h-fit self-start">
              {/* Form Header */}
              <div className="px-8 py-6 lg:px-10 lg:py-8 border-b border-gray-100 dark:border-surface-700/80 bg-linear-to-r from-gray-50/50 to-white dark:from-surface-800 dark:to-surface-800/50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-950/40 border border-brand-200/80 dark:border-brand-800/40 flex items-center justify-center text-brand-600 dark:text-brand-400 shrink-0">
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

                    <div className="pt-2">
                      {submitError && (
                        <div className="mb-3 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm font-medium flex items-start gap-2">
                          <span className="mt-0.5 shrink-0">⚠️</span>
                          <span>{submitError}</span>
                        </div>
                      )}
                      <button
                        type="submit"
                        disabled={isSubmitting || cooldownLeft > 0}
                        className="w-full flex items-center justify-center gap-3 px-8 py-5 bg-linear-to-r from-brand-500 via-brand-600 to-cyan-500 hover:from-brand-600 hover:via-brand-700 hover:to-cyan-600 text-white font-black rounded-2xl shadow-xl shadow-brand-500/25 transition duration-300 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed group text-base"
                      >
                        {(() => {
                          if (isSubmitting) {
                            return <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />;
                          }
                          if (cooldownLeft > 0) {
                            return (
                              <>
                                <Send className="w-5 h-5 opacity-60" />
                                Chờ {cooldownLeft}s trước khi gửi lại
                              </>
                            );
                          }
                          return (
                            <>
                              <Send className="w-5 h-5 group-hover:scale-110 transition-transform" /> 
                              Gửi yêu cầu hỗ trợ
                            </>
                          );
                        })()}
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
