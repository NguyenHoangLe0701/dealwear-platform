/**
 * CareersPage — Cơ hội nghề nghiệp tại DealWear.
 */

import {
  Briefcase, MapPin, Clock, ArrowRight, Users,
  Heart, Rocket, Coffee, Gift,
  Monitor, ChevronRight, Star,
} from 'lucide-react';


const BENEFITS = [
  { icon: Coffee, title: 'Môi trường tuyệt vời', desc: 'Văn phòng hiện đại, năng động, sáng tạo', gradient: 'from-amber-500 to-orange-500' },
  { icon: Heart, title: 'Chế độ hấp dẫn', desc: 'Lương cạnh tranh, thưởng KPI, review 2 lần/năm', gradient: 'from-rose-500 to-pink-500' },
  { icon: Monitor, title: 'Công nghệ hiện đại', desc: 'Làm việc với React, Spring Boot, AI/ML', gradient: 'from-blue-500 to-cyan-500' },
  { icon: Rocket, title: 'Phát triển nhanh', desc: 'Mentorship 1-1, training, hội thảo tech', gradient: 'from-emerald-500 to-teal-500' },
  { icon: Users, title: 'Team trẻ & năng động', desc: 'Độ tuổi trung bình 26, văn hóa mở', gradient: 'from-purple-500 to-violet-500' },
  { icon: Gift, title: 'Phúc lợi đa dạng', desc: 'Bảo hiểm, du lịch, team building, gym', gradient: 'from-indigo-500 to-blue-500' },
];

const POSITIONS = [
  {
    id: 1, title: 'Senior Frontend Developer', team: 'Engineering',
    location: 'TP. HCM', type: 'Full-time', level: 'Senior',
    desc: 'Xây dựng và phát triển giao diện web hiện đại với React, NextJS.',
    tags: ['React', 'TypeScript', 'TailwindCSS'],
    hot: true,
  },
  {
    id: 2, title: 'Backend Developer (Java/Spring)', team: 'Engineering',
    location: 'TP. HCM', type: 'Full-time', level: 'Mid-Senior',
    desc: 'Phát triển hệ thống microservices với Spring Boot, PostgreSQL.',
    tags: ['Java', 'Spring Boot', 'PostgreSQL'],
    hot: true,
  },
  {
    id: 3, title: 'UI/UX Designer', team: 'Design',
    location: 'TP. HCM / Remote', type: 'Full-time', level: 'Mid',
    desc: 'Thiết kế trải nghiệm người dùng cho nền tảng e-commerce.',
    tags: ['Figma', 'Design System', 'Prototyping'],
    hot: false,
  },
  {
    id: 4, title: 'Digital Marketing Specialist', team: 'Marketing',
    location: 'TP. HCM', type: 'Full-time', level: 'Junior-Mid',
    desc: 'Phát triển chiến lược marketing đa kênh, SEO/SEM, content.',
    tags: ['SEO', 'Google Ads', 'Content Marketing'],
    hot: false,
  },
  {
    id: 5, title: 'Data Analyst', team: 'Data',
    location: 'TP. HCM / Remote', type: 'Full-time', level: 'Mid',
    desc: 'Phân tích dữ liệu kinh doanh, đề xuất chiến lược tăng trưởng.',
    tags: ['Python', 'SQL', 'Power BI'],
    hot: false,
  },
];

