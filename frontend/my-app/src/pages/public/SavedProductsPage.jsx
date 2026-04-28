import { Link } from 'react-router-dom';
import { Heart, PackageSearch } from 'lucide-react';
import { useSavedProducts } from '../../store/SavedProductsContext';
import ProductCard from '../../components/public/ProductCard';

export default function SavedProductsPage() {
  const { savedProducts, clearSavedProducts } = useSavedProducts();

  return (
    <div className="min-h-screen bg-gray-50 pt-[72px]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Heart className="w-8 h-8 text-rose-500 fill-rose-500" />
              Sản phẩm đã lưu
            </h1>
            <p className="text-gray-500 mt-2">
              Bạn có {savedProducts.length} sản phẩm trong danh sách yêu thích.
            </p>
          </div>
          
          {savedProducts.length > 0 && (
            <button
              onClick={() => {
                if(window.confirm('Bạn có chắc chắn muốn xóa toàn bộ danh sách đã lưu?')) {
                  clearSavedProducts();
                }
              }}
              className="px-4 py-2 text-sm font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors"
            >
              Xóa tất cả
            </button>
          )}
        </div>

        {/* Content */}
        {savedProducts.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-12 text-center">
            <div className="w-24 h-24 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <PackageSearch className="w-12 h-12 text-rose-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Chưa có sản phẩm nào</h2>
            <p className="text-gray-500 mb-8 max-w-md mx-auto">
              Bạn chưa lưu sản phẩm nào. Hãy dạo quanh cửa hàng và thả tim những deal ngon nhất để xem lại sau nhé!
            </p>
            <Link
              to="/products"
              className="inline-flex px-8 py-3.5 bg-gray-900 text-white font-semibold rounded-xl hover:bg-brand-600 transition-all shadow-xl shadow-gray-900/20"
            >
              Tiếp tục khám phá
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
            {savedProducts.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
