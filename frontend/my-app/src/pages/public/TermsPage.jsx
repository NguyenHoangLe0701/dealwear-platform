/**
 * TermsPage — Điều khoản sử dụng DealWear.
 */
import { Shield, FileText, AlertTriangle, Lock, Scale, Clock } from 'lucide-react';

import { useTheme } from '../../store/ThemeContext';
import logoDarkUrl from '../../assets/logo DW-04.png';
import logoLightUrl from '../../assets/logo DW-05.png';

export default function TermsPage() {
  const { themeMode } = useTheme();

  const savedSettingsStr = localStorage.getItem('dealwear_general_settings:v1') || localStorage.getItem('dealwear_general_settings');
  const generalSettings = (() => {
    const defaults = {
      email: 'dealwearaffiliate@gmail.com',
      phone: '0969581049',
      address: 'UTH Cơ sở 3, Quận 12, TP.HCM',
      workingHours: '8:00 - 22:00'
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

  const SECTIONS = [
    {
      id: 'gioi-thieu',
      icon: FileText,
      color: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200/80 dark:border-blue-800/40 text-blue-600 dark:text-blue-400',
      title: '1. Giới thiệu',
      content: [
        'Chào mừng bạn đến với DealWear ("Nền tảng"). Bằng việc truy cập và sử dụng Nền tảng, bạn đồng ý tuân thủ và chịu ràng buộc bởi các điều khoản và điều kiện sau đây.',
        'DealWear là nền tảng tổng hợp ưu đãi sản phẩm từ các đối tác affiliate, bao gồm nhưng không giới hạn Shopee, Lazada và các sàn thương mại điện tử khác.',
        'Chúng tôi có quyền sửa đổi các điều khoản này bất kỳ lúc nào. Phiên bản cập nhật sẽ được đăng tải trên Nền tảng.',
      ],
    },
    {
      id: 'tai-khoan',
      icon: Lock,
      color: 'bg-purple-50 dark:bg-purple-950/40 border-purple-200/80 dark:border-purple-800/40 text-purple-600 dark:text-purple-400',
      title: '2. Tài khoản người dùng',
      content: [
        'Để sử dụng một số tính năng của Nền tảng, bạn có thể cần tạo tài khoản. Bạn chịu trách nhiệm bảo mật thông tin tài khoản.',
        'Bạn cam kết cung cấp thông tin chính xác, đầy đủ và cập nhật khi đăng ký tài khoản.',
        'DealWear có quyền tạm khóa hoặc xóa tài khoản vi phạm điều khoản sử dụng.',
      ],
    },
    {
      id: 'su-dung',
      icon: Scale,
      color: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200/80 dark:border-emerald-800/40 text-emerald-600 dark:text-emerald-400',
      title: '3. Quy định sử dụng',
      content: [
        'Bạn đồng ý sử dụng Nền tảng chỉ cho các mục đích hợp pháp và không vi phạm quyền lợi của bên thứ ba.',
        'Nghiêm cấm: sử dụng bot, scraper, hoặc công cụ tự động để truy cập Nền tảng; sao chép, phân phối nội dung; can thiệp vào hoạt động bình thường.',
        'DealWear không chịu trách nhiệm về chất lượng sản phẩm từ đối tác affiliate. Mọi khiếu nại liên quan đến sản phẩm sẽ được xử lý theo chính sách của đối tác.',
      ],
    },
    {
      id: 'quyen-rieng-tu',
      icon: Shield,
      color: 'bg-cyan-50 dark:bg-cyan-950/40 border-cyan-200/80 dark:border-cyan-800/40 text-cyan-600 dark:text-cyan-400',
      title: '4. Quyền riêng tư & Bảo mật',
      content: [
        'Chúng tôi cam kết bảo vệ thông tin cá nhân của bạn theo Chính sách Bảo mật của DealWear.',
        'Thông tin thu thập bao gồm: thông tin đăng ký, lịch sử duyệt web, dữ liệu giao dịch, và thông tin thiết bị.',
        'Dữ liệu được mã hóa SSL/TLS và lưu trữ trên hệ thống bảo mật cao. Chúng tôi không bán hoặc chia sẻ dữ liệu cá nhân cho bên thứ ba.',
      ],
    },
    {
      id: 'so-huu-tri-tue',
      icon: FileText,
      color: 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200/80 dark:border-indigo-800/40 text-indigo-600 dark:text-indigo-400',
      title: '5. Sở hữu trí tuệ',
      content: [
        'Toàn bộ nội dung trên Nền tảng bao gồm logo, thiết kế, văn bản, hình ảnh, mã nguồn đều thuộc quyền sở hữu trí tuệ của DealWear.',
        'Nghiêm cấm sao chép, sửa đổi, phân phối hoặc sử dụng nội dung Nền tảng cho mục đích thương mại mà không có sự đồng ý bằng văn bản.',
      ],
    },
    {
      id: 'gioi-han',
      icon: AlertTriangle,
      color: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200/80 dark:border-amber-800/40 text-amber-600 dark:text-amber-400',
      title: '6. Giới hạn trách nhiệm',
      content: [
        'DealWear cung cấp Nền tảng "nguyên trạng" mà không đưa ra bất kỳ bảo đảm nào, dù rõ ràng hay ngụ ý.',
        'Chúng tôi không chịu trách nhiệm về bất kỳ tổn thất trực tiếp hoặc gián tiếp nào phát sinh từ việc sử dụng Nền tảng.',
        'Giá cả và ưu đãi hiển thị trên DealWear có thể thay đổi tùy theo chính sách của đối tác mà không cần thông báo trước.',
      ],
    },
    {
      id: 'lien-he',
      icon: Clock,
      color: 'bg-teal-50 dark:bg-teal-950/40 border-teal-200/80 dark:border-teal-800/40 text-teal-600 dark:text-teal-400',
      title: '7. Liên hệ',
      content: [
        'Nếu bạn có bất kỳ câu hỏi nào về Điều khoản sử dụng, vui lòng liên hệ chúng tôi qua:',
        `Email: ${generalSettings.email} | Liên hệ: ${generalSettings.phone}`,
        `Địa chỉ: ${generalSettings.address || 'TP. Hồ Chí Minh, Việt Nam'}`,
      ],
    },
  ];

  return (
    <div className="bg-white dark:bg-surface-900 min-h-dvh">
      {/* Hero */}
      <section className="relative overflow-hidden bg-linear-to-br from-gray-900 via-gray-800 to-gray-900 pt-12 pb-20 lg:pt-16 lg:pb-28">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-brand-500/20 rounded-full blur-[100px]" />
        </div>
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm text-brand-300 text-sm font-medium mb-6 hero-slide-up">
            <Scale className="w-4 h-4" />
            Pháp lý
          </div>
          <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6 hero-slide-up" style={{ animationDelay: '0.1s' }}>
            Điều khoản <span className="bg-linear-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">sử dụng</span>
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto hero-slide-up" style={{ animationDelay: '0.2s' }}>
            Cập nhật lần cuối: 01/04/2026. Vui lòng đọc kỹ trước khi sử dụng dịch vụ của chúng tôi.
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-16 lg:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* TOC */}
          <div className="mb-12 p-6 bg-gray-50 dark:bg-surface-800 rounded-2xl border border-gray-100 dark:border-surface-800">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-4">Mục lục</h3>
            <nav className="grid sm:grid-cols-2 gap-2">
              {SECTIONS.map((s) => (
                <a key={s.id} href={`#${s.id}`} className="flex items-center gap-2 text-sm text-gray-600 dark:text-surface-300 hover:text-brand-600 transition-colors py-1.5">
                  <s.icon className="w-4 h-4 text-brand-400" />
                  {s.title}
                </a>
              ))}
            </nav>
          </div>

          {/* Sections */}
          <div className="space-y-12">
            {SECTIONS.map((section) => {
              const Icon = section.icon;
              return (
                <div key={section.id} id={section.id} className="scroll-mt-24">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-10 h-10 rounded-xl ${section.color} border flex items-center justify-center shrink-0`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h2 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white">{section.title}</h2>
                  </div>
                  <div className="pl-[52px] space-y-3">
                    {section.content.map((para) => (
                      <p key={para} className="text-gray-600 dark:text-surface-300 leading-relaxed">{para}</p>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer note */}
          <div className="mt-16 p-6 bg-brand-50 dark:bg-brand-900/10 rounded-2xl border border-brand-100 dark:border-brand-900/20 text-center flex flex-col items-center justify-center">
            <img loading="lazy"
              src={themeMode === 'dark' ? logoDarkUrl : logoLightUrl}
              alt="DealWear Logo"
              className="w-8 h-8 object-contain mb-3 drop-shadow-sm"
            />
            <p className="text-sm text-gray-600 dark:text-surface-300">
              Bằng việc tiếp tục sử dụng DealWear, bạn xác nhận đã đọc và đồng ý với các điều khoản trên.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
