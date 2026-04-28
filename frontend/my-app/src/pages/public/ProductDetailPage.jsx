/**
 * ProductDetailPage — Detailed product view with hero image, info, affiliate CTA, related products.
 * Reads from shared ProductContext (managed by Admin).
 */
import { useMemo, useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ShoppingBag, Heart, Share2, ChevronRight, Star, Shield,
  Truck, RotateCcw, ArrowLeft, ExternalLink, Check, Package,
} from 'lucide-react';
import ProductCard from '../../components/public/ProductCard';
import { useProducts } from '../../store/ProductContext';
import { useSavedProducts } from '../../store/SavedProductsContext';
import { formatCurrency } from '../../utils/formatters';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { getProductById, getRelatedProducts } = useProducts();
  const { isSaved, toggleSaveProduct } = useSavedProducts();
  const [imgLoaded, setImgLoaded] = useState(false);

  const product = useMemo(() => getProductById(id), [getProductById, id]);
  const related = useMemo(() => getRelatedProducts(id, 4), [getRelatedProducts, id]);

  useEffect(() => {
    setImgLoaded(false);
    window.scrollTo(0, 0);
  }, [id]);

  if (!product) {
    return (
      <div className="min-h-screen bg-white pt-[72px] flex items-center justify-center">
        <div className="text-center">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-700 mb-2">Sản phẩm không tồn tại</h2>
          <p className="text-gray-400 mb-6">Sản phẩm bạn tìm kiếm không còn khả dụng.</p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-6 py-3 bg-brand-500 text-white font-semibold rounded-xl hover:bg-brand-600 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại
          </Link>
        </div>
      </div>
    );
  }

  const discount = product.discount !== undefined && product.discount > 0 
    ? product.discount 
    : (product.originalPrice ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0);

  const saved = isSaved(product.id);

  return (
    <div className="min-h-screen bg-white pt-[72px]">
      {/* Breadcrumb */}
      <div className="bg-gray-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Link to="/" className="hover:text-brand-600 transition-colors">Trang chủ</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to="/products" className="hover:text-brand-600 transition-colors">Sản phẩm</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to={`/products?category=${encodeURIComponent(product.category)}`} className="hover:text-brand-600 transition-colors">
              {product.category}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-gray-800 font-medium truncate max-w-[200px]">{product.name}</span>
          </div>
        </div>
      </div>

      {/* Product Detail */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Image Section */}
          <div className="relative group">
            <div className="aspect-square rounded-3xl overflow-hidden bg-gray-50 border border-gray-100">
              <img
                src={product.imageUrl}
                alt={product.name}
                onLoad={() => setImgLoaded(true)}
                className={`w-full h-full object-cover transition-all duration-700 ${
                  imgLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
                } group-hover:scale-105`}
              />
            </div>

            {/* Discount Badge */}
            {discount > 0 && (
              <div className="absolute top-4 left-4 px-3 py-1.5 bg-gradient-to-r from-rose-500 to-pink-500 text-white text-sm font-bold rounded-xl shadow-lg shadow-rose-500/30">
                -{discount}%
              </div>
            )}

            {/* Actions */}
            <div className="absolute top-4 right-4 flex flex-col gap-2">
              <button
                onClick={() => toggleSaveProduct(product)}
                className={`w-11 h-11 bg-white/90 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-lg transition-all hover:scale-110 ${saved ? 'text-rose-500' : 'text-gray-600 hover:text-rose-500 hover:bg-white'}`}
              >
                <Heart className={`w-5 h-5 ${saved ? 'fill-rose-500' : ''}`} />
              </button>
              <button className="w-11 h-11 bg-white/90 backdrop-blur-sm rounded-xl flex items-center justify-center text-gray-600 hover:text-brand-500 hover:bg-white shadow-lg transition-all hover:scale-110">
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Info Section */}
          <div className="flex flex-col">
            {/* Category */}
            <Link
              to={`/products?category=${encodeURIComponent(product.category)}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 w-fit rounded-full bg-brand-50 text-brand-600 text-xs font-semibold mb-4 hover:bg-brand-100 transition-colors"
            >
              {product.category}
            </Link>

            {/* Title */}
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 leading-tight mb-4">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-3 mb-6">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${i < 4 ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-200'}`}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-500">4.8 (256 đánh giá)</span>
              <span className="text-sm text-gray-400">|</span>
              <span className="text-sm text-emerald-600 font-medium">Đã bán 1.2K</span>
            </div>

            {/* Price */}
            <div className="flex items-end gap-3 mb-6 p-5 bg-gradient-to-r from-brand-50 to-purple-50 rounded-2xl border border-brand-100">
              <span className="text-3xl lg:text-4xl font-extrabold text-brand-600">
                {formatCurrency(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-lg text-gray-400 line-through pb-1">
                  {formatCurrency(product.originalPrice)}
                </span>
              )}
              {discount > 0 && (
                <span className="px-2.5 py-1 bg-rose-100 text-rose-600 text-sm font-bold rounded-lg">
                  Tiết kiệm {formatCurrency(product.originalPrice - product.price)}
                </span>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <div className="mb-8">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Mô tả sản phẩm</h3>
                <p className="text-gray-500 leading-relaxed">
                  {product.description}
                </p>
              </div>
            )}

            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <Shield className="w-5 h-5 text-emerald-500" />
                <div>
                  <p className="text-xs font-semibold text-gray-700">Chính hãng</p>
                  <p className="text-xs text-gray-400">100% authentic</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <Truck className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-xs font-semibold text-gray-700">Free Ship</p>
                  <p className="text-xs text-gray-400">Toàn quốc</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <RotateCcw className="w-5 h-5 text-amber-500" />
                <div>
                  <p className="text-xs font-semibold text-gray-700">Đổi trả</p>
                  <p className="text-xs text-gray-400">7 ngày miễn phí</p>
                </div>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mt-auto">
              <a
                href={product.affiliateLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-3 py-4 bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white font-bold text-base rounded-2xl shadow-xl shadow-brand-500/25 hover:shadow-brand-500/40 transition-all duration-300 hover:-translate-y-1 active:translate-y-0 group"
              >
                <ShoppingBag className="w-5 h-5" />
                Mua trên Shopee
                <ExternalLink className="w-4 h-4 opacity-70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <button
                onClick={() => toggleSaveProduct(product)}
                className={`px-6 py-4 font-semibold rounded-2xl transition-all duration-300 flex items-center justify-center gap-2 ${saved ? 'bg-rose-50 text-rose-500 hover:bg-rose-100' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}
              >
                <Heart className={`w-5 h-5 ${saved ? 'fill-rose-500' : ''}`} />
                <span className="sm:hidden lg:inline">{saved ? 'Đã yêu thích' : 'Yêu thích'}</span>
              </button>
            </div>

            {/* Trust */}
            <div className="mt-6 flex items-center gap-2 text-xs text-gray-400">
              <Check className="w-3.5 h-3.5 text-emerald-500" />
              <span>Bạn sẽ được chuyển sang Shopee để hoàn tất đơn hàng an toàn</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="py-12 lg:py-16 bg-gray-50 border-t border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-8">
              <div>
                <h2 className="text-2xl lg:text-3xl font-bold text-gray-900">Sản phẩm liên quan</h2>
                <p className="text-gray-500 mt-1">Các sản phẩm tương tự bạn có thể thích</p>
              </div>
              <Link
                to={`/products?category=${encodeURIComponent(product.category)}`}
                className="hidden sm:inline-flex items-center gap-1 text-brand-600 font-semibold text-sm hover:text-brand-700 transition-colors group"
              >
                Xem thêm
                <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
              {related.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
