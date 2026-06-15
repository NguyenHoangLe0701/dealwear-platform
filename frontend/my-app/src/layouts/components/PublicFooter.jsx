/**
 * PublicFooter — Professional footer for the public site.
 * Features: site info, links, social icons, newsletter.
 */
import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import logoDark from '../../assets/logo DW-04.png';

// Custom social icons (lucide-react doesn't ship brand icons)
function FacebookIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />
    </svg>
  );
}
FacebookIcon.propTypes = {
  className: PropTypes.string,
};
function InstagramIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}
InstagramIcon.propTypes = {
  className: PropTypes.string,
};
function YoutubeIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M22.54 6.42a2.78 2.78 0 00-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 00-1.94 2A29 29 0 001 11.75a29 29 0 00.46 5.33A2.78 2.78 0 003.4 19.1c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 001.94-2 29 29 0 00.46-5.33 29 29 0 00-.46-5.35zM9.75 15.02V8.48l5.75 3.27-5.75 3.27z" />
    </svg>
  );
}
YoutubeIcon.propTypes = {
  className: PropTypes.string,
};
function XIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}
XIcon.propTypes = {
  className: PropTypes.string,
};

const FOOTER_LINKS = {
  'Sản phẩm': [
    { label: 'Shops', path: '/shops' },
    { label: 'Secondhand', path: '/secondhand' },
    { label: 'Thời trang', path: '/products?category=Thời+trang' },
    { label: 'Điện tử', path: '/products?category=Điện+tử' },
    { label: 'Mỹ phẩm', path: '/products?category=Mỹ+phẩm' },
    { label: 'Phụ kiện', path: '/products?category=Phụ+kiện' },
    { label: 'Gia dụng', path: '/products?category=Gia+dụng' },
  ],
  'Hỗ trợ': [
    { label: 'Hướng dẫn mua hàng', path: '/shopping-guide' },
    { label: 'Chính sách đổi trả', path: '/return-policy' },
    { label: 'Câu hỏi thường gặp', path: '/faq' },
    { label: 'Liên hệ', path: '/contact' },
  ],
  'Về chúng tôi': [
    { label: 'Giới thiệu', path: '/about' },
    { label: 'Blog', path: '/blog' },
    { label: 'Cơ hội nghề nghiệp', path: '/careers' },
    { label: 'Điều khoản sử dụng', path: '/terms' },
  ],
};

const SOCIAL_LINKS = [
  { icon: FacebookIcon, href: '#', label: 'Facebook' },
  { icon: InstagramIcon, href: '#', label: 'Instagram' },
  { icon: XIcon, href: '#', label: 'Twitter' },
  { icon: YoutubeIcon, href: '#', label: 'YouTube' },
];

export default function PublicFooter() {
  const [generalSettings, setGeneralSettings] = useState({
    sitename: 'DealWear',
    bio: 'Nền tảng mua sắm thông minh với hàng ngàn sản phẩm chất lượng từ các thương hiệu hàng đầu. Giá tốt nhất, giao hàng nhanh chóng.',
    email: 'support@dealwear.vn',
    phone: '0969581049'
  });

  useEffect(() => {
    const saved = localStorage.getItem('dealwear_general_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setGeneralSettings(prev => ({ ...prev, ...parsed }));
      } catch (e) {
        // ignore
      }
    }
  }, []);

  return (
    <footer className="bg-gray-900 text-gray-400 dark:text-surface-500">
      {/* Newsletter Section */}
      <div className="border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="text-center lg:text-left">
              <h3 className="text-xl font-bold text-white mb-2">
                Nhận deals độc quyền
              </h3>
              <p className="text-gray-400 dark:text-surface-500 text-sm">
                Đăng ký nhận thông báo ưu đãi mới nhất, giảm giá đến 70%
              </p>
            </div>
            <div className="flex w-full max-w-md gap-3">
              <input
                type="email"
                placeholder="Email của bạn..."
                className="flex-1 px-5 py-3 bg-gray-800 border border-gray-700 text-white placeholder:text-gray-500 dark:text-surface-400 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all"
              />
              <button className="px-6 py-3 bg-gradient-to-r from-brand-500 to-brand-600 text-white font-semibold rounded-xl shadow-lg shadow-brand-500/25 hover:shadow-brand-500/40 transition-all hover:-translate-y-0.5 flex items-center gap-2">
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Đăng ký</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-4 lg:col-span-2">
            <Link to="/" className="inline-flex items-center gap-3 group mb-6">
              <img 
                src={logoDark} 
                alt="DealWear Logo" 
                className="h-[60px] w-auto object-contain drop-shadow-sm transition-all duration-300 group-hover:scale-110"
              />
              <div className="flex flex-col justify-center pt-1">
                <span className="text-[20px] font-black tracking-tight leading-none text-white">
                  {generalSettings.sitename}
                </span>
                <span className="text-[11px] font-bold uppercase tracking-widest mt-1 text-brand-500">
                  Deals tốt nhất
                </span>
              </div>
            </Link>
            <p className="text-gray-400 dark:text-surface-500 text-sm leading-relaxed mb-6 max-w-sm">
              {generalSettings.bio}
            </p>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-brand-400" />
                <span>{generalSettings.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-brand-400" />
                <span>{generalSettings.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-brand-400" />
                <span>TP. Hồ Chí Minh, Việt Nam</span>
              </div>
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(FOOTER_LINKS).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-white font-semibold text-sm mb-4">{title}</h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.path}
                      className="text-sm text-gray-400 dark:text-surface-500 hover:text-brand-400 transition-colors duration-300"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-gray-500 dark:text-surface-400">
              © 2026 {generalSettings.sitename}. All rights reserved. Powered by Shopee Affiliate.
            </p>
            <div className="flex items-center gap-3">
              {SOCIAL_LINKS.map(({ icon, href, label }) => {
                const Icon = icon;
                return (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    className="w-9 h-9 bg-gray-800 hover:bg-brand-600 rounded-lg flex items-center justify-center text-gray-400 dark:text-surface-500 hover:text-white transition-all duration-300 hover:-translate-y-1"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
