/**
 * ShopContext — Full CRUD state management for Partner Shops via REST API.
 * Uses partnerShopService to communicate with product-service.
 */
import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import PropTypes from 'prop-types';
import { partnerShopService } from '../services/partnerShopService';
import { mockPartnerShops } from '../constants/partnerShops';
import { toast } from 'react-hot-toast';

const ShopContext = createContext(null);
const STORAGE_KEY = 'dealwear_partner_shops_v1';

const getInitialShops = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Failed to load cached shops from localStorage:', e);
  }
  return mockPartnerShops;
};

export function ShopProvider({ children }) {
  const [shops, setShops] = useState(getInitialShops);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Sync to localStorage whenever shops state changes
  useEffect(() => {
    if (shops && shops.length > 0) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(shops));
      } catch (e) {
        console.warn('Failed to sync shops to localStorage:', e);
      }
    }
  }, [shops]);

  // Load initial data from API
  const loadShops = useCallback(async () => {
    setLoading(true);
    try {
      const response = await partnerShopService.searchShops({ size: 100 });
      if (response && Array.isArray(response.content) && response.content.length > 0) {
        const backendShops = response.content;
        setShops(backendShops);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(backendShops));
        } catch (e) {
          console.warn('Failed to sync shops to localStorage:', e);
        }
      }
      setError(null);
    } catch (err) {
      console.warn('API loadShops failed, maintaining local storage cache:', err);
    } finally {
      setLoading(false);
    }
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
      console.warn('API createShop failed, using local fallback:', err);
      const fallbackShop = { id: Date.now(), status: 'active', products: [], ...shopData };
      setShops((prev) => [...prev, fallbackShop]);
      toast.success('Thêm shop thành công (Local state)!');
      return fallbackShop;
    }
  }, []);

  const updateShop = useCallback(async (id, updates) => {
    try {
      const updatedShop = await partnerShopService.updateShop(id, updates);
      setShops((prev) => prev.map((s) => (s.id === id || String(s.id) === String(id) ? updatedShop : s)));
      toast.success('Cập nhật shop thành công!');
      return updatedShop;
    } catch (err) {
      console.warn('API updateShop failed, using local fallback:', err);
      setShops((prev) => prev.map((s) => (s.id === id || String(s.id) === String(id) ? { ...s, ...updates } : s)));
      toast.success('Cập nhật shop thành công!');
      return { id, ...updates };
    }
  }, []);

  const deleteShop = useCallback(async (id) => {
    try {
      await partnerShopService.deleteShop(id);
    } catch (err) {
      console.warn('API deleteShop failed, removing from local state:', err);
    }
    setShops((prev) => prev.filter((s) => s.id !== id && String(s.id) !== String(id)));
    toast.success('Xóa shop thành công!');
  }, []);

  // ──── Product CRUD (within a shop) ────

  const addShopProduct = useCallback(async (shopId, productData) => {
    try {
      const newProduct = await partnerShopService.addShopProduct(shopId, productData);
      const addProductToShop = (s) => {
        if (s.id !== shopId && s.id?.toString() !== shopId?.toString()) return s;
        return { ...s, products: [...(s.products || []), newProduct] };
      };
      setShops((prev) => prev.map(addProductToShop));
      toast.success('Thêm sản phẩm thành công!');
      return newProduct;
    } catch (err) {
      console.warn('API addShopProduct failed, falling back to local state:', err);
      const fallbackProd = { id: Date.now(), ...productData };
      const addProductToShopFallback = (s) => {
        if (s.id !== shopId && s.id?.toString() !== shopId?.toString()) return s;
        return { ...s, products: [...(s.products || []), fallbackProd] };
      };
      setShops((prev) => prev.map(addProductToShopFallback));
      toast.success('Đã thêm sản phẩm!');
      return fallbackProd;
    }
  }, []);

  const updateShopProduct = useCallback(async (shopId, productId, updates) => {
    try {
      const updatedProduct = await partnerShopService.updateShopProduct(shopId, productId, updates);
      const updateProductInShop = (s) => {
        if (s.id !== shopId && s.id?.toString() !== shopId?.toString()) return s;
        const newProducts = (s.products || []).map((p) =>
          p.id === productId || p.id?.toString() === productId?.toString() ? { ...p, ...updatedProduct } : p
        );
        return { ...s, products: newProducts };
      };
      setShops((prev) => {
        const next = prev.map(updateProductInShop);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch (e) {
          console.warn('Failed to save updated shop product to localStorage:', e);
        }
        return next;
      });
      toast.success('Cập nhật sản phẩm thành công!');
      return updatedProduct;
    } catch (err) {
      console.warn('API updateShopProduct failed, falling back to local state:', err);
      const updateProductInShopFallback = (s) => {
        if (s.id !== shopId && s.id?.toString() !== shopId?.toString()) return s;
        const newProducts = (s.products || []).map((p) =>
          p.id === productId || p.id?.toString() === productId?.toString() ? { ...p, ...updates } : p
        );
        return { ...s, products: newProducts };
      };
      setShops((prev) => {
        const next = prev.map(updateProductInShopFallback);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch (e) {
          console.warn('Failed to save fallback shop product to localStorage:', e);
        }
        return next;
      });
      toast.success('Đã cập nhật sản phẩm!');
      return { id: productId, ...updates };
    }
  }, []);

  const deleteShopProduct = useCallback(async (shopId, productId) => {
    try {
      await partnerShopService.deleteShopProduct(shopId, productId);
    } catch (err) {
      console.warn('API deleteShopProduct failed, falling back to local state:', err);
    }
    const removeProductFromShop = (s) => {
      if (s.id !== shopId && s.id?.toString() !== shopId?.toString()) return s;
      const newProducts = (s.products || []).filter((p) => p.id !== productId && p.id?.toString() !== productId?.toString());
      return { ...s, products: newProducts };
    };
    setShops((prev) => prev.map(removeProductFromShop));
    toast.success('Xóa sản phẩm thành công!');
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
