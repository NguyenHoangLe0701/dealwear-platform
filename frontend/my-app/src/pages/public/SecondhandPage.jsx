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
  Search, SlidersHorizontal, AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { formatCurrency } from '../../utils/formatters';
import secondhandBg from '../../assets/secondhand_bg.png';
import api from '../../services/api';
import Pagination from '../../components/ui/Pagination';

const MOCK_PRODUCTS = [
  { id: 'SH-0999', name: 'Áo khoác The North Face Mountain Jacket', category: 'Thời trang', condition: 85, price: 450000, imageUrl: 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
  { id: 'SH-0998', name: 'Đồng Hồ Cartier Tank Louis Gold 18K', category: 'Đồng hồ', condition: 95, price: 145000000, imageUrl: 'https://images.unsplash.com/photo-1508615039623-a25605d2b022?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
  { id: 'SH-0997', name: 'Túi Hermès Birkin 30 Togo Gold Hardware', category: 'Túi xách', condition: 99, price: 350000000, imageUrl: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
  { id: 'SH-0996', name: 'Túi Saint Laurent LouLou Medium Shoulder Bag', category: 'Túi xách', condition: 96, price: 28000000, imageUrl: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
  { id: 'SH-0995', name: 'Nước Hoa Le Labo Santal 33 100ml', category: 'Phụ kiện', condition: 90, price: 3200000, imageUrl: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
  { id: 'SH-0994', name: 'Đồng Hồ Tag Heuer Carrera Chronograph', category: 'Đồng hồ', condition: 94, price: 68000000, imageUrl: 'https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
  { id: 'SH-0993', name: 'Túi Prada Re-Edition 2005 Nylon Mini Bag', category: 'Túi xách', condition: 97, price: 19500000, imageUrl: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
  { id: 'SH-0992', name: 'Đồng Hồ Patek Philippe Nautilus 5711 Blue', category: 'Đồng hồ', condition: 98, price: 1850000000, imageUrl: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
  { id: 'SH-0991', name: 'Giày Sneaker Balenciaga Defender White', category: 'Giày dép', condition: 92, price: 14500000, imageUrl: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
  { id: 'SH-0990', name: 'Kính Mát Gucci Aviator Metal Frame', category: 'Phụ kiện', condition: 99, price: 5800000, imageUrl: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
  { id: 'SH-0989', name: 'Túi Dior Saddle Bag Oblique Jacquard', category: 'Túi xách', condition: 95, price: 45000000, imageUrl: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
  { id: 'SH-0988', name: 'Áo Khoác Trench Coat Burberry Heritage', category: 'Thời trang', condition: 93, price: 24000000, imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
  { id: 'SH-0987', name: 'Túi Xách Da Bò Bottega Veneta Jodie Mini', category: 'Túi xách', condition: 98, price: 38000000, imageUrl: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
  { id: 'SH-0986', name: 'Giày Sneaker Gucci Ace Embroidered Sneaker', category: 'Giày dép', condition: 90, price: 7500000, imageUrl: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
  { id: 'SH-0985', name: 'Đồng Hồ Hublot Big Bang Bang Steel Ceramic', category: 'Đồng hồ', condition: 96, price: 210000000, imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
  { id: 'SH-0984', name: 'Áo Phông Loewe Anagram Embroidered T-Shirt', category: 'Thời trang', condition: 97, price: 6500000, imageUrl: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
  { id: 'SH-0983', name: 'Túi Celine Triomphe Canvas Ava Bag', category: 'Túi xách', condition: 99, price: 32000000, imageUrl: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
  { id: 'SH-0982', name: 'Giày Nike Dunk Low Retro White Black Panda', category: 'Giày dép', condition: 95, price: 2200000, imageUrl: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
  { id: 'SH-0981', name: 'Đồng Hồ Zenith Chronomaster Sport White', category: 'Đồng hồ', condition: 98, price: 185000000, imageUrl: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
  { id: 'SH-0980', name: 'Áo Hoodie Off-White Caravaggio Arrow', category: 'Thời trang', condition: 91, price: 8900000, imageUrl: 'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
  { id: 'SH-0979', name: 'Túi Givenchy Antigona Medium Leather Bag', category: 'Túi xách', condition: 94, price: 26000000, imageUrl: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
  { id: 'SH-0978', name: 'Giày Alexander McQueen Oversized Sneaker', category: 'Giày dép', condition: 93, price: 6800000, imageUrl: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
  { id: 'SH-0977', name: 'Kính Mát Celine CL40092I Acetate Sunglasses', category: 'Phụ kiện', condition: 99, price: 7200000, imageUrl: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
  { id: 'SH-0976', name: 'Ví Dài Louis Vuitton Zippy Wallet Monogram', category: 'Phụ kiện', condition: 95, price: 11500000, imageUrl: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=600&q=80', contactInfo: '0969581049' },
];

export default function SecondhandPage() {
  const [mode, setMode] = useState(() => {
    return localStorage.getItem('dealwear_secondhand_mode') || 'mock';
  });
  
  const [products, setProducts] = useState(MOCK_PRODUCTS);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');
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
    setCurrentPage(1);
  }, [selectedCategory, sortBy, searchKeyword]);

  const [isLoading, setIsLoading] = useState(true);
  
  // Drag and drop states
  const [dragActive, setDragActive] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [base64Image, setBase64Image] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    category: 'Túi xách',
    condition: 'Mới 100% (New Tag)',
    price: '',
    phone: ''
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
        const stored = localStorage.getItem('dealwear_secondhand_items:v2');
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
      if (res?.content) {
        setProducts(res.content);
      } else if (Array.isArray(res)) {
        setProducts(res);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error('Lỗi khi tải danh sách secondhand từ Live BE:', error);
      setProducts([]);
    } finally {
      setIsLoading(false);
      setCurrentPage(1);
    }
  }, [mode]);

  useEffect(() => {
    fetchProducts();
    const handleStorageUpdate = (e) => {
      if (!e.key || e.key === 'dealwear_secondhand_items:v2' || e.key === 'dealwear_secondhand_mode') {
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
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setBase64Image(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitAppraisal = async () => {
    if (!selectedImage) {
      toast.error('Vui lòng tải lên ảnh chụp sản phẩm ký gửi!');
      return;
    }
    if (!formData.name || !formData.name.trim()) {
      toast.error('Vui lòng nhập tên sản phẩm ký gửi!');
      return;
    }
    if (!formData.price || !formData.price.trim()) {
      toast.error('Vui lòng nhập mức giá mong muốn!');
      return;
    }
    if (!formData.phone || !formData.phone.trim()) {
      toast.error('Vui lòng nhập số điện thoại liên hệ!');
      return;
    }
    setIsSubmitting(true);
    
    const priceNum = Number.parseInt(formData.price.replace(/\D/g, ''), 10) || 0;
    const condMatch = /\d+/.exec(formData.condition);
    const condNum = Number.parseInt(condMatch?.[0] || '95', 10) || 95;

    if (mode === 'mock') {
      setTimeout(() => {
        const STORAGE_KEY = 'dealwear_secondhand_items:v2';
        let existingItems = [];
        try {
          const stored = localStorage.getItem(STORAGE_KEY);
          if (stored) existingItems = JSON.parse(stored);
        } catch (error) { console.error(error); }
        
        const newItem = {
          id: `SH-${Math.floor(1000 + Math.random() * 9000)}`,
          name: formData.name,
          seller: { name: 'Người dùng ẩn danh', email: formData.phone + '@demo.com', trustScore: 75 },
          category: formData.category,
          condition: condNum,
          price: priceNum,
          originalPrice: priceNum * 3,
          imageUrl: base64Image || selectedImage,
          description: `Sản phẩm ký gửi từ biểu mẫu trang chủ.\nLiên hệ SĐT: ${formData.phone}\nTình trạng chi tiết: ${formData.condition}`,
          status: 'PENDING',
          submittedAt: new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' })
        };
        
        existingItems.unshift(newItem);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(existingItems));
        globalThis.dispatchEvent(new Event('storage'));
        
        setIsSubmitting(false);
        setIsSuccess(true);
        setTimeout(() => {
          setSelectedImage(null);
          setBase64Image(null);
          setFormData({ name: '', category: 'Túi xách', condition: 'Mới 100% (New Tag)', price: '', phone: '' });
          setIsSuccess(false);
        }, 3000);
      }, 1000);
    } else {
      // Real BE mode
      try {
        const payload = {
          name: formData.name,
          sellerName: 'Người dùng ký gửi',
          sellerEmail: formData.phone + '@demo.com',
          category: formData.category,
          conditionPercent: condNum,
          price: priceNum,
          originalPrice: priceNum * 3,
          imageUrl: base64Image || 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&h=800&fit=crop',
          description: `Sản phẩm ký gửi từ biểu mẫu trang chủ.\nLiên hệ SĐT: ${formData.phone}\nTình trạng chi tiết: ${formData.condition}`
        };
        await api.post('/products/secondhand/submit', payload);
        setIsSubmitting(false);
        setIsSuccess(true);
        toast?.success?.('Đã gửi yêu cầu ký gửi lên Live BE thành công! Xin chờ kiểm duyệt.');
        setTimeout(() => {
          setSelectedImage(null);
          setBase64Image(null);
          setFormData({ name: '', category: 'Túi xách', condition: 'Mới 100% (New Tag)', price: '', phone: '' });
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

              <div className="relative flex items-center">
                <SlidersHorizontal className="absolute left-3.5 w-4 h-4 text-gray-400 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-gray-50 dark:bg-surface-800 border border-gray-200 dark:border-surface-700 rounded-2xl py-2.5 pl-10 pr-8 text-xs font-bold text-gray-700 dark:text-surface-200 focus:outline-none focus:border-emerald-500 cursor-pointer appearance-none"
                >
                  <option value="newest">Mới đăng nhất</option>
                  <option value="price_asc">Giá: Thấp đến cao</option>
                  <option value="price_desc">Giá: Cao đến thấp</option>
                </select>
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
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest hidden sm:block">Giá tốt</span>
                      <p className="text-base md:text-lg font-black text-emerald-600 dark:text-emerald-400 leading-none">{formatCurrency(p.price)}</p>
                    </div>
                    <a 
                      href={`https://zalo.me/${p.contactInfo || '0969581049'}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-1.5 px-3.5 py-2 bg-gray-900 hover:bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition w-full sm:w-auto shadow-md"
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
                  accept="image/*"
                  aria-label="Tải ảnh sản phẩm 2hand"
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
                    <img loading="lazy" src={selectedImage} alt="Preview" className="w-full h-full object-contain p-2" />
                    <button type="button" 
                      aria-label="Bỏ chọn ảnh"
                      onClick={() => setSelectedImage(null)}
                      className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform text-gray-500 hover:text-danger-500 z-30"
                      disabled={isSubmitting || isSuccess}
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="w-20 h-20 bg-white dark:bg-surface-900 rounded-full flex items-center justify-center shadow-sm mb-6 pointer-events-none group-hover:scale-110 transition-transform">
                      <UploadCloud className={`w-8 h-8 ${dragActive ? 'text-emerald-500' : 'text-gray-400'}`} />
                    </div>
                    <h3 className="text-lg font-black text-gray-900 dark:text-white mb-2 pointer-events-none">
                      Kéo thả ảnh sản phẩm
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
                    <div>
                      <label htmlFor="sh-category" className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Danh mục <span className="text-danger-500">*</span></label>
                      <select id="sh-category" name="category" value={formData.category} onChange={handleInputChange} aria-label="Danh mục" className="w-full bg-gray-50 dark:bg-surface-800 border border-gray-200 dark:border-surface-700 rounded-xl px-4 py-3 text-sm font-medium text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none transition appearance-none">
                        <option>Túi xách</option>
                        <option>Đồng hồ</option>
                        <option>Giày dép</option>
                        <option>Thời trang</option>
                        <option>Phụ kiện khác</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="sh-condition" className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Độ mới <span className="text-danger-500">*</span></label>
                      <select id="sh-condition" name="condition" value={formData.condition} onChange={handleInputChange} aria-label="Độ mới" className="w-full bg-gray-50 dark:bg-surface-800 border border-gray-200 dark:border-surface-700 rounded-xl px-4 py-3 text-sm font-medium text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none transition appearance-none">
                        <option>Mới 100% (New Tag)</option>
                        <option>99% (Like New)</option>
                        <option>95% (Rất mới)</option>
                        <option>90% (Khá mới)</option>
                        <option>Dưới 90%</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="sh-price" className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Mức giá mong muốn (VNĐ) <span className="text-danger-500">*</span></label>
                    <input id="sh-price" type="text" name="price" value={formData.price} onChange={handleInputChange} aria-label="Mức giá mong muốn (VNĐ)" placeholder="VD: 2.500.000" className="w-full bg-gray-50 dark:bg-surface-800 border border-gray-200 dark:border-surface-700 rounded-xl px-4 py-3 text-sm font-medium text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 outline-none transition" />
                  </div>
                  
                  <div>
                    <label htmlFor="sh-phone" className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Số điện thoại liên hệ <span className="text-danger-500">*</span></label>
                    <input id="sh-phone" type="text" name="phone" value={formData.phone} onChange={handleInputChange} aria-label="Số điện thoại liên hệ" placeholder="Nhập số điện thoại của bạn" className="w-full bg-gray-50 dark:bg-surface-800 border border-gray-200 dark:border-surface-700 rounded-xl px-4 py-3 text-sm font-medium text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 outline-none transition" />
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
