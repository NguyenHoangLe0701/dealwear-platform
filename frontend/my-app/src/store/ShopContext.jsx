/**
 * ShopContext — Full CRUD state management for Partner Shops via REST API.
 * Uses partnerShopService to communicate with product-service.
 */
import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import PropTypes from 'prop-types';
import { partnerShopService } from '../services/partnerShopService';
import { toast } from 'react-hot-toast';

const ShopContext = createContext(null);

export function ShopProvider({ children }) {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load initial data
  const loadShops = useCallback(async () => {
    setLoading(true);
    try {
      // For global context, we fetch a large page of active shops. 
      // In a real huge app, components would fetch their own pages.
      const response = await partnerShopService.searchShops({ size: 100 });
      setShops(response.content || []);
      setError(null);
    } catch (err) {
      console.error('Failed to load shops', err);
      // Silenced error state as per user request to remove popups
      // setError('Không thể tải danh sách cửa hàng');
    }
      setLoading(false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => loadShops(), 0);
    return () => clearTimeout(timer);
  }, [loadShops]);

  // ──── Shop CRUD ────

  const addShop = useCallback(async (shopData) => {
    try {
      const newShop = await partnerShopService.createShop(shopData);
      setShops((prev) => [...prev, newShop]);
      toast.success('Thêm shop thành công!');
      return newShop;
    } catch (err) {
      const msg = err.response?.data?.message || 'Lỗi khi thêm shop';
      toast.error(msg);
      throw err;
    }
  }, []);

  const updateShop = useCallback(async (id, updates) => {
    try {
      const updatedShop = await partnerShopService.updateShop(id, updates);
      setShops((prev) => prev.map((s) => (s.id === id ? updatedShop : s)));
      toast.success('Cập nhật shop thành công!');
      return updatedShop;
    } catch (err) {
      const msg = err.response?.data?.message || 'Lỗi khi cập nhật shop';
      toast.error(msg);
      throw err;
    }
  }, []);

  const deleteShop = useCallback(async (id) => {
    try {
      await partnerShopService.deleteShop(id);
      setShops((prev) => prev.filter((s) => s.id !== id));
      toast.success('Xóa shop thành công!');
    } catch (err) {
      const msg = err.response?.data?.message || 'Lỗi khi xóa shop';
      toast.error(msg);
      throw err;
    }
  }, []);

  // ──── Product CRUD (within a shop) ────

  const addShopProduct = useCallback(async (shopId, productData) => {
    try {
      const newProduct = await partnerShopService.addShopProduct(shopId, productData);
      const addProductToShop = (s) => {
        if (s.id !== shopId) return s;
        return { ...s, products: [...(s.products || []), newProduct] };
      };
      setShops((prev) => prev.map(addProductToShop));
      toast.success('Thêm sản phẩm thành công!');
      return newProduct;
    } catch (err) {
      const msg = err.response?.data?.message || 'Lỗi khi thêm sản phẩm';
      toast.error(msg);
      throw err;
    }
  }, []);

  const updateShopProduct = useCallback(async (shopId, productId, updates) => {
    try {
      const updatedProduct = await partnerShopService.updateShopProduct(shopId, productId, updates);
      const updateProductInShop = (s) => {
        if (s.id !== shopId) return s;
        const newProducts = (s.products || []).map((p) => (p.id === productId ? updatedProduct : p));
        return { ...s, products: newProducts };
      };
      setShops((prev) => prev.map(updateProductInShop));
      toast.success('Cập nhật sản phẩm thành công!');
      return updatedProduct;
    } catch (err) {
      const msg = err.response?.data?.message || 'Lỗi khi cập nhật sản phẩm';
      toast.error(msg);
      throw err;
    }
  }, []);

  const deleteShopProduct = useCallback(async (shopId, productId) => {
    try {
      await partnerShopService.deleteShopProduct(shopId, productId);
      const removeProductFromShop = (s) => {
        if (s.id !== shopId) return s;
        const newProducts = (s.products || []).filter((p) => p.id !== productId);
        return { ...s, products: newProducts };
      };
      setShops((prev) => prev.map(removeProductFromShop));
      toast.success('Xóa sản phẩm thành công!');
    } catch (err) {
      const msg = err.response?.data?.message || 'Lỗi khi xóa sản phẩm';
      toast.error(msg);
      throw err;
    }
  }, []);

  // ──── Query helpers (using local state for fast UI renders) ────

  const activeShops = useMemo(
    () => shops.filter((s) => s.status === 'ACTIVE' || s.status === 'active'),
    [shops]
  );

  const getShopBySlug = useCallback((slug) => {
    return shops.find((s) => s.slug === slug) || null;
  }, [shops]);

  const getShopById = useCallback((id) => {
    return shops.find((s) => s.id === Number(id)) || null;
  }, [shops]);

  const getAllShopProducts = useCallback(() => {
    return activeShops.flatMap((s) =>
      (s.products || []).flatMap((p) =>
        (p.status === 'ACTIVE' || p.status === 'active' || p.status === 'APPROVED' || p.status === 'approved')
          ? [{
              ...p,
              shopId: s.id,
              shopName: s.name,
              shopSlug: s.slug,
              shopLogo: s.logo,
              discountCode: s.discountCode,
              discountPercent: s.discountPercent,
              commissionRate: s.commissionRate,
              // Calculate discounted price
              discountedPrice: Math.round(p.dealwearPrice * (1 - s.discountPercent / 100)),
              savings: p.dealwearPrice - Math.round(p.dealwearPrice * (1 - s.discountPercent / 100)),
            }]
          : []
      )
    );
  }, [activeShops]);

  const getFeaturedShops = useCallback(() => {
    return activeShops.filter((s) => s.featured);
  }, [activeShops]);

  const stats = useMemo(() => {
    const totalProducts = shops.reduce((sum, s) => sum + (s.products?.length || 0), 0);
    const activeProductCount = shops.reduce((sum, s) =>
      sum + (s.products || []).filter((p) => p.status === 'ACTIVE' || p.status === 'active' || p.status === 'APPROVED' || p.status === 'approved').length, 0);

    return {
      totalShops: shops.length,
      activeShops: activeShops.length,
      totalProducts,
      activeProducts: activeProductCount,
    };
  }, [shops, activeShops]);

  const resetToDefaults = useCallback(() => {
    toast.error('Tính năng reset đã bị vô hiệu hóa vì dữ liệu hiện lưu trên Database');
  }, []);

  const value = useMemo(() => ({
    shops,
    activeShops,
    stats,
    loading,
    error,
    refreshShops: loadShops,
    // Shop CRUD
    addShop,
    updateShop,
    deleteShop,
    // Product CRUD
    addShopProduct,
    updateShopProduct,
    deleteShopProduct,
    // Queries
    getShopBySlug,
    getShopById,
    getAllShopProducts,
    getFeaturedShops,
    resetToDefaults,
  }), [shops, activeShops, stats, loading, error, loadShops, addShop, updateShop, deleteShop, addShopProduct, updateShopProduct, deleteShopProduct, getShopBySlug, getShopById, getAllShopProducts, getFeaturedShops, resetToDefaults]);

  return (
    <ShopContext.Provider value={value}>
      {children}
    </ShopContext.Provider>
  );
}

ShopProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

// eslint-disable-next-line react-refresh/only-export-components
export function useShops() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShops must be used within ShopProvider');
  return ctx;
}
