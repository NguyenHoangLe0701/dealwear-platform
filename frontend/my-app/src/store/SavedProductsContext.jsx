/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useContext, useMemo, useCallback, useEffect } from 'react';
import PropTypes from 'prop-types';
import { AuthContext } from './AuthContext';
import api from '../services/api';

export const SavedProductsContext = createContext(null);

export function SavedProductsProvider({ children }) {
  const { user } = useContext(AuthContext);
  
  // Danh sách CÁC PRODUCT OBJECT hoàn chỉnh
  const [savedProducts, setSavedProducts] = useState([]);
  const [loadingFavorites, setLoadingFavorites] = useState(false);

  // Sync cache khi chưa đăng nhập
  const getLocalFavorites = () => {
    try {
      const stored = localStorage.getItem('dealwear_local_favorites');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  };

  const setLocalFavorites = (products) => {
    localStorage.setItem('dealwear_local_favorites', JSON.stringify(products));
  };

  // Fetch từ Backend khi đăng nhập
  const fetchBackendFavorites = useCallback(async () => {
    if (!user) return;
    try {
      setLoadingFavorites(true);
      const res = await api.get('/favorites');
      if (res.data.code === 1000) {
        setSavedProducts(res.data.data || []);
      }
      setLoadingFavorites(false);
    } catch (error) {
      console.error('Failed to fetch backend favorites', error);
      setLoadingFavorites(false);
    }
  }, [user]);

  // Sync logic: Gộp local storage lên backend khi vừa login
  useEffect(() => {
    const initFavorites = async () => {
      if (user) {
        const localFavs = getLocalFavorites();
        if (localFavs.length > 0) {
          try {
            // Gửi các ID local lên backend để sync
            const productIds = localFavs.map(p => p.id);
            await api.post('/favorites/sync', productIds);
            // Xóa local cache sau khi sync thành công
            localStorage.removeItem('dealwear_local_favorites');
          } catch (e) {
            console.error('Sync failed', e);
          }
        }
        await fetchBackendFavorites();
      } else {
        // Khi chưa đăng nhập, dùng local cache
        setSavedProducts(getLocalFavorites());
      }
    };
    initFavorites();
  }, [user, fetchBackendFavorites]);

  // Sync state thay đổi xuông localStorage nếu chưa đăng nhập
  useEffect(() => {
    if (!user && !loadingFavorites) {
      setLocalFavorites(savedProducts);
    }
  }, [savedProducts, user, loadingFavorites]);

  const toggleSaveProduct = useCallback(async (product) => {
    // 1. Cập nhật state UI ngay lập tức (Optimistic Update)
    setSavedProducts((prev) => {
      const isSaved = prev.some((p) => p.id === product.id);
      const updated = isSaved 
          ? prev.filter((p) => p.id !== product.id)
          : [product, ...prev]; // Thêm lên đầu danh sách

      return updated;
    });

    // 3. Nếu đã đăng nhập, gọi API để lưu vào DB
    if (user) {
      try {
        await api.post(`/favorites/${product.id}`);
      } catch (e) {
        console.error('Lỗi khi toggle favorite', e);
        // Rollback lại state nếu API lỗi
        fetchBackendFavorites(); 
      }
    }
  }, [user, fetchBackendFavorites]);

  const isSaved = useCallback((productId) => {
    // Convert to String to safely compare (since backend may return ID as Number or String)
    return savedProducts.some((p) => String(p.id) === String(productId));
  }, [savedProducts]);

  const clearSavedProducts = useCallback(async () => {
    setSavedProducts([]);
    if (user) {
      try {
        await api.delete('/favorites');
      } catch (e) {
        console.error('Failed to clear favorites on backend', e);
        fetchBackendFavorites();
      }
    } else {
      localStorage.removeItem('dealwear_local_favorites');
    }
  }, [user, fetchBackendFavorites]);

  const value = useMemo(() => ({
    savedProducts,
    savedCount: savedProducts.length,
    loadingFavorites,
    toggleSaveProduct,
    isSaved,
    clearSavedProducts,
    refreshFavorites: fetchBackendFavorites
  }), [savedProducts, loadingFavorites, toggleSaveProduct, isSaved, clearSavedProducts, fetchBackendFavorites]);

  return (
    <SavedProductsContext.Provider value={value}>
      {children}
    </SavedProductsContext.Provider>
  );
}

SavedProductsProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export function useSavedProducts() {
  const context = useContext(SavedProductsContext);
  if (!context) {
    throw new Error('useSavedProducts must be used within a SavedProductsProvider');
  }
  return context;
}
