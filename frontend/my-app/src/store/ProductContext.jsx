import { createContext, useContext, useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';
import api from '../services/api';
import { MOCK_PRODUCTS as MOCK_SECONDHAND_PRODUCTS } from '../constants/mockSecondhandProducts';

const ProductContext = createContext(null);

export function ProductProvider({ children }) {
  
  // ──── Helper API Functions (Async) ────
  
  const fetchProductsApi = useCallback(async (params = {}) => {
    try {
      // 1. Fetch products from affiliate campaign service
      const response = await api.get('/affiliates/products/paged', { params });
      let affiliateItems = [];
      let pageData = { content: [], totalElements: 0, totalPages: 0 };

      if (response.data.code === 1000 && response.data.data) {
        pageData = response.data.data;
        affiliateItems = pageData.content || [];
      }

      // 2. If searching with a keyword, also fetch matching products from Partner Shop service
      if (params.keyword && params.keyword.trim()) {
        try {
          const partnerRes = await api.get('/products/partner-shops/public/products', {
            params: { keyword: params.keyword.trim(), size: params.size || 10, page: 0 }
          });
          if (partnerRes?.data?.content && Array.isArray(partnerRes.data.content)) {
            const partnerItems = partnerRes.data.content.map(item => ({
              ...item,
              image: item.imageUrl || item.image,
              price: item.dealwearPrice || item.price || item.shopPrice
            }));
            
            // Merge partner shop items with affiliate items, avoiding duplicate IDs
            const existingIds = new Set(affiliateItems.map(i => String(i.id)));
            const uniquePartnerItems = partnerItems.filter(i => !existingIds.has(String(i.id)));
            const combinedContent = [...uniquePartnerItems, ...affiliateItems];

            return {
              success: true,
              data: {
                ...pageData,
                content: combinedContent,
                totalElements: (pageData.totalElements || 0) + uniquePartnerItems.length
              }
            };
          }
        } catch (partnerErr) {
          console.warn('Could not fetch partner shop products for search:', partnerErr);
        }
      }

      return { success: true, data: pageData };
    } catch (err) {
      console.error('Error fetching products:', err);
      return { success: false, message: err.response?.data?.message || err.message };
    }
  }, []);

  const fetchProductByIdApi = useCallback(async (id) => {
    try {
      // 1. Kiểm tra nếu là sản phẩm Secondhand (Mã bắt đầu bằng SH- hoặc secondhand)
      if (String(id).startsWith('SH-') || String(id).includes('secondhand')) {
        // Thử lấy từ Live Backend trước
        try {
          const res = await api.get(`/products/secondhand/${id}`);
          if (res?.data) {
            const item = res.data?.data || res.data;
            if (item && item.id) {
              return { success: true, data: { ...item, isSecondhand: true } };
            }
          }
        } catch (err) {
          // Fallback sang cache / mock nếu Live BE chưa có endpoint hoặc chưa start
          console.warn('Live BE secondhand fetch failed, trying local cache:', err);
        }

        // Tìm trong bộ nhớ đệm localStorage v3
        try {
          const stored = localStorage.getItem('dealwear_secondhand_items:v3');
          if (stored) {
            const parsed = JSON.parse(stored);
            const found = parsed.find(i => String(i.id) === String(id));
            if (found) {
              return { success: true, data: { ...found, isSecondhand: true } };
            }
          }
        } catch (err) {
          console.warn('Local secondhand cache parse failed:', err);
        }

        // Tìm trong dữ liệu mẫu chuẩn của SecondhandPage
        const mockFound = MOCK_SECONDHAND_PRODUCTS.find(i => String(i.id) === String(id));
        if (mockFound) {
          return { success: true, data: { ...mockFound, isSecondhand: true } };
        }
      }

      // 2. Mặc định lấy sản phẩm Affiliate
      const response = await api.get(`/affiliates/products/${id}`);
      if (response.data.code === 1000) {
        return { success: true, data: response.data.data };
      }
      return { success: false, message: response.data.message || 'Product not found' };
    } catch (err) {
      // 3. Fallback: Nếu lỗi 404, thử kiểm tra lần cuối trong Secondhand storage phòng trường hợp ID không bắt đầu bằng SH-
      try {
        const stored = localStorage.getItem('dealwear_secondhand_items:v3');
        if (stored) {
          const parsed = JSON.parse(stored);
          const found = parsed.find(i => String(i.id) === String(id));
          if (found) {
            return { success: true, data: { ...found, isSecondhand: true } };
          }
        }
        const mockFound = MOCK_SECONDHAND_PRODUCTS.find(i => String(i.id) === String(id));
        if (mockFound) {
          return { success: true, data: { ...mockFound, isSecondhand: true } };
        }
      } catch (e) {
        console.warn('Fallback secondhand check failed:', e);
      }

      console.error('Error fetching product by id:', err);
      return { success: false, message: err.response?.data?.message || err.message };
    }
  }, []);

  const getCategoriesApi = useCallback(async () => {
    try {
      const response = await api.get('/products/categories');
      if (response.data && Array.isArray(response.data) && response.data.length > 0) {
        return { success: true, data: response.data };
      }
    } catch (err) {
      console.warn('Categories API fetch warning, fallback to defaults:', err);
    }
    return {
      success: true,
      data: [
        { name: 'Thời trang', count: '500+' },
        { name: 'Điện tử', count: '300+' },
        { name: 'Mỹ phẩm', count: '200+' },
        { name: 'Phụ kiện', count: '180+' },
        { name: 'Túi xách', count: '120+' }
      ]
    };
  }, []);

  // ──── CRUD Operations via API ────

  const addProduct = useCallback(async (product) => {
    try {
      const response = await api.post('/affiliates/products', { ...product, type: 'affiliate' });
      const result = response.data;
      if (result.code === 1000) {
        return { success: true, data: result.data };
      }
      return { success: false, message: result.message };
    } catch (err) {
      console.error('Error adding product:', err);
      return { success: false, message: err.response?.data?.message || 'Không thể kết nối đến máy chủ' };
    }
  }, []);

  const updateProduct = useCallback(async (id, updates) => {
    try {
      const response = await api.put(`/affiliates/products/${id}`, updates);
      const result = response.data;
      if (result.code === 1000) {
        return { success: true, data: result.data };
      }
      return { success: false, message: result.message };
    } catch (err) {
      console.error('Error updating product:', err);
      return { success: false, message: err.response?.data?.message || 'Không thể kết nối đến máy chủ' };
    }
  }, []);

  const deleteProduct = useCallback(async (id) => {
    try {
      const response = await api.delete(`/affiliates/products/${id}`);
      const result = response.data;
      if (result.code === 1000) {
         return { success: true };
      }
      return { success: false, message: result.message };
    } catch (err) {
      console.error('Error deleting product:', err);
      return { success: false, message: err.message };
    }
  }, []);

  // ──── Affiliate Redirector Logic ────
  const getAffiliateUrl = useCallback(async (productId, fallbackUrl) => {
    try {
      const response = await api.get(`/affiliates/products/${productId}/generate-secure-link`);
      const result = response.data;
      if (result.code === 1000 && result.data) {
        const rawBase = api.defaults.baseURL || '/api/v1';
        const origin = rawBase.startsWith('http')
          ? new URL(rawBase).origin
          : window.location.origin;
        return `${origin}${result.data}`;
      }
      return fallbackUrl || 'https://shopee.vn';
    } catch (err) {
      console.warn('Backend secure link unavailable, falling back to affiliate URL:', err);
      return fallbackUrl || 'https://shopee.vn';
    }
  }, []);

  const value = useMemo(() => ({
    fetchProductsApi,
    fetchProductByIdApi,
    getCategoriesApi,
    addProduct,
    updateProduct,
    deleteProduct,
    getAffiliateUrl
  }), [fetchProductsApi, fetchProductByIdApi, getCategoriesApi, addProduct, updateProduct, deleteProduct, getAffiliateUrl]);

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
}

ProductProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

// eslint-disable-next-line react-refresh/only-export-components
export function useProducts() {
  const context = useContext(ProductContext);
  if (!context) throw new Error('useProducts must be used within a ProductProvider');
  return context;
}
