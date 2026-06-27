/**
 * SecondhandPage — Final Seamless Redesign for Professional Senior FE Standards.
 * Everything is connected, no gaps, background extends behind header.
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { m } from 'framer-motion';
const MotionImg = m.img;
const MotionDiv = m.div;
import { 
  Recycle, ShieldCheck, ShoppingBag, 
  MessageCircle, Gem, Clock, Award,
  ArrowUpRight, ArrowRight,
  UploadCloud, X, CheckCircle2
} from 'lucide-react';
import { useProducts } from '../../store/ProductContext';
import { formatCurrency } from '../../utils/formatters';
import secondhandBg from '../../assets/secondhand_bg.png';

export default function SecondhandPage() {
  const { fetchProductsApi } = useProducts();
  
  const [products, setProducts] = useState([]);

  useEffect(() => {
    let isMounted = true;
    fetchProductsApi({ type: 'secondhand', sort: 'newest', page: 0, size: 50 }).then(res => {
      if (isMounted && res.success) {
        setProducts(res.data.content || []);
      }
    });
    return () => { isMounted = false; };
  }, [fetchProductsApi]);

  const [isLoading, setIsLoading] = useState(true);
  
  // Drag and drop states
  const [dragActive, setDragActive] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files?.[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file) => {
    if (file.type.startsWith('image/')) {
      setSelectedImage(URL.createObjectURL(file));
      setIsSuccess(false);
    }
  };

  const handleSubmitAppraisal = () => {
    if (!selectedImage) return;
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      setTimeout(() => {
         setSelectedImage(null);
         setIsSuccess(false);
      }, 3000);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD]">
      <Helmet>
        <title>Hàng Hiệu Secondhand Tuyển Chọn | DealWear</title>
        <meta name="description" content="Khám phá bộ sưu tập hàng hiệu secondhand cao cấp đã qua kiểm định tại DealWear. Chất lượng tuyệt hảo, giá trị trường tồn." />
        <meta property="og:title" content="Hàng Hiệu Secondhand Tuyển Chọn | DealWear" />
        <meta property="og:description" content="Khám phá bộ sưu tập hàng hiệu secondhand cao cấp đã qua kiểm định tại DealWear." />
      </Helmet>
      {/* ──── Seamless Hero Section (Background behind Header) ──── */}
      <section className="relative min-h-[85vh] flex items-center overflow-hidden bg-white dark:bg-surface-900">
        {/* Background covers EVERYTHING from top to bottom */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <MotionImg 
            initial={{ scale: 1.05 }}
            animate={{ scale: 1 }}
            transition={{ duration: 10, ease: "easeOut" }}
            src={secondhandBg} 
            alt="Luxury Vintage" 
            className="w-full h-full object-cover opacity-95"
          />
          {/* Gradient starts from top to cover header area smoothly */}
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-white/60 lg:via-white/85 lg:to-transparent lg:w-[65%] w-full" />
        </div>

        {/* Floating Product Tags for depth */}
        <div className="absolute inset-0 z-1 pointer-events-none hidden lg:block">
           <MotionDiv 
             animate={{ y: [0, -20, 0] }} 
             transition={{ duration: 4, repeat: Infinity }}
             className="absolute top-[25%] right-[20%] p-4 bg-white/40 backdrop-blur-md border border-white/40 rounded-2xl shadow-xl flex items-center gap-3"
           >
              <div className="w-10 h-10 bg-gray-200 rounded-xl overflow-hidden shadow-inner">
                <img loading="lazy" src="https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=100&h=100&fit=crop" alt="" className="w-full h-full object-cover" />
              </div>
              <div>
                <p className="text-[9px] font-black text-emerald-600 uppercase">Vintage Collection</p>
                <p className="text-xs font-bold text-gray-900 dark:text-white">Gucci Jackie Bag</p>
              </div>
           </MotionDiv>

           <MotionDiv 
             animate={{ y: [0, 15, 0] }} 
             transition={{ duration: 5, repeat: Infinity, delay: 1 }}
             className="absolute bottom-[30%] right-[10%] p-4 bg-white/40 backdrop-blur-md border border-white/40 rounded-2xl shadow-xl flex items-center gap-3"
           >
              <div className="w-10 h-10 bg-gray-200 rounded-xl overflow-hidden shadow-inner">
                <img loading="lazy" src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&h=100&fit=crop" alt="" className="w-full h-full object-cover" />
              </div>
              <div>
                <p className="text-[9px] font-black text-amber-600 uppercase">Mint Condition</p>
                <p className="text-xs font-bold text-gray-900 dark:text-white">Rolex Datejust</p>
              </div>
           </MotionDiv>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-[120px] lg:pt-[160px] pb-16 lg:pb-24">
          <div className="max-w-3xl">
            <MotionDiv 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-xs font-black tracking-widest uppercase mb-6"
            >
              <Recycle className="w-3.5 h-3.5" />
              Circular Fashion Economy
            </MotionDiv>
            
            <h1 className="text-3xl sm:text-4xl lg:text-7xl font-black text-gray-900 dark:text-white mb-6 tracking-tighter leading-[1.05]">
              DI SẢN <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-emerald-400 uppercase italic">Thời trang</span><br/>
              TRONG TẦM TAY.
            </h1>
            
            <p className="text-base lg:text-lg text-gray-500 dark:text-surface-400 max-w-lg mb-10 font-medium leading-relaxed">
              Tôn vinh giá trị trường tồn. Mỗi món đồ Secondhand tại DealWear đều là một kiệt tác đã được kiểm duyệt và bảo dưỡng hoàn hảo.
            </p>
            
            <div className="flex flex-wrap items-center gap-8 mb-12">
               <div className="flex flex-col">
                  <span className="text-xl font-black text-gray-900 dark:text-white tracking-tighter">500+ Items</span>
                  <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Tuyển chọn</span>
               </div>
               <div className="w-px h-8 bg-gray-200" />
               <div className="flex flex-col">
                  <span className="text-xl font-black text-gray-900 dark:text-white tracking-tighter">Verified</span>
                  <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Authentic</span>
               </div>
            </div>

            <div className="flex flex-wrap gap-4">
               <a href="#listing" className="px-10 py-4.5 bg-gray-900 text-white font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-emerald-600 transition-all shadow-xl shadow-gray-900/10 active:scale-95">
                  Bắt đầu mua sắm
               </a>
               <Link to="/about" className="px-10 py-4.5 bg-white dark:bg-surface-900 border border-gray-200 dark:border-surface-700 text-gray-900 dark:text-white font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-gray-50 dark:hover:bg-surface-800 transition-all flex items-center gap-2">
                  Quy trình 7 bước
                  <ArrowRight className="w-4 h-4" />
               </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ──── Minimalist Feature Bar (Seamless Transition) ──── */}
      <section className="relative z-20 py-20 bg-white dark:bg-surface-900 border-y border-gray-100 dark:border-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
             {[
               { icon: ShieldCheck, title: 'Verified Auth', desc: 'Kiểm định 100% chuẩn hãng', val: 'Authentic' },
               { icon: Gem, title: 'Selected Quality', desc: 'Độ mới tuyển chọn từ 95%', val: '95%+' },
               { icon: Clock, title: 'Express Ship', desc: 'Nhận hàng hỏa tốc trong 2h', val: '2-Hour' },
               { icon: Award, title: 'Eco Partner', desc: 'Nguồn hàng bền vững, uy tín', val: 'Certified' },
             ].map((item) => (
               <div key={item.val} className="flex items-start gap-5 group">
                  <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-gray-50 dark:bg-surface-800 border border-gray-100 dark:border-surface-800 flex items-center justify-center group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/20 group-hover:border-emerald-200 dark:group-hover:border-emerald-900/30 transition-all duration-300">
                     <item.icon className="w-5 h-5 text-gray-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-widest group-hover:text-gray-900 transition-colors">
                      {item.title}
                    </h4>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">{item.desc}</p>
                    <div className="flex items-center gap-1.5 pt-1">
                      <div className="w-1 h-1 rounded-full bg-emerald-500" />
                      <span className="text-[10px] font-black text-emerald-600 uppercase tracking-tighter">{item.val}</span>
                    </div>
                  </div>
               </div>
             ))}
          </div>
        </div>
      </section>

      {/* ──── Curated Listing ──── */}
      <section id="listing" className="py-24 lg:py-32 bg-[#FDFDFD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="mb-20 text-center space-y-4">
             <span className="text-emerald-600 font-black text-[10px] uppercase tracking-[0.4em]">The Collection</span>
             <h2 className="text-4xl lg:text-5xl font-black text-gray-900 dark:text-white tracking-tighter uppercase">
               DANH MỤC <span className="italic font-medium">TUYỂN CHỌN</span>
             </h2>
             <div className="w-16 h-1 bg-emerald-500 mx-auto rounded-full" />
          </header>

          {isLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16 lg:gap-20">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={`skeleton-${i}`} className="group animate-pulse">
                  <div className="aspect-[4/5] bg-gray-200 rounded-[2.5rem] mb-8" />
                  <div className="space-y-4 px-2">
                    <div className="flex items-center justify-between gap-4">
                       <div className="w-16 h-3 bg-gray-200 rounded" />
                       <div className="h-px flex-1 bg-gray-100 dark:bg-surface-700" />
                       <div className="w-16 h-3 bg-gray-200 rounded" />
                    </div>
                    <div className="h-6 bg-gray-200 rounded w-3/4" />
                    <div className="h-6 bg-gray-200 rounded w-1/2" />
                    <div className="flex items-end justify-between pt-4">
                      <div className="space-y-2">
                        <div className="w-20 h-3 bg-gray-200 rounded" />
                        <div className="w-24 h-8 bg-gray-200 rounded" />
                      </div>
                      <div className="w-28 h-12 bg-gray-200 rounded-2xl" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {!isLoading && products.length === 0 && (
            <div className="py-32 text-center">
               <ShoppingBag className="w-12 h-12 text-gray-200 mx-auto mb-4" />
               <p className="text-gray-400 font-medium">Hiện tại chưa có sản phẩm nào trong danh mục này.</p>
            </div>
          )}
          
          {!isLoading && products.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16 lg:gap-20">
              {products.map((p) => (
                <MotionDiv 
                  key={p.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="group"
                >
                  <Link to={`/products/${p.id}`} className="block relative aspect-[4/5] overflow-hidden rounded-[2.5rem] bg-gray-100 dark:bg-surface-700 mb-8 shadow-sm group-hover:shadow-2xl group-hover:-translate-y-2 transition-all duration-700">
                    <img loading="lazy" 
                      src={p.imageUrl} 
                      alt={p.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[1.5s]"
                    />
                    
                    {/* Minimalist Badge */}
                    <div className="absolute top-6 left-6">
                       <span className="px-4 py-2 bg-white/95 backdrop-blur-sm text-gray-900 dark:text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-sm">
                         {p.condition}% New
                       </span>
                    </div>

                    <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                  </Link>

                  <div className="space-y-4 px-2">
                    <div className="flex items-center justify-between gap-4">
                       <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{p.category}</span>
                       <div className="h-px flex-1 bg-gray-100 dark:bg-surface-700" />
                       <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Auth Only</span>
                    </div>
                    
                    <h3 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight leading-tight uppercase line-clamp-2">
                      {p.name}
                    </h3>

                    <div className="flex items-end justify-between pt-4">
                      <div className="space-y-1">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Direct Price</span>
                        <p className="text-3xl font-black text-gray-900 dark:text-white leading-none">{formatCurrency(p.price)}</p>
                      </div>
                      <a 
                        href={`https://zalo.me/${p.contactInfo || '0969581049'}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 px-6 py-4 bg-gray-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-600 transition-all"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Liên hệ
                      </a>
                    </div>
                  </div>
                </MotionDiv>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ──── Browse by Category (Real Images) ──── */}
      <section className="py-24 bg-white dark:bg-surface-900 border-t border-gray-100 dark:border-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="mb-16">
             <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase">
               Khám phá theo <span className="text-emerald-600">Danh mục</span>
             </h2>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
             {[
               { name: 'Thời trang', count: '500+ sản phẩm', img: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=600&h=800&fit=crop', icon: ShoppingBag },
               { name: 'Túi xách', count: '120+ sản phẩm', img: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&h=800&fit=crop', icon: Gem },
               { name: 'Phụ kiện', count: '80+ sản phẩm', img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=800&fit=crop', icon: Clock },
               { name: 'Giày dép', count: '150+ sản phẩm', img: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&h=800&fit=crop', icon: Award },
             ].map((cat) => (
               <Link key={cat.name} to={`/category/${cat.name.toLowerCase()}`} className="group relative h-[280px] lg:h-[400px] overflow-hidden rounded-[2rem] bg-gray-900">
                  <img loading="lazy" 
                    src={cat.img} 
                    alt={cat.name} 
                    className="w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-110 transition-all duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  
                  <div className="absolute bottom-8 left-8 right-8">
                     <cat.icon className="w-8 h-8 text-white mb-4 opacity-0 group-hover:opacity-100 -translate-y-4 group-hover:translate-y-0 transition-all duration-500" />
                     <h3 className="text-2xl font-black text-white uppercase tracking-tight">{cat.name}</h3>
                     <p className="text-gray-300 text-xs font-bold uppercase tracking-widest mt-1">{cat.count}</p>
                  </div>

                  <div className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all">
                     <ArrowUpRight className="w-5 h-5" />
                  </div>
               </Link>
             ))}
          </div>
        </div>
      </section>

      {/* ──── Appraisal Drag & Drop Section ──── */}
      <section className="bg-emerald-50/50 dark:bg-emerald-900/10 py-32 border-t border-gray-100 dark:border-surface-800">
         <div className="max-w-5xl mx-auto px-4">
            <div className="text-center mb-16">
              <span className="text-emerald-600 font-black text-[10px] uppercase tracking-[0.4em] mb-4 block">Consign With Us</span>
              <h2 className="text-3xl lg:text-5xl font-black text-gray-900 dark:text-white tracking-tighter uppercase leading-none mb-6">
                Ký gửi sản phẩm<br/>
                <span className="text-emerald-600 italic">của bạn</span>
              </h2>
              <p className="text-gray-500 dark:text-surface-400 text-base max-w-2xl mx-auto font-medium">
                Kéo thả hình ảnh sản phẩm bạn muốn bán hoặc ký gửi. Chuyên gia của DealWear sẽ thẩm định và phản hồi trong vòng 24h.
              </p>
            </div>

            <div className="max-w-2xl mx-auto bg-white dark:bg-surface-900 rounded-[2.5rem] p-8 shadow-2xl shadow-emerald-900/5">
              <div 
                className={`relative border-2 border-dashed rounded-[2rem] transition-all duration-300 p-12 text-center flex flex-col items-center justify-center min-h-[300px] overflow-hidden ${
                  dragActive ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/20 scale-[1.02]' : 'border-gray-200 dark:border-surface-700 bg-gray-50/50 dark:bg-surface-800/50 hover:bg-gray-50 dark:hover:bg-surface-800'
                }`}
              >
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleFileChange}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  disabled={isSubmitting || isSuccess}
                />

                {selectedImage ? (
                  <div className="absolute inset-0 z-20 bg-white dark:bg-surface-900 flex flex-col">
                    <img loading="lazy" src={selectedImage} alt="Preview" className="w-full h-full object-contain p-4" />
                    <button type="button" 
                      onClick={() => setSelectedImage(null)}
                      className="absolute top-4 right-4 w-8 h-8 bg-white/90 backdrop-blur rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform text-gray-500 dark:text-surface-400 hover:text-gray-900 dark:hover:text-white"
                      disabled={isSubmitting || isSuccess}
                    >
                      <X className="w-4 h-4" />
                    </button>
                    {(isSubmitting || isSuccess) && (
                      <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center">
                        {isSuccess ? (
                          <m.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center">
                            <CheckCircle2 className="w-16 h-16 text-emerald-500 mb-4" />
                            <p className="font-black text-gray-900 dark:text-white uppercase tracking-widest">Đã gửi yêu cầu</p>
                          </m.div>
                        ) : (
                          <div className="flex flex-col items-center">
                            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
                            <p className="font-black text-emerald-600 uppercase tracking-widest animate-pulse">Đang xử lý...</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="w-20 h-20 bg-white dark:bg-surface-900 rounded-full flex items-center justify-center shadow-sm mb-6 pointer-events-none group-hover:scale-110 transition-transform">
                      <UploadCloud className={`w-8 h-8 ${dragActive ? 'text-emerald-500' : 'text-gray-400'}`} />
                    </div>
                    <h3 className="text-lg font-black text-gray-900 dark:text-white mb-2 pointer-events-none">
                      Kéo thả ảnh vào đây
                    </h3>
                    <p className="text-gray-400 text-sm font-medium mb-6 pointer-events-none">
                      hoặc click để chọn file (PNG, JPG, JPEG)
                    </p>
                    <div className="px-8 py-3 bg-gray-900 text-white text-[10px] font-black uppercase tracking-widest rounded-full pointer-events-none">
                      Chọn file ảnh
                    </div>
                  </>
                )}
              </div>

              {selectedImage && !isSuccess && (
                <div className="mt-6 flex justify-end">
                  <button type="button" 
                    onClick={handleSubmitAppraisal}
                    disabled={isSubmitting}
                    className="px-8 py-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-widest rounded-2xl transition-all shadow-lg shadow-emerald-600/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {isSubmitting ? 'Đang gửi...' : 'Gửi yêu cầu thẩm định'}
                    {!isSubmitting && <ArrowUpRight className="w-4 h-4" />}
                  </button>
                </div>
              )}
            </div>
         </div>
      </section>
    </div>
  );
}
