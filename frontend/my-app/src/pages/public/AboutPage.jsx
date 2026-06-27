/**
 * AboutPage — Giới thiệu về DealWear.
 */
import { Link } from 'react-router-dom';
import {
  Target, Eye, Heart, Users, ShoppingBag,
  ArrowRight, Star, Globe,
  Shield, Rocket,
} from 'lucide-react';


import avatarHoangLe from '../../assets/avatar_hoangle.jpg';

const STATS = [
  { value: '50,000+', label: 'Khách hàng', icon: Users },
  { value: '10,000+', label: 'Sản phẩm', icon: ShoppingBag },
  { value: '99.5%', label: 'Hài lòng', icon: Star },
  { value: '24/7', label: 'Hỗ trợ', icon: Shield },
];

const VALUES = [
  { icon: Target, title: 'Chất lượng hàng đầu', desc: 'Mỗi sản phẩm đều được chọn lọc kỹ càng, đảm bảo chính hãng.', gradient: 'from-blue-500 to-cyan-500' },
  { icon: Heart, title: 'Khách hàng là trung tâm', desc: 'Mọi quyết định đều hướng đến trải nghiệm và sự hài lòng tối đa.', gradient: 'from-rose-500 to-pink-500' },
  { icon: Rocket, title: 'Đổi mới không ngừng', desc: 'Ứng dụng công nghệ AI và dữ liệu lớn để mang đến deals tốt nhất.', gradient: 'from-amber-500 to-orange-500' },
  { icon: Globe, title: 'Minh bạch & Uy tín', desc: 'Cam kết minh bạch trong mọi giao dịch, giá cả rõ ràng.', gradient: 'from-emerald-500 to-teal-500' },
];

const TIMELINE = [
  { year: '04/2026', title: 'Hoàn thiện Web MVP', desc: 'Ra mắt nền tảng web cơ bản, tích hợp hệ thống quản trị và dữ liệu Shopee Affiliate.' },
  { year: '06/2026', title: 'Thử nghiệm & Tối ưu', desc: 'Vận hành thử nghiệm với nhóm người dùng nhỏ để thu thập phản hồi và tối ưu hóa trải nghiệm.' },
  { year: '09/2026', title: 'Ra mắt Mobile App', desc: 'Tung ra phiên bản ứng dụng di động trên iOS & Android, chính thức tiếp cận thị trường rộng lớn.' },
  { year: '2027', title: 'Tăng trưởng & Doanh thu', desc: 'Mở rộng hệ sinh thái đối tác, tối ưu hóa nguồn thu và trở thành ứng dụng săn deals hàng đầu.' },
];

const TEAM = [
  { name: 'Nguyễn Hoàng Lê', role: 'Founder & CEO', gradient: 'from-brand-500 to-purple-500', image: avatarHoangLe },
  { name: 'Lê Nguyễn Duy Cường', role: 'CTO', gradient: 'from-cyan-500 to-blue-500' },
  { name: 'Trần Ngô Phương Nga', role: 'Head of Marketing', gradient: 'from-rose-500 to-pink-500' },
  { name: 'Đặng Trương Tuấn Anh', role: 'Lead Developer', gradient: 'from-amber-500 to-orange-500' },
];

