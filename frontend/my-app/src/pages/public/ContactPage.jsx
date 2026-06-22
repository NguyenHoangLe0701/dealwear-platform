/**
 * ContactPage — Liên hệ DealWear.
 */
import { useState } from 'react';
import PropTypes from 'prop-types';
import {
  Mail, Phone, MapPin, Clock, Send, MessageCircle,
  CheckCircle, ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import { useTheme } from '../../store/ThemeContext';
import logoDarkUrl from '../../assets/logo DW-04.png';
import logoLightUrl from '../../assets/logo DW-05.png';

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
  'Hỏi về sản phẩm',
  'Vấn đề đơn hàng',
  'Yêu cầu đổi trả',
  'Hợp tác kinh doanh',
  'Báo lỗi website',
  'Góp ý / Khác',
];

export default function ContactPage() {
  const { themeMode } = useTheme();
  
  const savedSettingsStr = localStorage.getItem('dealwear_general_settings');
  const generalSettings = savedSettingsStr ? JSON.parse(savedSettingsStr) : {
    email: 'support@dealwear.vn',
    phone: '0969581049',
    address: 'UTH Cơ sở 3, Quận 12, TP.HCM',
    workingHours: '8:00 - 22:00'
  };

  const CONTACT_INFO = [
    {
      icon: Mail,
      title: 'Email',
      value: generalSettings.email,
      desc: 'Phản hồi trong 24h',
      href: `mailto:${generalSettings.email}`,
      gradient: 'from-blue-500 to-cyan-500',
    },
    {
      icon: Phone,
      title: 'Liên hệ',
      value: generalSettings.phone,
      desc: 'Thứ 2 - Thứ 7, 8h - 22h',
      href: `tel:${generalSettings.phone.replace(/[^0-9+]/g, '')}`,
      gradient: 'from-emerald-500 to-teal-500',
    },
    {
      icon: MapPin,
      title: 'Văn phòng',
      value: (generalSettings.address || 'UTH Cơ sở 3, Quận 12, TP.HCM').split(',')[0] || 'Văn phòng DealWear',
      desc: (generalSettings.address || 'UTH Cơ sở 3, Quận 12, TP.HCM').split(',').slice(1).join(',').trim() || 'Việt Nam',
      href: 'https://www.google.com/maps',
      gradient: 'from-amber-500 to-orange-500',
    },
    {
      icon: Clock,
      title: 'Giờ làm việc',
      value: generalSettings.workingHours || '8:00 - 22:00',
      desc: 'Thứ 2 - Thứ 7 (CN nghỉ)',
      href: '/contact',
      gradient: 'from-purple-500 to-violet-500',
    },
  ];

  const [formData, setFormData] = useState({ name: '', email: '', topic: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, email, topic, message } = formData;
    
    setIsSubmitting(true);

    try {
      // 1. Send email to admin system via secure public endpoint
      await api.post('/notifications/public/contact', {
        name,
        email,
        topic,
        message
      });
    } catch (err) {
      console.error('Không thể gửi email hệ thống, nhưng khiếu nại vẫn được lưu cục bộ.', err);
    }
    
    // 2. Save to admin complaints locally
    const newComplaint = { id: Date.now(), name, email, topic, message, date: new Date().toISOString(), read: false };
    const complaints = JSON.parse(localStorage.getItem('dealwear_complaints') || '[]');
    localStorage.setItem('dealwear_complaints', JSON.stringify([newComplaint, ...complaints]));
    globalThis.dispatchEvent(new Event('complaint_added'));

    setSubmitted(true);
    setIsSubmitting(false);
    setTimeout(() => setSubmitted(false), 5000);
    setFormData({ name: '', email: '', topic: '', message: '' });
  };

  return (
    <div className="bg-white dark:bg-surface-900 min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 pt-12 pb-20 lg:pt-16 lg:pb-28">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-brand-500/20 rounded-full blur-[100px]" />
          <div className="absolute -bottom-32 -left-32 w-[400px] h-[400px] bg-purple-500/15 rounded-full blur-[100px]" />
        </div>
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm text-brand-300 text-sm font-medium mb-6 hero-slide-up">
            <MessageCircle className="w-4 h-4" />
            Liên hệ
          </div>
          <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6 hero-slide-up" style={{ animationDelay: '0.1s' }}>
            Chúng tôi luôn <span className="bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">lắng nghe</span>
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto hero-slide-up" style={{ animationDelay: '0.2s' }}>
            Có câu hỏi hay cần hỗ trợ? Đội ngũ DealWear sẵn sàng giúp đỡ bạn mọi lúc.
          </p>
        </div>
      </section>

      {/* Contact Info Cards */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {CONTACT_INFO.map((info, i) => {
              const Icon = info.icon;
              return (
                <a key={info.title} href={info.href} className="group p-6 bg-white dark:bg-surface-900 rounded-2xl border border-gray-100 dark:border-surface-800 hover:border-brand-200 hover:shadow-xl transition-all duration-500 hover:-translate-y-2 text-center">
                  <div className={`w-14 h-14 mx-auto mb-4 bg-gradient-to-br ${info.gradient} rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-1">{info.title}</h3>
                  <div className="text-lg font-bold text-gray-900 dark:text-white mb-1">{info.value}</div>
                  <p className="text-xs text-gray-400">{info.desc}</p>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact Form + Map */}
      <section className="py-16 lg:py-24 bg-gray-50 dark:bg-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Form */}
            <div className="bg-white dark:bg-surface-900 rounded-3xl border border-gray-100 dark:border-surface-800 p-8 lg:p-10 shadow-lg">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 bg-gradient-to-br from-brand-500 to-brand-600 rounded-xl flex items-center justify-center">
                  <Send className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Gửi tin nhắn</h2>
                  <p className="text-sm text-gray-400">Chúng tôi sẽ phản hồi trong 24h</p>
                </div>
              </div>

              {submitted ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-emerald-500" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Gửi thành công!</h3>
                  <p className="text-gray-500 dark:text-surface-400">Cảm ơn bạn đã liên hệ. Chúng tôi sẽ phản hồi sớm nhất có thể.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="nameInput" className="block text-sm font-semibold text-gray-700 dark:text-surface-200 mb-2">Họ và tên *</label>
                      <input
                        id="nameInput"
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Nguyễn Văn A"
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-surface-800 border border-gray-200 dark:border-surface-700 rounded-xl text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all"
                      />
                    </div>
                    <div>
                      <label htmlFor="emailInput" className="block text-sm font-semibold text-gray-700 dark:text-surface-200 mb-2">Email *</label>
                      <input
                        id="emailInput"
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="email@example.com"
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-surface-800 border border-gray-200 dark:border-surface-700 rounded-xl text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="topicInput" className="block text-sm font-semibold text-gray-700 dark:text-surface-200 mb-2">Chủ đề *</label>
                    <select
                      id="topicInput"
                      name="topic"
                      required
                      value={formData.topic}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-surface-800 border border-gray-200 dark:border-surface-700 rounded-xl text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all"
                    >
                      <option value="">Chọn chủ đề</option>
                      {SUPPORT_TOPICS.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="messageInput" className="block text-sm font-semibold text-gray-700 dark:text-surface-200 mb-2">Nội dung *</label>
                    <textarea
                      id="messageInput"
                      name="message"
                      required
                      rows={5}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Mô tả chi tiết vấn đề hoặc câu hỏi của bạn..."
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-surface-800 border border-gray-200 dark:border-surface-700 rounded-xl text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto px-8 py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:shadow-[0_0_30px_rgba(16,185,129,0.4)] flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        Gửi tin nhắn <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* Right Side - Additional Info */}
            <div className="space-y-6">
              {/* Real Google Map */}
              <div className="bg-white dark:bg-surface-900 rounded-3xl overflow-hidden shadow-xl border border-gray-100 dark:border-surface-800 h-64 lg:h-80 relative group">
                  <iframe 
                  title="Google Map Location"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3918.4749216172674!2d106.61553537583648!3d10.851445757805193!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752b2a11844fb9%3A0xbed3d5f0a6d6e0fe!2zVHLGsOG7nW5nIMSQ4bqhaSBI4buNYyBHaWFvIFRow7RuZyBW4bqtbiBU4bqjaSBUaMOgbmggUGjhu5EgSOG7kyBDaMOtIE1pbmggKFVUSCkgLSBDxqEgc-G7nyAz!5e0!3m2!1svi!2s!4v1714223600000!5m2!1svi!2s" 
                  className="w-full h-full grayscale-[0.2] contrast-[1.1] opacity-90 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700"
                  style={{ border: 0 }} 
                  allowFullScreen="" 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
                <div className="absolute bottom-4 left-4 right-4 p-4 bg-gray-900/80 backdrop-blur-md rounded-2xl border border-white/10 translate-y-20 group-hover:translate-y-0 transition-transform duration-500">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
                      <MapPin className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <h4 className="text-white font-bold text-sm">DealWear HQ</h4>
                      <p className="text-gray-400 text-[10px]">UTH Cơ sở 3, Quận 12, TP.HCM</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Social & Quick Links */}
              <div className="bg-white dark:bg-surface-900 rounded-3xl border border-gray-100 dark:border-surface-800 p-8">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Kết nối với chúng tôi</h3>
                <p className="text-sm text-gray-500 dark:text-surface-400 mb-6">Theo dõi DealWear trên mạng xã hội để cập nhật deals mới nhất</p>
                <div className="grid grid-cols-2 gap-3">
                  <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/30 rounded-xl transition-colors">
                    <FacebookIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <span className="text-sm font-semibold text-blue-700 dark:text-blue-400">Facebook</span>
                  </a>
                  <a href="https://zalo.me" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 bg-sky-50 hover:bg-sky-100 dark:bg-sky-900/20 dark:hover:bg-sky-900/30 rounded-xl transition-colors">
                    <MessageCircle className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                    <span className="text-sm font-semibold text-sky-700 dark:text-sky-400">Zalo OA</span>
                  </a>
                  <a href="mailto:support@dealwear.vn" className="flex items-center gap-3 p-3 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-900/20 dark:hover:bg-emerald-900/30 rounded-xl transition-colors">
                    <Mail className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">Email</span>
                  </a>
                  <a href="tel:0969581049" className="flex items-center gap-3 p-3 bg-amber-50 hover:bg-amber-100 dark:bg-amber-900/20 dark:hover:bg-amber-900/30 rounded-xl transition-colors">
                    <Phone className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    <span className="text-sm font-semibold text-amber-700 dark:text-amber-400">Liên hệ</span>
                  </a>
                </div>
              </div>

              {/* FAQ shortcut */}
              <div className="bg-brand-50 dark:bg-surface-800 rounded-3xl border border-brand-100 dark:border-surface-700 p-8">
                <img 
                  src={themeMode === 'dark' ? logoDarkUrl : logoLightUrl} 
                  alt="DealWear Logo" 
                  className="w-10 h-10 object-contain mb-4 drop-shadow-sm" 
                />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Câu hỏi thường gặp</h3>
                <p className="text-sm text-gray-500 dark:text-surface-400 mb-4">Có thể bạn sẽ tìm thấy câu trả lời nhanh hơn tại trang FAQ</p>
                <Link to="/faq" className="inline-flex items-center gap-2 text-brand-600 font-semibold text-sm hover:text-brand-700 transition-colors group">
                  Xem FAQ
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
