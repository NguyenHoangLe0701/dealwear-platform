/**
 * SecondhandPage — Final Seamless Redesign for Professional Senior FE Standards.
 * Everything is connected, no gaps, background extends behind header.
 */
import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { m } from 'framer-motion';
const MotionImg = m.img;
const MotionDiv = m.div;
import { 
  Recycle, ShieldCheck, ShoppingBag, 
  MessageCircle, Gem, Clock, Award,
  ArrowUpRight, ArrowRight,
  UploadCloud, X, CheckCircle2,
  Search, SlidersHorizontal, AlertCircle, Plus,
  ChevronDown, Check
} from 'lucide-react';
import toast from 'react-hot-toast';
import { formatCurrency } from '../../utils/formatters';
import secondhandBg from '../../assets/secondhand_bg.png';
import api from '../../services/api';
import Pagination from '../../components/ui/Pagination';
import { MOCK_PRODUCTS } from '../../constants/mockSecondhandProducts';

export default function SecondhandPage() { // NOSONAR
  const [mode, setMode] = useState(() => {
    return localStorage.getItem('dealwear_secondhand_mode') || 'mock';
  });
  
  const [products, setProducts] = useState(MOCK_PRODUCTS);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isCatOpen, setIsCatOpen] = useState(false);
  const [isCondOpen, setIsCondOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const itemsPerPage = 8;

  const filteredProducts = products
    .filter(p => {
      if (selectedCategory !== 'ALL' && p.category !== selectedCategory) return false;
      if (searchKeyword.trim() !== '') {
        const kw = searchKeyword.toLowerCase();
        return p.name?.toLowerCase().includes(kw) || p.category?.toLowerCase().includes(kw);
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'price_asc') return (a.price || 0) - (b.price || 0);
      if (sortBy === 'price_desc') return (b.price || 0) - (a.price || 0);
      return 0;
    });

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const currentProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentPage(1);
  }, [selectedCategory, sortBy, searchKeyword]);

  const [isLoading, setIsLoading] = useState(true);
  
  // Drag and drop & multi-image states
  const [dragActive, setDragActive] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);
  const [base64Images, setBase64Images] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [lastSubmitTime, setLastSubmitTime] = useState(0);

  const [formData, setFormData] = useState({
    name: '',
    category: 'Túi xách',
    condition: 'Mới 100% (New Tag)',
    price: '',
    phone: '',
    website: '' // Honeypot field for bot protection
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    if (mode === 'mock') {
      let approvedUserItems = [];
      try {
        const stored = localStorage.getItem('dealwear_secondhand_items:v3');
        if (stored) {
          const parsed = JSON.parse(stored);
          approvedUserItems = parsed.filter(i => i.status === 'APPROVED');
        }
      } catch (error) { console.error(error); }
      setProducts([...approvedUserItems, ...MOCK_PRODUCTS]);
      setIsLoading(false);
      return;
    }
    // Real BE mode
    try {
      const res = await api.get('/products/secondhand/list');
      const rawData = res?.data;
      const listData = rawData?.content || (Array.isArray(rawData) ? rawData : (res?.content || []));
      setProducts(listData);
      setIsLoading(false);
      setCurrentPage(1);
    } catch (error) {
      console.error('Lỗi khi tải danh sách secondhand từ Live BE:', error);
      setProducts([]);
      setIsLoading(false);
      setCurrentPage(1);
    }
  }, [mode]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProducts();
    const handleStorageUpdate = (e) => {
      if (!e.key || e.key === 'dealwear_secondhand_items:v3' || e.key === 'dealwear_secondhand_mode') {
        fetchProducts();
      }
    };
    const handleModeChange = (e) => {
      if (e.detail && e.detail !== mode) setMode(e.detail);
    };
    globalThis.addEventListener('storage', handleStorageUpdate);
    globalThis.addEventListener('secondhand_mode_change', handleModeChange);
    return () => {
      globalThis.removeEventListener('storage', handleStorageUpdate);
      globalThis.removeEventListener('secondhand_mode_change', handleModeChange);
    };
  }, [fetchProducts, mode]);

  useEffect(() => {
    return () => {
      selectedImages.forEach(url => {
        if (url?.startsWith('blob:')) URL.revokeObjectURL(url);
      });
    };
  }, [selectedImages]);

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
    if (e.dataTransfer.files?.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files?.length > 0) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = (files) => {
    const validFiles = Array.from(files).filter(f => f.type.startsWith('image/'));
    if (validFiles.length === 0) {
      toast.error('⚠️ Vui lòng chỉ tải lên tệp định dạng hình ảnh (PNG, JPG, JPEG)!');
      return;
    }
    const remainSlots = 5 - selectedImages.length;
    if (remainSlots <= 0) {
      toast.error('⚠️ Bạn chỉ có thể tải lên tối đa 5 ảnh cho mỗi sản phẩm!');
      return;
    }
    const filesToProcess = validFiles.slice(0, remainSlots);
    if (validFiles.length > remainSlots) {
      toast.error(`⚠️ Chỉ chọn được thêm tối đa ${remainSlots} ảnh (giới hạn 5 ảnh/sản phẩm).`);
    }

    filesToProcess.forEach(file => {
      const objUrl = URL.createObjectURL(file);
      setSelectedImages(prev => [...prev.slice(0, 4), objUrl]);
      setIsSuccess(false);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setBase64Images(prev => [...prev.slice(0, 4), reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmitAppraisal = async () => {
    // 1. Honeypot check against spam bots
    if (formData.website) {
      toast.error('⚠️ Phát hiện nghi vấn spam tự động (Honeypot triggered)! Yêu cầu bị từ chối.');
      return;
    }

    // 2. Cooldown timer against spam clicks (30 seconds)
    const now = Date.now();
    if (now - lastSubmitTime < 30000 && lastSubmitTime !== 0) {
      const remainSec = Math.ceil((30000 - (now - lastSubmitTime)) / 1000);
      toast.error(`⏳ Hệ thống chống spam: Vui lòng đợi ${remainSec} giây trước khi gửi tiếp sản phẩm!`);
      return;
    }

    // 3. Required fields & validation
    if (selectedImages.length === 0) {
      toast.error('⚠️ Vui lòng tải lên ít nhất 1 ảnh chụp sản phẩm ký gửi (tối đa 5 ảnh)!');
      return;
    }
    if (!formData.name || !formData.name.trim()) {
      toast.error('⚠️ Vui lòng nhập tên sản phẩm ký gửi!');
      return;
    }
    if (!formData.price || !formData.price.trim()) {
      toast.error('⚠️ Vui lòng nhập mức giá mong muốn!');
      return;
    }
    if (!formData.phone || !formData.phone.trim()) {
      toast.error('⚠️ Vui lòng nhập số điện thoại liên hệ!');
      return;
    }

    // 4. Validate Vietnamese phone number format
    const phoneRegex = /^(03|05|07|08|09)\d{8}$/;
    if (!phoneRegex.test(formData.phone.trim())) {
      toast.error('⚠️ Số điện thoại không hợp lệ! Vui lòng nhập đúng SĐT Việt Nam (10 số, bắt đầu bằng 03, 05, 07, 08, 09).');
      return;
    }

    setIsSubmitting(true);
    
    const priceNum = Number.parseInt(formData.price.replace(/\D/g, ''), 10) || 0;
    const condMatch = /\d+/.exec(formData.condition);
    const condNum = Number.parseInt(condMatch?.[0] || '95', 10) || 95;

    if (mode === 'mock') {
      setTimeout(() => { // NOSONAR
        const STORAGE_KEY = 'dealwear_secondhand_items:v3';
        let existingItems = [];
        try {
          const stored = localStorage.getItem(STORAGE_KEY);
          if (stored) existingItems = JSON.parse(stored);
        } catch (error) { console.error(error); }
        
        // 5. Rate limiting: Check max pending items per phone number (max 5 pending items)
        const pendingCount = existingItems.filter(i => i.status === 'PENDING' && i.seller?.email?.startsWith(formData.phone.trim())).length;
        if (pendingCount >= 5) {
          setIsSubmitting(false);
          toast.error('⚠️ Bạn đang có 5 sản phẩm chờ duyệt! Vui lòng chờ kiểm duyệt xong trước khi gửi thêm để tránh spam hệ thống.');
          return;
        }

        const finalImages = base64Images.length > 0 ? base64Images : selectedImages;

        const newItem = {
          id: `SH-${Math.floor(1000 + Math.random() * 9000)}`, // NOSONAR
          name: formData.name,
          seller: { name: 'Người dùng ẩn danh', email: formData.phone.trim() + '@demo.com', trustScore: 75 },
          category: formData.category,
          condition: condNum,
          price: priceNum,
          originalPrice: priceNum * 3,
          imageUrl: base64Images[0] || selectedImages[0] || 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&h=800&fit=crop',
          imageUrls: finalImages.length > 0 ? finalImages : [],
          description: `Sản phẩm ký gửi từ biểu mẫu trang chủ.\nLiên hệ SĐT: ${formData.phone}\nTình trạng chi tiết: ${formData.condition}\nSố lượng ảnh đính kèm: ${selectedImages.length} ảnh`,
          status: 'PENDING',
          submittedAt: new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' })
        };
        
        existingItems.unshift(newItem);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(existingItems));
        globalThis.dispatchEvent(new Event('storage'));
        globalThis.dispatchEvent(new CustomEvent('secondhand_item_submitted', { detail: newItem }));
        
        setLastSubmitTime(Date.now());
        setIsSubmitting(false);
        setIsSuccess(true);
        toast.success(`🎉 Đã gửi ký gửi sản phẩm với ${selectedImages.length} hình ảnh thành công!`);
        setTimeout(() => {
          setSelectedImages([]);
          setBase64Images([]);
          setFormData({ name: '', category: 'Túi xách', condition: 'Mới 100% (New Tag)', price: '', phone: '', website: '' });
          setIsSuccess(false);
        }, 3000);
      }, 1000);
    } else {
      // Real BE mode
      try {
        const payload = {
          name: formData.name,
          sellerName: 'Người dùng ký gửi',
          sellerEmail: formData.phone.trim() + '@demo.com',
          category: formData.category,
          conditionPercent: condNum,
          price: priceNum,
          originalPrice: priceNum * 3,
          imageUrl: base64Images[0] || selectedImages[0] || 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&h=800&fit=crop',
          imageUrls: base64Images.length > 0 ? base64Images : selectedImages,
          description: `Sản phẩm ký gửi từ biểu mẫu trang chủ.\nLiên hệ SĐT: ${formData.phone}\nTình trạng chi tiết: ${formData.condition}\nSố lượng ảnh đính kèm: ${selectedImages.length} ảnh`
        };
        await api.post('/products/secondhand/submit', payload);
        globalThis.dispatchEvent(new CustomEvent('secondhand_item_submitted', { detail: payload }));
        setLastSubmitTime(Date.now());
        setIsSubmitting(false);
        setIsSuccess(true);
        toast?.success?.(`🎉 Đã gửi yêu cầu ký gửi lên Live BE thành công với ${selectedImages.length} ảnh!`);
        setTimeout(() => {
          selectedImages.forEach(url => { if (url?.startsWith('blob:')) URL.revokeObjectURL(url); });
          setSelectedImages([]);
          setBase64Images([]);
          setFormData({ name: '', category: 'Túi xách', condition: 'Mới 100% (New Tag)', price: '', phone: '', website: '' });
          setIsSuccess(false);
        }, 3000);
      } catch (err) {
        console.error('Lỗi gửi ký gửi lên Live BE:', err);
        setIsSubmitting(false);
        toast?.error?.(err?.message || 'Gửi yêu cầu ký gửi lên Live BE thất bại.');
      }
    }
  };

  return (
    <div className="min-h-dvh bg-[#FDFDFD]">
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
          <div className="absolute inset-0 bg-linear-to-r from-white via-white/90 to-white/60 lg:via-white/85 lg:to-transparent lg:w-[65%] w-full" />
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
              DI SẢN <span className="text-transparent bg-clip-text bg-linear-to-r from-emerald-600 to-emerald-400 uppercase italic">Thời trang</span><br/>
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
               <a href="#listing" className="px-10 py-4.5 bg-gray-900 text-white font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-emerald-600 transition shadow-xl shadow-gray-900/10 active:scale-95">
                  Bắt đầu mua sắm
               </a>
               <Link to="/about" className="px-10 py-4.5 bg-white dark:bg-surface-900 border border-gray-200 dark:border-surface-700 text-gray-900 dark:text-white font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-gray-50 dark:hover:bg-surface-800 transition flex items-center gap-2">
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
                  <div className="shrink-0 w-12 h-12 rounded-2xl bg-gray-50 dark:bg-surface-800 border border-gray-100 dark:border-surface-800 flex items-center justify-center group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/20 group-hover:border-emerald-200 dark:group-hover:border-emerald-900/30 transition duration-300">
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
      <section id="listing" className="py-24 lg:py-32 bg-[#FDFDFD] dark:bg-surface-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="mb-14 text-center space-y-4">
            <div className="flex items-center justify-center gap-2">
              <span className="text-emerald-600 font-black text-[10px] uppercase tracking-[0.4em]">The Collection</span>
              {mode === 'mock' ? (
                <span className="px-2.5 py-0.5 bg-brand-500/10 border border-brand-500/30 text-brand-600 dark:text-brand-400 text-[9px] font-bold rounded-full uppercase flex items-center gap-1.5 shadow-xs">
                  🧪 Demo Giả Lập (Mock)
                </span>
              ) : (
                <span className="px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-[9px] font-bold rounded-full uppercase flex items-center gap-1.5 shadow-xs">
                  ⚡ Thực Tế (Live BE)
                </span>
              )}
            </div>
            <h2 className="text-4xl lg:text-5xl font-black text-gray-900 dark:text-white tracking-tighter uppercase">
              DANH MỤC <span className="italic font-medium">TUYỂN CHỌN</span>
            </h2>
            <div className="w-16 h-1 bg-emerald-500 mx-auto rounded-full" />
          </header>

          {/* ══ Filter & Search Controls ══ */}
          <div className="mb-12 p-4 bg-white dark:bg-surface-900 rounded-3xl border border-gray-200/80 dark:border-surface-800 shadow-lg flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex flex-wrap gap-2 w-full md:w-auto">
              {[
                ['ALL', 'Tất cả'],
                ['Thời trang', 'Thời trang'],
                ['Túi xách', 'Túi xách'],
                ['Đồng hồ', 'Đồng hồ'],
                ['Giày dép', 'Giày dép'],
                ['Phụ kiện', 'Phụ kiện']
              ].map(([val, label]) => (
                <button
                  type="button"
                  key={val}
                  onClick={() => setSelectedCategory(val)}
                  className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
                    selectedCategory === val
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20 scale-105'
                      : 'bg-gray-50 dark:bg-surface-800 text-gray-600 dark:text-surface-300 hover:bg-gray-100 dark:hover:bg-surface-700'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Tìm tên đồ, thương hiệu..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-surface-800 border border-gray-200 dark:border-surface-700 rounded-2xl py-2.5 pl-10 pr-4 text-xs text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsSortOpen(!isSortOpen)}
                  className={`flex items-center gap-2.5 bg-gray-50 dark:bg-surface-800 border rounded-2xl py-2.5 pl-3.5 pr-3 text-xs font-bold text-gray-700 dark:text-surface-200 hover:border-emerald-500 transition-all ${
                    isSortOpen ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-gray-200 dark:border-surface-700'
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>
                    {sortBy === 'newest' && 'Mới đăng nhất'}
                    {sortBy === 'price_asc' && 'Giá: Thấp đến cao'}
                    {sortBy === 'price_desc' && 'Giá: Cao đến thấp'}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${isSortOpen ? 'rotate-180 text-emerald-500' : ''}`} />
                </button>

                {isSortOpen && (
                  <>
                    <div className="fixed inset-0 z-20" onClick={() => setIsSortOpen(false)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter') setIsSortOpen(false); }} aria-label="Close" />
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-surface-800 border border-gray-100 dark:border-surface-700 rounded-2xl shadow-xl py-1.5 z-30 animate-in fade-in slide-in-from-top-2 duration-150 overflow-hidden">
                      {[
                        { value: 'newest', label: 'Mới đăng nhất' },
                        { value: 'price_asc', label: 'Giá: Thấp đến cao' },
                        { value: 'price_desc', label: 'Giá: Cao đến thấp' }
                      ].map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setSortBy(opt.value);
                            setIsSortOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-4 py-2.5 text-xs font-medium transition-colors ${
                            sortBy === opt.value
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-bold'
                              : 'text-gray-700 dark:text-surface-200 hover:bg-gray-50 dark:hover:bg-surface-750'
                          }`}
                        >
                          <span>{opt.label}</span>
                          {sortBy === opt.value && <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {isLoading && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={`skeleton-${i}`} className="group animate-pulse bg-white dark:bg-surface-900 p-4 rounded-3xl border border-gray-100 dark:border-surface-800">
                  <div className="aspect-[3/4] bg-gray-200 dark:bg-surface-800 rounded-2xl mb-4" />
                  <div className="space-y-3 px-1">
                    <div className="flex items-center justify-between gap-2">
                       <div className="w-12 h-2 bg-gray-200 dark:bg-surface-800 rounded" />
                       <div className="h-px flex-1 bg-gray-100 dark:bg-surface-800" />
                       <div className="w-12 h-2 bg-gray-200 dark:bg-surface-800 rounded" />
                    </div>
                    <div className="h-5 bg-gray-200 dark:bg-surface-800 rounded w-3/4" />
                    <div className="flex items-end justify-between pt-2">
                      <div className="w-20 h-6 bg-gray-200 dark:bg-surface-800 rounded" />
                      <div className="w-20 h-8 bg-gray-200 dark:bg-surface-800 rounded-xl" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {!isLoading && currentProducts.length === 0 && (
            <div className="py-20 max-w-2xl mx-auto text-center bg-white dark:bg-surface-900 p-8 rounded-3xl border border-gray-200/80 dark:border-surface-800 shadow-xl">
               <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4">
                 {mode === 'real' ? <AlertCircle className="w-8 h-8" /> : <ShoppingBag className="w-8 h-8" />}
               </div>
               <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                 {mode === 'real' ? 'Kho dữ liệu Live Backend hiện chưa có sản phẩm' : 'Không tìm thấy sản phẩm phù hợp'}
               </h3>
               <p className="text-gray-500 dark:text-surface-400 text-sm leading-relaxed mb-6">
                 {mode === 'real' ? (
                   'Bạn đang xem ở cơ chế Thực tế (Live BE). Hiện tại trên Database chưa có sản phẩm secondhand nào được duyệt. Bạn có thể sang trang Quản trị để duyệt thêm sản phẩm hoặc bật sang chế độ Demo Giả lập để xem các mặt hàng hiệu mẫu!'
                 ) : (
                   'Vui lòng thử từ khóa tìm kiếm khác hoặc chọn lại danh mục Tất cả.'
                 )}
               </p>
               {mode === 'real' && (
                 <div className="flex justify-center gap-4">
                   <button
                     type="button"
                     onClick={() => {
                       setMode('mock');
                       localStorage.setItem('dealwear_secondhand_mode', 'mock');
                       globalThis.dispatchEvent(new CustomEvent('secondhand_mode_change', { detail: 'mock' }));
                       toast.success('Đã chuyển sang chế độ: 🧪 Giả Lập (Mock)');
                     }}
                     className="px-6 py-2.5 bg-brand-500 text-white rounded-xl text-xs font-bold shadow-lg hover:bg-brand-600 transition"
                   >
                     Xem Demo Giả Lập (24+ items)
                   </button>
                   <Link
                     to="/admin/secondhand"
                     className="px-6 py-2.5 bg-gray-900 text-white rounded-xl text-xs font-bold hover:bg-gray-800 transition"
                   >
                     Vào trang Quản trị Duyệt
                   </Link>
                 </div>
               )}
            </div>
          )}
          
          {!isLoading && currentProducts.length > 0 && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              {currentProducts.map((p) => (
                <MotionDiv 
                  key={p.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="group flex flex-col justify-between bg-white dark:bg-surface-900 p-3.5 rounded-3xl border border-gray-200/80 dark:border-surface-800/80 hover:border-emerald-500/50 hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 overflow-hidden"
                >
                  <div>
                    <Link to={`/products/${p.id}`} className="block relative aspect-[3/4] overflow-hidden rounded-2xl bg-gray-100 dark:bg-surface-800 mb-4 shadow-sm group-hover:shadow-lg transition duration-500">
                      <img loading="lazy" 
                        src={p.imageUrl} 
                        alt={p.name} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[1.5s]"
                      />
                      
                      {/* Minimalist Badge */}
                      <div className="absolute top-3 left-3">
                        <span className="px-3 py-1 bg-white/95 backdrop-blur-sm text-gray-900 text-[10px] font-black uppercase tracking-widest rounded-full shadow-md">
                          {p.condition}% New
                        </span>
                      </div>

                      <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                    </Link>

                    <div className="space-y-1.5 px-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">{p.category}</span>
                        <div className="h-px flex-1 bg-gray-100 dark:bg-surface-800" />
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Auth Only</span>
                      </div>
                      
                      <h3 className="text-sm md:text-base font-bold text-gray-900 dark:text-white tracking-tight leading-snug uppercase line-clamp-2 group-hover:text-emerald-600 transition-colors">
                        {p.name}
                      </h3>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-end justify-between pt-3 mt-3 border-t border-gray-100 dark:border-surface-800 gap-3 px-1">
                    <div className="space-y-0.5 min-w-0 flex-1 mr-2">
                      <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest hidden sm:block">Giá tốt</span>
                      <p className="text-base md:text-lg font-black text-emerald-600 dark:text-emerald-400 leading-none truncate" title={formatCurrency(p.price)}>{formatCurrency(p.price)}</p>
                    </div>
                    <a 
                      href={`https://zalo.me/${p.contactInfo || '0969581049'}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-1.5 px-3.5 py-2 bg-gray-900 hover:bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition w-full sm:w-auto shadow-md shrink-0 whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Liên hệ</span>
                    </a>
                  </div>
                </MotionDiv>
              ))}
            </div>
          )}

          {/* Pagination UI */}
          {!isLoading && totalPages > 1 && (
            <div className="mt-12 pt-6 border-t border-gray-100 dark:border-surface-800/60">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(p) => {
                  setCurrentPage(p);
                  document.getElementById('listing')?.scrollIntoView({ behavior: 'smooth' });
                }}
                totalItems={filteredProducts.length}
                itemsPerPage={itemsPerPage}
              />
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
               <button
                 type="button"
                 key={cat.name}
                 onClick={() => {
                   setSelectedCategory(cat.name);
                   document.getElementById('listing')?.scrollIntoView({ behavior: 'smooth' });
                 }}
                 className="group relative h-[280px] lg:h-[400px] overflow-hidden rounded-[2rem] bg-gray-900 text-left cursor-pointer w-full border border-transparent hover:border-emerald-500/50 hover:shadow-2xl transition-all duration-500"
               >
                  <img loading="lazy" 
                    src={cat.img} 
                    alt={cat.name} 
                    className="w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-110 transition duration-700"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />
                  
                  <div className="absolute bottom-8 left-8 right-8">
                     <cat.icon className="w-8 h-8 text-white mb-4 opacity-0 group-hover:opacity-100 -translate-y-4 group-hover:translate-y-0 transition duration-500" />
                     <h3 className="text-2xl font-black text-white uppercase tracking-tight">{cat.name}</h3>
                     <p className="text-gray-300 text-xs font-bold uppercase tracking-widest mt-1">{cat.count}</p>
                  </div>

                  <div className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition">
                     <ArrowUpRight className="w-5 h-5" />
                  </div>
               </button>
             ))}
          </div>
        </div>
      </section>

      {/* ──── Appraisal Drag & Drop & Form Section ──── */}
      <section className="bg-emerald-50/50 dark:bg-emerald-900/10 py-32 border-t border-gray-100 dark:border-surface-800">
         <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-16">
              <span className="text-emerald-600 font-black text-[10px] uppercase tracking-[0.4em] mb-4 block">Consign With Us</span>
              <h2 className="text-3xl lg:text-5xl font-black text-gray-900 dark:text-white tracking-tighter uppercase leading-none mb-6">
                Ký gửi sản phẩm<br/>
                <span className="text-emerald-600 italic">của bạn</span>
              </h2>
              <p className="text-gray-500 dark:text-surface-400 text-base max-w-2xl mx-auto font-medium">
                Điền thông tin và tải lên hình ảnh sản phẩm bạn muốn bán hoặc ký gửi. Chuyên gia của DealWear sẽ thẩm định và liên hệ với bạn trong vòng 24h.
              </p>
            </div>

            <div className="relative max-w-4xl mx-auto bg-white dark:bg-surface-900 rounded-[2.5rem] p-8 lg:p-10 shadow-2xl shadow-emerald-900/5 grid grid-cols-1 md:grid-cols-2 gap-10 overflow-hidden">
              
              {/* Overlay for Submitting / Success */}
              {(isSubmitting || isSuccess) && (
                <div className="absolute inset-0 z-50 bg-white/90 dark:bg-surface-900/90 backdrop-blur-sm flex flex-col items-center justify-center rounded-[2.5rem]">
                  {isSuccess ? (
                    <m.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center text-center">
                      <CheckCircle2 className="w-20 h-20 text-emerald-500 mb-6" />
                      <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight mb-2">Đã gửi yêu cầu thành công</h3>
                      <p className="text-gray-500 dark:text-surface-400 font-medium">Chúng tôi sẽ liên hệ với bạn qua số điện thoại cung cấp.</p>
                    </m.div>
                  ) : (
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-6" />
                      <h3 className="text-lg font-black text-emerald-600 uppercase tracking-widest animate-pulse">Đang xử lý dữ liệu...</h3>
                    </div>
                  )}
                </div>
              )}

              {/* Left: Image Upload */}
              <div 
                className={`relative border-2 border-dashed rounded-[2rem] transition duration-300 p-8 text-center flex flex-col items-center justify-center min-h-[350px] overflow-hidden ${
                  dragActive ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/20 scale-[1.02]' : 'border-gray-200 dark:border-surface-700 bg-gray-50/50 dark:bg-surface-800/50 hover:bg-gray-50 dark:hover:bg-surface-800'
                }`}
              >
                <input 
                  type="file" 
                  multiple
                  accept="image/*"
                  aria-label="Tải ảnh sản phẩm 2hand (tối đa 5 ảnh)"
                  onChange={handleFileChange}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  disabled={isSubmitting || isSuccess}
                />

                {selectedImages.length > 0 ? (
                  <div className="absolute inset-0 z-20 bg-white dark:bg-surface-900 flex flex-col p-4 overflow-y-auto">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-xs font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                        Đã chọn ({selectedImages.length}/5 ảnh)
                      </span>
                      <button 
                        type="button"
                        onClick={() => { setSelectedImages([]); setBase64Images([]); }}
                        className="text-xs font-bold text-danger-500 hover:underline z-30"
                      >
                        Xóa tất cả
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 flex-1">
                      {selectedImages.map((img, idx) => (
                        <div key={img.length > 100 ? img.substring(0, 50) + idx : img + idx} className="relative group/thumb border border-gray-200 dark:border-surface-700 rounded-xl overflow-hidden bg-gray-50 dark:bg-surface-800 aspect-square flex items-center justify-center">
                          <img loading="lazy" src={img} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                          <button 
                            type="button" 
                            aria-label="Xóa ảnh này"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedImages(prev => prev.filter((_, i) => i !== idx));
                              setBase64Images(prev => prev.filter((_, i) => i !== idx));
                            }}
                            className="absolute top-2 right-2 w-7 h-7 bg-danger-500 text-white rounded-full flex items-center justify-center shadow-md opacity-90 hover:opacity-100 hover:scale-110 transition z-30"
                          >
                            <X className="w-4 h-4" />
                          </button>
                          {idx === 0 && (
                            <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-emerald-600 text-white text-[9px] font-black uppercase rounded shadow">
                              Ảnh bìa
                            </span>
                          )}
                        </div>
                      ))}
                      {selectedImages.length < 5 && (
                        <label className="border-2 border-dashed border-gray-300 dark:border-surface-700 hover:border-emerald-500 rounded-xl aspect-square flex flex-col items-center justify-center cursor-pointer text-gray-400 hover:text-emerald-500 transition z-30">
                          <Plus className="w-6 h-6 mb-1" />
                          <span className="text-[10px] font-bold">Thêm ảnh</span>
                          <input 
                            type="file" 
                            multiple 
                            accept="image/*"
                            onChange={handleFileChange}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="w-20 h-20 bg-white dark:bg-surface-900 rounded-full flex items-center justify-center shadow-sm mb-6 pointer-events-none group-hover:scale-110 transition-transform">
                      <UploadCloud className={`w-8 h-8 ${dragActive ? 'text-emerald-500' : 'text-gray-400'}`} />
                    </div>
                    <h3 className="text-lg font-black text-gray-900 dark:text-white mb-2 pointer-events-none">
                      Kéo thả ảnh sản phẩm (Tối đa 5 ảnh)
                    </h3>
                    <p className="text-gray-400 text-sm font-medium mb-6 pointer-events-none">
                      (Định dạng PNG, JPG, JPEG)
                    </p>
                    <div className="px-8 py-3 bg-gray-900 text-white text-[10px] font-black uppercase tracking-widest rounded-full pointer-events-none">
                      Hoặc Click Chọn File
                    </div>
                  </>
                )}
              </div>

              {/* Right: Form */}
              <div className="flex flex-col justify-center space-y-5">
                  <div>
                    <label htmlFor="sh-name" className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Tên sản phẩm <span className="text-danger-500">*</span></label>
                    <input id="sh-name" type="text" name="name" value={formData.name} onChange={handleInputChange} aria-label="Tên sản phẩm" placeholder="VD: Túi Gucci Marmont size 22" className="w-full bg-gray-50 dark:bg-surface-800 border border-gray-200 dark:border-surface-700 rounded-xl px-4 py-3 text-sm font-medium text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 outline-none transition" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="relative">
                      <label htmlFor="sh-category" className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Danh mục <span className="text-danger-500">*</span></label>
                      <button
                        id="sh-category"
                        type="button"
                        onClick={() => { setIsCatOpen(!isCatOpen); setIsCondOpen(false); }}
                        className={`w-full flex items-center justify-between bg-gray-50 dark:bg-surface-800 border rounded-xl px-4 py-3 text-sm font-medium text-gray-900 dark:text-white transition-all ${
                          isCatOpen ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-gray-200 dark:border-surface-700'
                        }`}
                      >
                        <span>{formData.category}</span>
                        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isCatOpen ? 'rotate-180 text-emerald-500' : ''}`} />
                      </button>

                      {isCatOpen && (
                        <>
                          <div className="fixed inset-0 z-20" onClick={() => setIsCatOpen(false)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter') setIsCatOpen(false); }} aria-label="Close" />
                          <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-surface-800 border border-gray-100 dark:border-surface-700 rounded-2xl shadow-xl py-1.5 z-30 animate-in fade-in slide-in-from-top-2 duration-150 overflow-hidden">
                            {['Túi xách', 'Đồng hồ', 'Giày dép', 'Thời trang', 'Phụ kiện'].map((cat) => (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => {
                                  setFormData(prev => ({ ...prev, category: cat }));
                                  setIsCatOpen(false);
                                }}
                                className={`w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold transition-colors ${
                                  formData.category === cat
                                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-bold'
                                    : 'text-gray-700 dark:text-surface-200 hover:bg-gray-50 dark:hover:bg-surface-750'
                                }`}
                              >
                                <span>{cat}</span>
                                {formData.category === cat && <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>

                    <div className="relative">
                      <label htmlFor="sh-condition" className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Độ mới <span className="text-danger-500">*</span></label>
                      <button
                        id="sh-condition"
                        type="button"
                        onClick={() => { setIsCondOpen(!isCondOpen); setIsCatOpen(false); }}
                        className={`w-full flex items-center justify-between bg-gray-50 dark:bg-surface-800 border rounded-xl px-4 py-3 text-sm font-medium text-gray-900 dark:text-white transition-all ${
                          isCondOpen ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-gray-200 dark:border-surface-700'
                        }`}
                      >
                        <span className="truncate">{formData.condition}</span>
                        <ChevronDown className={`w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200 ${isCondOpen ? 'rotate-180 text-emerald-500' : ''}`} />
                      </button>

                      {isCondOpen && (
                        <>
                          <div className="fixed inset-0 z-20" onClick={() => setIsCondOpen(false)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter') setIsCondOpen(false); }} aria-label="Close" />
                          <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-surface-800 border border-gray-100 dark:border-surface-700 rounded-2xl shadow-xl py-1.5 z-30 animate-in fade-in slide-in-from-top-2 duration-150 overflow-hidden">
                            {['Mới 100% (New Tag)', '99% (Like New)', '95% (Rất mới)', '90% (Khá mới)', 'Dưới 90%'].map((cond) => (
                              <button
                                key={cond}
                                type="button"
                                onClick={() => {
                                  setFormData(prev => ({ ...prev, condition: cond }));
                                  setIsCondOpen(false);
                                }}
                                className={`w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold transition-colors ${
                                  formData.condition === cond
                                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-bold'
                                    : 'text-gray-700 dark:text-surface-200 hover:bg-gray-50 dark:hover:bg-surface-750'
                                }`}
                              >
                                <span>{cond}</span>
                                {formData.condition === cond && <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="sh-price" className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Mức giá mong muốn (VNĐ) <span className="text-danger-500">*</span></label>
                    <input id="sh-price" type="text" name="price" value={formData.price} onChange={handleInputChange} aria-label="Mức giá mong muốn (VNĐ)" placeholder="VD: 2.500.000" className="w-full bg-gray-50 dark:bg-surface-800 border border-gray-200 dark:border-surface-700 rounded-xl px-4 py-3 text-sm font-medium text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 outline-none transition" />
                  </div>
                  
                  <div>
                    <label htmlFor="sh-phone" className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Số điện thoại liên hệ <span className="text-danger-500">*</span></label>
                    <input id="sh-phone" type="text" name="phone" value={formData.phone} onChange={handleInputChange} aria-label="Số điện thoại liên hệ" placeholder="Nhập số điện thoại của bạn (VD: 0912345678)" className="w-full bg-gray-50 dark:bg-surface-800 border border-gray-200 dark:border-surface-700 rounded-xl px-4 py-3 text-sm font-medium text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 outline-none transition" />
                  </div>

                  {/* Honeypot field against spam bots - invisible to real users */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="sh-website">Website (Để trống nếu là người thật)</label>
                    <input 
                      id="sh-website" 
                      type="text" 
                      name="website" 
                      value={formData.website || ''} 
                      onChange={handleInputChange} 
                      tabIndex={-1} 
                      autoComplete="off" 
                    />
                  </div>

                 <button type="button" 
                   onClick={handleSubmitAppraisal}
                   disabled={isSubmitting || isSuccess}
                   className="w-full mt-2 px-8 py-4 bg-gray-900 hover:bg-emerald-600 text-white text-[11px] font-black uppercase tracking-widest rounded-xl transition shadow-lg shadow-gray-900/10 disabled:opacity-50 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                 >
                   Gửi Yêu Cầu Thẩm Định
                   <ArrowUpRight className="w-4 h-4" />
                 </button>
              </div>

            </div>
         </div>
      </section>
    </div>
  );
}