export default function AboutPage() {
  return (
    <div className="bg-white dark:bg-surface-900">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 pt-12 pb-20 lg:pt-16 lg:pb-32">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-brand-500/20 rounded-full blur-[100px]" />
          <div className="absolute -bottom-32 -left-32 w-[400px] h-[400px] bg-purple-500/15 rounded-full blur-[100px]" />
        </div>
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-6 hero-slide-up">
            <span className="h-px w-8 bg-brand-400" />
            <span className="text-brand-300 text-xs font-bold tracking-[0.25em] uppercase">Về DealWear</span>
            <span className="h-px w-8 bg-brand-400" />
          </div>
          <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6 hero-slide-up" style={{ animationDelay: '0.1s' }}>
            Mua sắm thông minh,{' '}
            <span className="bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">tiết kiệm hơn</span>
          </h1>
          <p className="text-lg lg:text-xl text-gray-400 max-w-3xl mx-auto mb-10 hero-slide-up" style={{ animationDelay: '0.2s' }}>
            DealWear là nền tảng tổng hợp ưu đãi hàng đầu Việt Nam, giúp bạn tìm kiếm và mua sắm sản phẩm chất lượng với giá tốt nhất.
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 max-w-3xl mx-auto hero-slide-up" style={{ animationDelay: '0.3s' }}>
            {STATS.map(({ value, label, icon }) => {
              const Icon = icon;
              return (
                <div key={label} className="p-4 lg:p-5 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10">
                  <Icon className="w-6 h-6 text-brand-400 mx-auto mb-2" />
                  <div className="text-2xl lg:text-3xl font-bold text-white">{value}</div>
                  <div className="text-sm text-gray-400 mt-1">{label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
            <div className="group p-8 lg:p-10 bg-brand-50 dark:bg-surface-800 rounded-3xl border border-brand-100 dark:border-surface-700 hover:shadow-2xl hover:shadow-brand-500/10 transition-all duration-500">
              <div className="w-14 h-14 bg-gradient-to-br from-brand-500 to-brand-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-brand-500/25 group-hover:scale-110 transition-transform duration-300">
                <Target className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-4">Sứ mệnh</h2>
              <p className="text-gray-600 dark:text-surface-300 leading-relaxed text-lg">
                Kết nối người tiêu dùng Việt Nam với những sản phẩm chất lượng nhất, giá tốt nhất thông qua nền tảng công nghệ thông minh.
              </p>
            </div>
            <div className="group p-8 lg:p-10 bg-purple-50 dark:bg-surface-800 rounded-3xl border border-purple-100 dark:border-surface-700 hover:shadow-2xl hover:shadow-purple-500/10 transition-all duration-500">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-purple-500/25 group-hover:scale-110 transition-transform duration-300">
                <Eye className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-4">Tầm nhìn</h2>
              <p className="text-gray-600 dark:text-surface-300 leading-relaxed text-lg">
                Trở thành nền tảng mua sắm affiliate #1 tại Đông Nam Á, phục vụ 1 triệu khách hàng đến năm 2028.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16 lg:py-24 bg-gray-50 dark:bg-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-3">
              <span className="h-px w-8 bg-brand-500" />
              <span className="text-brand-600 dark:text-brand-400 text-xs font-bold tracking-[0.25em] uppercase">Giá trị cốt lõi</span>
              <span className="h-px w-8 bg-brand-500" />
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-3">Những giá trị chúng tôi theo đuổi</h2>
            <p className="text-gray-500 dark:text-surface-400 max-w-2xl mx-auto">Mỗi giá trị cốt lõi đều định hình cách chúng tôi xây dựng sản phẩm</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {VALUES.map((val) => {
              const Icon = val.icon;
              return (
                <div key={val.title} className="group p-6 lg:p-8 bg-white dark:bg-surface-900 rounded-2xl border border-gray-100 dark:border-surface-800 hover:border-brand-200 hover:shadow-xl hover:shadow-brand-500/5 transition-all duration-500 hover:-translate-y-2 text-center">
                  <div className={`w-14 h-14 mx-auto mb-5 bg-gradient-to-br ${val.gradient} rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{val.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-surface-400 leading-relaxed">{val.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-16 lg:py-24 bg-white dark:bg-surface-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <div className="flex items-center justify-center gap-3 mb-3">
              <span className="h-px w-8 bg-brand-500" />
              <span className="text-brand-600 dark:text-brand-400 text-xs font-bold tracking-[0.25em] uppercase">Hành trình</span>
              <span className="h-px w-8 bg-brand-500" />
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-3">Hành trình phát triển</h2>
          </div>
          <div className="relative">
            <div className="absolute left-6 lg:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-brand-500 via-purple-500 to-pink-500 -translate-x-1/2" />
            <div className="space-y-12">
              {TIMELINE.map((item, i) => (
                <div key={item.year} className={`relative flex items-start gap-6 lg:gap-12 ${i % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'}`}>
                  <div className="absolute left-6 lg:left-1/2 w-4 h-4 bg-brand-500 rounded-full border-4 border-white shadow-lg shadow-brand-500/30 -translate-x-1/2 z-10" />
                  <div className={`ml-14 lg:ml-0 lg:w-[calc(50%-2rem)] ${i % 2 === 0 ? 'lg:text-right lg:pr-8' : 'lg:text-left lg:pl-8'}`}>
                    <span className="inline-block px-3 py-1 bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 text-sm font-bold rounded-full mb-2">{item.year}</span>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{item.title}</h3>
                    <p className="text-gray-500 dark:text-surface-400">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-16 lg:py-24 bg-gray-50 dark:bg-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-3">
              <span className="h-px w-8 bg-brand-500" />
              <span className="text-brand-600 dark:text-brand-400 text-xs font-bold tracking-[0.25em] uppercase">Đội ngũ</span>
              <span className="h-px w-8 bg-brand-500" />
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-3">Đội ngũ của chúng tôi</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {TEAM.map((member) => (
              <div key={member.name} className="group text-center">
                <div className={`
                  w-28 h-28 lg:w-32 lg:h-32 mx-auto mb-4 
                  bg-gradient-to-br ${member.gradient} 
                  rounded-[2rem] overflow-hidden flex items-center justify-center 
                  shadow-xl shadow-gray-200/50 relative
                  group-hover:scale-[1.05] group-hover:shadow-2xl group-hover:shadow-gray-300/50 
                  transition-all duration-500 ring-4 ring-white
                `}>
                  {member.image ? (
                    <img loading="lazy" src={member.image} alt={member.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-3xl lg:text-4xl font-bold text-white drop-shadow-sm">
                      {member.name.split(' ').pop()?.[0]}
                    </span>
                  )}
                  {/* Subtle overlay for better consistency */}
                  <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-brand-600 transition-colors">{member.name}</h3>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-1">{member.role}</p>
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
            Cùng DealWear <span className="bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">mua sắm thông minh</span>
          </h2>
          <p className="text-lg text-gray-400 mb-10 max-w-2xl mx-auto">Khám phá hàng ngàn sản phẩm chất lượng với giá ưu đãi tốt nhất.</p>
          <Link to="/products" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-brand-500 to-brand-600 text-white font-bold rounded-2xl shadow-2xl shadow-brand-500/30 transition-all duration-300 hover:-translate-y-1 group">
            Khám phá sản phẩm
            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>
    </div>
  );
}
