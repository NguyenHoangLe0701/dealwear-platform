/**
 * HomePage — Public homepage with hero, featured products, categories, value props.
 */
import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';

import HeroBanner from '../../components/public/HeroBanner';
import ProductCard from '../../components/public/ProductCard';
import CategoryCard from '../../components/public/CategoryCard';
import PromoBanner from '../../components/public/PromoBanner';
import HomeProcessTabs from '../../components/public/HomeProcessTabs';
import HomeDifferent from '../../components/public/HomeDifferent';
import HomeTestimonials from '../../components/public/HomeTestimonials';
import HomeFAQ from '../../components/public/HomeFAQ';
import { useProducts } from '../../store/ProductContext';
import { AuthContext } from '../../store/AuthContext';
import api from '../../services/api';

export default function HomePage() {
  const { getCategoriesApi } = useProducts();
  const { isAuthenticated } = useContext(AuthContext);

  const DEFAULT_CATEGORIES = [
    { name: 'Thời trang', count: '500+' },
    { name: 'Túi xách', count: '120+' },
    { name: 'Phụ kiện', count: '80+' },
    { name: 'Giày dép', count: '150+' },
    { name: 'Mỹ phẩm', count: '200+' }
  ];

  const [shopeeProducts, setShopeeProducts] = useState([]);
  const [partnerProducts, setPartnerProducts] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [isLoadingShopee, setIsLoadingShopee] = useState(true);
  const [isLoadingPartner, setIsLoadingPartner] = useState(true);

  useEffect(() => {
    let ignore = false;

    const parseProducts = (result, isPartner) => {
      if (result.status !== 'fulfilled' || !result.value?.data) return [];
      const raw = result.value.data;
      const content = raw.content || raw.data?.content || (Array.isArray(raw) ? raw : []);
      return content.slice(0, 8).map(p => ({
        ...p,
        isPartner,
        price: Number(isPartner ? (p.dealwearPrice || p.price || 0) : (p.price || p.dealwearPrice || 0)),
        originalPrice: Number(isPartner ? (p.shopPrice || p.originalPrice || 0) : (p.originalPrice || p.shopPrice || 0)),
        imageUrl: p.imageUrl || p.image || '',
      }));
    };

    const parseCategories = (result) => {
      if (result.status !== 'fulfilled' || !result.value?.success || !Array.isArray(result.value?.data)) {
        return null;
      }
      const apiCats = result.value.data;
      if (apiCats.length === 0) return null;
      const rootCats = apiCats.filter(c => !c.parentId && !c.parent);
      return rootCats.length >= 5 ? rootCats.slice(0, 5) : apiCats.slice(0, 5);
    };
    
    const loadData = async () => {
      setIsLoadingShopee(true);
      setIsLoadingPartner(true);

      const [shopeeRes, partnerRes, categoriesResult] = await Promise.allSettled([
        api.get('/affiliates/products/paged', { params: { page: 0, size: 8, status: 'active' } }),
        api.get('/products/partner-shops/public/products', { params: { page: 0, size: 8, status: 'APPROVED' } }),
        getCategoriesApi()
      ]);
      
      if (ignore) return;

      setShopeeProducts(parseProducts(shopeeRes, false));
      setIsLoadingShopee(false);

      setPartnerProducts(parseProducts(partnerRes, true));
      setIsLoadingPartner(false);

      const rootCats = parseCategories(categoriesResult);
      if (rootCats) {
        setCategories(rootCats);
      }
    };

    loadData();

    return () => {
      ignore = true;
    };
  }, [getCategoriesApi]);

  const renderProductGrid = (productList, isLoading) => {
    if (isLoading) {
      return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} className="animate-pulse bg-gray-200 dark:bg-surface-700 h-64 rounded-xl"></div>
          ))}
        </div>
      );
    }
    if (productList.length > 0) {
      return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
          {productList.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      );
    }
    return (
      <div className="text-center text-gray-500 py-10">Chưa có sản phẩm nào.</div>
    );
  };

  return (
    <div>
      {/* Hero Banner */}
      <HeroBanner />

      {/* Active Campaign Promos */}
      <PromoBanner />

      {/* Featured Shopee / Platform Hot Deals */}
      <section className="py-10 lg:py-16 bg-white dark:bg-surface-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className="h-px w-6 bg-brand-500" />
                <span className="text-brand-600 dark:text-brand-400 text-xs font-bold tracking-[0.25em] uppercase">Hot Deals</span>
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white">
                Sản phẩm nổi bật
              </h2>
              <p className="text-gray-500 dark:text-surface-400 mt-2">Deals tốt nhất từ các sàn thương mại điện tử</p>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-brand-600 font-semibold text-sm hover:text-brand-700 transition-colors group"
            >
              Xem tất cả Deals
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          {renderProductGrid(shopeeProducts, isLoadingShopee)}
        </div>
      </section>

      {/* New Partner Shop Products (Max 8 items) */}
      <section className="py-10 lg:py-16 bg-gray-50/70 dark:bg-surface-850 border-t border-gray-100 dark:border-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className="h-px w-6 bg-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400 text-xs font-bold tracking-[0.25em] uppercase">Partner Collection</span>
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white">
                Sản phẩm mới từ Đối tác
              </h2>
              <p className="text-gray-500 dark:text-surface-400 mt-2">Cập nhật mới nhất từ các Cửa hàng đối tác chính thức</p>
            </div>
            <Link
              to="/shops"
              className="inline-flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-sm hover:text-emerald-700 transition-colors group"
            >
              Khám phá tất cả Shop
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          {renderProductGrid(partnerProducts, isLoadingPartner)}
        </div>
      </section>

      {/* Categories */}
      <section className="pt-8 lg:pt-10 pb-12 lg:pb-16 bg-gray-50 dark:bg-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-3">
              <span className="h-px w-8 bg-brand-500" />
              <span className="text-brand-600 dark:text-brand-400 text-xs font-bold tracking-[0.25em] uppercase">Danh mục</span>
              <span className="h-px w-8 bg-brand-500" />
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-3">
              Khám phá theo danh mục
            </h2>
            <p className="text-gray-500 dark:text-surface-400 max-w-2xl mx-auto">
              Tìm kiếm sản phẩm yêu thích theo từng danh mục, với hàng trăm lựa chọn cho bạn
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-6">
            {categories.map((cat) => (
              <CategoryCard 
                key={cat.name || cat.id} 
                name={cat.name} 
                count={cat.count || (cat.productCount ? `${cat.productCount}+` : '100+')} 
              />
            ))}
          </div>
        </div>
      </section>

      {/* HomeDifferent — The section with the Snake/Ribbon Effect */}
      <HomeDifferent />

      {/* New Sections Inspired by ht.html */}
      <HomeProcessTabs />
      <HomeTestimonials />
      <HomeFAQ />

      {/* CTA Banner — Zipchat capsule style */}
      {!isAuthenticated && (
        <section className="py-16 bg-white dark:bg-surface-900">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div
              className="relative overflow-hidden rounded-[40px] p-12 lg:p-20 text-center bg-linear-to-br from-[#EBF4FF] to-[#F0E8FF] dark:from-surface-800 dark:to-surface-900"
            >
              {/* Blob decorations */}
              <div className="absolute -top-16 -right-16 w-56 h-56 bg-blue-200/40 dark:bg-blue-900/20 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-purple-200/30 dark:bg-purple-900/20 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 dark:bg-surface-800/60 backdrop-blur-sm text-gray-600 dark:text-surface-300 text-xs font-bold mb-6 border border-white/80 dark:border-surface-700/80">
                  <Star className="w-3.5 h-3.5 text-yellow-500 fill-current" />
                  Tham gia miễn phí ngay hôm nay
                </div>
                <h2 className="text-3xl lg:text-5xl font-black text-gray-900 dark:text-white mb-5 leading-tight">
                  Sẵn sàng săn deals{' '}
                  <span className="text-brand-500">cực đỉnh?</span>
                </h2>
                <p className="text-[15px] text-gray-500 dark:text-surface-400 mb-10 max-w-xl mx-auto leading-relaxed">
                  Tham gia cùng 50,000+ người đang tiết kiệm trung bình 35% mỗi đơn hàng với DealWear.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link
                    to="/products"
                    className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-gray-900 dark:bg-brand-600 hover:bg-gray-700 dark:hover:bg-brand-700 text-white font-bold rounded-full shadow-lg transition duration-300 hover:-translate-y-0.5 group"
                  >
                    Xem Deals Hôm Nay
                    <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white dark:bg-surface-900 hover:bg-gray-50 dark:hover:bg-surface-800 text-gray-700 dark:text-surface-200 font-semibold rounded-full border border-gray-200 dark:border-surface-700 shadow-sm transition duration-300"
                  >
                    Tạo tài khoản miễn phí
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
