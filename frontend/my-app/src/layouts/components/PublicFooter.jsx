/**
 * PublicFooter — Professional footer for the public site.
 * Features: site info, links, social icons, newsletter.
 */
import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';
import logoDark from '../../assets/logo DW-04.png';
import api from '../../services/api';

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
    { label: 'Tất cả sản phẩm', path: '/products' },
    { label: 'Thương hiệu & Shop', path: '/shops' },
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
    { label: 'Trang chủ', path: '/' },
    { label: 'Thương hiệu', path: '/shops' },
    { label: 'Về chúng tôi', path: '/about' },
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
  const [generalSettings, setGeneralSettings] = useState(() => {
    const defaults = {
      sitename: 'DealWear',
      bio: 'Sàn thương mại điện tử chuyên cung cấp thời trang chính hãng, đa dạng mẫu mã với chất lượng được đảm bảo.',
      email: 'dealwearaffiliate@gmail.com',
      phone: '0969581049'
    };
    try {
      const saved = localStorage.getItem('dealwear_general_settings:v1') || localStorage.getItem('dealwear_general_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed.email || parsed.email === 'support@dealwear.vn' || parsed.email === 'dealwearaffilate@gmail.com') {
          parsed.email = 'dealwearaffiliate@gmail.com';
        }
        return { ...defaults, ...parsed };
      }
    } catch {
      // ignore
    }
    return defaults;
  });

  useEffect(() => {
    const fetchGeneral = async () => {
      try {
        const res = await api.get('/auth/system-settings/general');
        if (res.data) {
          const data = res.data;
          if (!data.email || data.email === 'support@dealwear.vn' || data.email === 'dealwearaffilate@gmail.com') {
            data.email = 'dealwearaffiliate@gmail.com';
          }
          setGeneralSettings(data);
          localStorage.setItem('dealwear_general_settings:v1', JSON.stringify(data));
        }
      } catch {
        // ignore
      }
    };
    fetchGeneral();

    const handleStorage = () => {
      try {
        const saved = localStorage.getItem('dealwear_general_settings:v1') || localStorage.getItem('dealwear_general_settings');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (!parsed.email || parsed.email === 'support@dealwear.vn' || parsed.email === 'dealwearaffilate@gmail.com') {
            parsed.email = 'dealwearaffiliate@gmail.com';
          }
          setGeneralSettings((prev) => ({ ...prev, ...parsed }));
        }
      } catch {
        // ignore
      }
    };
    globalThis.addEventListener('storage', handleStorage);
    return () => globalThis.removeEventListener('storage', handleStorage);
  }, []);

  return (
    <footer className="bg-gray-900 text-white/70 border-t border-gray-200 dark:border-surface-800">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-4 lg:col-span-2">
            <Link 
              to="/" 
              className="inline-flex items-center gap-3 group mb-6"
            >
              <img loading="lazy" 
                src={logoDark} 
                alt="DealWear Logo" 
                className="h-[60px] w-auto object-contain drop-shadow-sm transition duration-300 group-hover:scale-110"
              />
              <div className="flex flex-col justify-center pt-1">
                <span className="text-[20px] font-black tracking-tight leading-none text-white">
                  {generalSettings.sitename}
                </span>
                <span className="text-[11px] font-bold uppercase tracking-widest mt-1 text-brand-500">
                  DEALS TỐT NHẤT
                </span>
              </div>
            </Link>
            <p className="text-white/80 text-sm leading-relaxed mb-6 max-w-sm">
              {generalSettings.bio}
            </p>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-brand-400 shrink-0" />
                <a href={`mailto:${generalSettings.email}`} className="hover:text-brand-400 transition-colors">
                  {generalSettings.email}
                </a>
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
                      className="text-sm text-white/70 hover:text-white transition-colors duration-300"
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
            <p className="text-xs text-white/50">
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
                    className="w-9 h-9 bg-gray-800 hover:bg-brand-600 rounded-lg flex items-center justify-center text-gray-400 dark:text-surface-500 hover:text-white transition duration-300 hover:-translate-y-1"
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