export default function CareersPage() {
  return (
    <div className="bg-white dark:bg-surface-900 min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 pt-12 pb-20 lg:pt-16 lg:pb-28">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-brand-500/20 rounded-full blur-[100px]" />
          <div className="absolute -bottom-32 -left-32 w-[400px] h-[400px] bg-purple-500/15 rounded-full blur-[100px]" />
        </div>
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-6 hero-slide-up">
            <span className="h-px w-8 bg-brand-400" />
            <span className="text-brand-300 text-xs font-bold tracking-[0.25em] uppercase">Tuyển dụng</span>
            <span className="h-px w-8 bg-brand-400" />
          </div>
          <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6 hero-slide-up" style={{ animationDelay: '0.1s' }}>
            Cùng xây dựng <span className="bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">tương lai</span>
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-8 hero-slide-up" style={{ animationDelay: '0.2s' }}>
            Gia nhập DealWear — nơi bạn được phát triển, sáng tạo và tạo ra ảnh hưởng thực sự trong lĩnh vực e-commerce
          </p>
          <div className="flex items-center justify-center gap-6 text-sm text-gray-400 hero-slide-up" style={{ animationDelay: '0.3s' }}>
            <span className="flex items-center gap-2"><Users className="w-4 h-4 text-brand-400" /> 30+ thành viên</span>
            <span className="flex items-center gap-2"><MapPin className="w-4 h-4 text-brand-400" /> TP. Hồ Chí Minh</span>
            <span className="flex items-center gap-2"><Briefcase className="w-4 h-4 text-brand-400" /> 5 vị trí đang tuyển</span>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 lg:py-24 bg-gray-50 dark:bg-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-3">
              <span className="h-px w-8 bg-brand-500" />
              <span className="text-brand-600 dark:text-brand-400 text-xs font-bold tracking-[0.25em] uppercase">Tại sao chọn DealWear?</span>
              <span className="h-px w-8 bg-brand-500" />
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-3">Quyền lợi khi gia nhập</h2>
            <p className="text-gray-500 dark:text-surface-400 max-w-2xl mx-auto">Chúng tôi tin rằng nhân viên hạnh phúc sẽ tạo ra sản phẩm tuyệt vời</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {BENEFITS.map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.title} className="group p-6 bg-white dark:bg-surface-900 rounded-2xl border border-gray-100 dark:border-surface-800 hover:border-brand-200 hover:shadow-xl hover:shadow-brand-500/5 transition-all duration-500 hover:-translate-y-1">
                  <div className={`w-12 h-12 bg-gradient-to-br ${b.gradient} rounded-xl flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{b.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-surface-400">{b.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Open Positions */}
      <section className="py-16 lg:py-24 bg-white dark:bg-surface-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-3">
              <span className="h-px w-8 bg-brand-500" />
              <span className="text-brand-600 dark:text-brand-400 text-xs font-bold tracking-[0.25em] uppercase">Vị trí đang tuyển</span>
              <span className="h-px w-8 bg-brand-500" />
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-3">Tìm vị trí phù hợp với bạn</h2>
          </div>
          <div className="space-y-4">
            {POSITIONS.map((pos) => (
              <div key={pos.id} className="group p-6 bg-white dark:bg-surface-900 rounded-2xl border border-gray-100 dark:border-surface-800 hover:border-brand-200 hover:shadow-lg transition-all duration-300 cursor-pointer">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-brand-600 transition-colors">{pos.title}</h3>
                      {pos.hot && (
                        <span className="px-2 py-0.5 bg-red-50 text-red-500 text-xs font-bold rounded-full flex items-center gap-1">
                          <Star className="w-3 h-3 fill-current" /> HOT
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 dark:text-surface-400 mb-3">{pos.desc}</p>
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      {pos.tags.map((tag) => (
                        <span key={tag} className="px-2.5 py-1 bg-gray-100 dark:bg-surface-700 text-gray-600 dark:text-surface-300 text-xs font-medium rounded-lg">{tag}</span>
                      ))}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" />{pos.team}</span>
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{pos.location}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{pos.type}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-brand-600 font-semibold text-sm group-hover:gap-3 transition-all">
                    Ứng tuyển <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 lg:py-24 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-20 -right-20 w-[400px] h-[400px] bg-brand-500/15 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-5xl font-bold text-white mb-6">
            Không tìm thấy vị trí phù hợp?
          </h2>
          <p className="text-lg text-gray-400 mb-10 max-w-2xl mx-auto">
            Gửi CV của bạn và chúng tôi sẽ liên hệ khi có vị trí phù hợp.
          </p>
          <a href="mailto:careers@dealwear.vn" className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-brand-500 to-brand-600 text-white font-bold rounded-2xl shadow-2xl shadow-brand-500/30 transition-all duration-300 hover:-translate-y-1 group">
            Gửi CV ngay
            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </a>
        </div>
      </section>
    </div>
  );
}
