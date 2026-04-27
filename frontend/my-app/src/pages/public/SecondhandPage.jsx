/**
 * SecondhandPage — Redesigned for maximum "Premium & Luxury" feel.
 * Featuring the new vintage fashion background and enhanced contrast.
 */
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  Recycle, ShieldCheck, Sparkles, ShoppingBag, 
  ChevronRight, MessageCircle, Star, Award,
  CheckCircle2, Gem, Clock, ArrowUpRight
} from 'lucide-react';
import { useProducts } from '../../store/ProductContext';
import { formatCurrency } from '../../utils/formatters';
import secondhandBg from '../../assets/secondhand_bg.png';

export default function SecondhandPage() {
  const { getFilteredProducts } = useProducts();
  
  const products = useMemo(
    () => getFilteredProducts({ type: 'secondhand', sort: 'newest' }),
    [getFilteredProducts]
  );

  return (
    <div className="min-h-screen bg-[#fcfcf9]">
      {/* ──── Cinematic Hero Section ──── */}
      <section className="relative h-[80vh] min-h-[600px] flex items-center justify-center overflow-hidden">
        {/* Background with parallax-like overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src={secondhandBg} 
            alt="Luxury Vintage" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0a1a14]/90 via-[#0a1a14]/70 to-[#fcfcf9]" />
        </div>

        {/* Floating Decorative Elements */}
        <div className="absolute inset-0 z-1 pointer-events-none">
          <div className="absolute top-1/4 left-10 w-64 h-64 bg-emerald-500/20 rounded-full blur-[100px]" />
          <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-amber-500/15 rounded-full blur-[120px]" />
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-md text-emerald-400 text-xs font-black tracking-[0.2em] uppercase mb-8 animate-fade-in">
            <Recycle className="w-4 h-4" />
            Selection Secondhand
          </div>
          
          <h1 className="text-5xl lg:text-8xl font-black text-white mb-8 tracking-tighter leading-[0.9] animate-slide-up">
            DI SẢN <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-amber-200 to-emerald-400">THỜI TRANG</span><br/>
            TRONG TẦM TAY
          </h1>
          
          <p className="text-lg lg:text-xl text-gray-300 max-w-2xl mx-auto mb-12 font-medium leading-relaxed animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Nơi những món đồ hiệu tìm thấy cuộc đời thứ hai. 
            Kiểm duyệt khắt khe, chất lượng chuẩn mực, phong cách không bao giờ lỗi thời.
          </p>
          
          <div className="flex flex-wrap justify-center gap-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
             <a href="#listing" className="group relative px-8 py-4 bg-emerald-600 text-white font-bold rounded-2xl overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-emerald-900/40">
                <span className="relative z-10 flex items-center gap-2">
                  Khám phá ngay
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity" />
             </a>
             <Link to="/about" className="px-8 py-4 bg-white/5 border border-white/20 backdrop-blur-md text-white font-bold rounded-2xl hover:bg-white/10 transition-all">
                Quy trình kiểm duyệt
             </Link>
          </div>
        </div>
      </section>

      {/* ──── USP Grid (Under Hero) ──── */}
      <section className="relative z-20 -mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
           {[
             { icon: ShieldCheck, title: 'Auth Verified', desc: 'Kiểm định 100%', color: 'emerald' },
             { icon: Gem, title: 'Mint Condition', desc: 'Độ mới từ 95%', color: 'amber' },
             { icon: Clock, title: 'Fast Delivery', desc: 'Giao hỏa tốc 2h', color: 'blue' },
             { icon: Award, title: 'Elite Sourcing', desc: 'Nguồn hàng uy tín', color: 'purple' },
           ].map((item, i) => (
             <div key={i} className="group bg-white p-6 rounded-[2rem] shadow-xl shadow-gray-200/50 border border-gray-100 hover:border-emerald-500/30 transition-all hover:-translate-y-2">
                <div className={`w-12 h-12 rounded-2xl bg-${item.color}-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                   <item.icon className={`w-6 h-6 text-${item.color}-500`} />
                </div>
                <h4 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-1">{item.title}</h4>
                <p className="text-xs text-gray-500 font-medium">{item.desc}</p>
             </div>
           ))}
        </div>
      </section>

      {/* ──── Main Listing ──── */}
      <section id="listing" className="py-24 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div className="max-w-xl">
              <h2 className="text-4xl lg:text-5xl font-black text-gray-900 mb-4 tracking-tighter">
                DANH MỤC <span className="text-emerald-600 italic">TUYỂN CHỌN</span>
              </h2>
              <p className="text-gray-500 text-lg">
                Mỗi sản phẩm là một câu chuyện riêng. Chúng tôi chỉ chọn những gì tốt nhất dành cho bạn.
              </p>
            </div>
            <div className="flex items-center gap-3">
               <div className="h-12 flex items-center px-6 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-700 font-bold">
                 {products.length} Sản phẩm có sẵn
               </div>
            </div>
          </div>

          {products.length === 0 ? (
            <div className="py-32 text-center bg-gray-50 rounded-[3rem] border-2 border-dashed border-gray-200">
               <div className="w-20 h-20 bg-white rounded-3xl shadow-lg flex items-center justify-center mx-auto mb-6">
                  <ShoppingBag className="w-10 h-10 text-gray-300" />
               </div>
               <h3 className="text-2xl font-bold text-gray-900 mb-2">Chưa có "siêu phẩm" nào</h3>
               <p className="text-gray-500 max-w-sm mx-auto">Hệ thống đang được cập nhật. Vui lòng quay lại sau ít phút để săn những deals độc bản.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {products.map((p, i) => (
                <div key={p.id} className="group flex flex-col h-full animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
                  {/* Luxury Card Image */}
                  <div className="relative aspect-[3/4] rounded-[2.5rem] overflow-hidden mb-6 shadow-2xl shadow-gray-200 group-hover:shadow-emerald-900/20 transition-all duration-700">
                    <img 
                      src={p.imageUrl} 
                      alt={p.name} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                    />
                    
                    {/* Floating Badges */}
                    <div className="absolute top-6 left-6 right-6 flex justify-between items-start">
                       <div className="flex flex-col gap-2">
                          <span className="px-4 py-2 bg-white/90 backdrop-blur-md text-[#1a2e25] text-[10px] font-black uppercase tracking-widest rounded-full shadow-xl flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            Verified
                          </span>
                          <span className="px-4 py-2 bg-[#1a2e25]/90 backdrop-blur-md text-amber-400 text-[10px] font-black uppercase tracking-widest rounded-full shadow-xl">
                            {p.condition}% New
                          </span>
                       </div>
                       <div className="w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-xl group-hover:rotate-45 transition-transform">
                          <ArrowUpRight className="w-5 h-5 text-gray-900" />
                       </div>
                    </div>

                    {/* Quick Info Overlay */}
                    <div className="absolute inset-x-4 bottom-4 p-6 bg-white/10 backdrop-blur-xl border border-white/20 rounded-[2rem] translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                        <div className="flex items-center gap-3 mb-2">
                           <Recycle className="w-4 h-4 text-emerald-400" />
                           <span className="text-[10px] text-white font-bold uppercase tracking-[0.2em]">Eco-Friendly Choice</span>
                        </div>
                        <p className="text-white/80 text-xs line-clamp-2 leading-relaxed">
                          {p.description || 'Sản phẩm đã được vệ sinh và bảo dưỡng chuyên sâu trước khi đăng bán.'}
                        </p>
                    </div>
                  </div>

                  {/* Content below card */}
                  <div className="px-4">
                    <div className="flex items-center gap-2 mb-2">
                       <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{p.category}</span>
                       <span className="w-1 h-1 rounded-full bg-gray-300" />
                       <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{p.source || 'Premium Partner'}</span>
                    </div>
                    <h3 className="text-2xl font-black text-gray-900 mb-6 group-hover:text-emerald-700 transition-colors tracking-tight line-clamp-1">
                      {p.name}
                    </h3>
                    
                    <div className="flex items-center justify-between gap-4">
                       <div>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Thanh lý trực tiếp</p>
                          <p className="text-3xl font-black text-gray-900">{formatCurrency(p.price)}</p>
                       </div>
                       <a 
                        href={`https://zalo.me/${p.contactInfo || '0969581049'}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 px-8 py-4 bg-gray-900 text-white rounded-2xl font-black hover:bg-emerald-600 transition-all hover:scale-105 active:scale-95 shadow-xl"
                       >
                         <MessageCircle className="w-5 h-5" />
                         LIÊN HỆ
                       </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ──── Trust Section (Luxury Dark) ──── */}
      <section className="bg-gray-900 py-32 relative overflow-hidden">
         <div className="absolute inset-0 opacity-10">
            <img src={secondhandBg} alt="" className="w-full h-full object-cover grayscale" />
         </div>
         <div className="absolute inset-0 bg-emerald-950/80 backdrop-blur-sm" />
         
         <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
            <div className="w-20 h-20 bg-emerald-500/20 border border-emerald-500/30 rounded-[2.5rem] flex items-center justify-center mx-auto mb-10">
               <Gem className="w-10 h-10 text-emerald-400" />
            </div>
            <h2 className="text-4xl lg:text-6xl font-black text-white mb-8 tracking-tighter">CAM KẾT <span className="text-emerald-400 italic">DealWear</span></h2>
            <p className="text-emerald-100/60 text-xl mb-12 leading-relaxed">
              Chúng tôi không bán hàng cũ, chúng tôi chia sẻ những giá trị vượt thời gian. 
              Mọi sản phẩm tại mục Secondhand đều trải qua quy trình kiểm tra 7 bước để đảm bảo trải nghiệm hoàn hảo nhất cho chủ nhân mới.
            </p>
            <div className="flex flex-wrap justify-center gap-6">
               <Link to="/contact" className="px-10 py-5 bg-emerald-500 text-white font-black rounded-2xl hover:bg-emerald-400 transition-all flex items-center gap-3 shadow-2xl shadow-emerald-500/20">
                 TƯ VẤN KIỂM ĐỊNH
                 <ArrowUpRight className="w-5 h-5" />
               </Link>
               <button className="px-10 py-5 bg-white/5 border border-white/10 backdrop-blur-md text-white font-black rounded-2xl hover:bg-white/10 transition-all">
                 TÌM HIỂU VỀ BỀN VỮNG
               </button>
            </div>
         </div>
      </section>
    </div>
  );
}
