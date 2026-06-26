import { createContext, useContext, useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';
import api from '../services/api';

const ProductContext = createContext(null);

export function ProductProvider({ children }) {
  
  // ──── Helper API Functions (Async) ────
  
  const fetchProductsApi = useCallback(async (params = {}) => {
    try {
      // params can include: page, size, keyword, categoryId, status, type, condition, sort
      const response = await api.get('/affiliates/products/paged', { params });
      if (response.data.code === 1000) {
        return { success: true, data: response.data.data }; // This should be a Page object (content, totalElements, etc.)
      }
      return { success: false, message: response.data.message || 'Failed to fetch products' };
    } catch (err) {
      console.error('Error fetching products:', err);
      return { success: false, message: err.response?.data?.message || err.message };
    }
  }, []);

  const fetchProductByIdApi = useCallback(async (id) => {
    try {
      const response = await api.get(`/affiliates/products/${id}`);
      if (response.data.code === 1000) {
        return { success: true, data: response.data.data };
      }
      return { success: false, message: response.data.message || 'Product not found' };
    } catch (err) {
      console.error('Error fetching product by id:', err);
      return { success: false, message: err.response?.data?.message || err.message };
    }
  }, []);

  const getCategoriesApi = useCallback(async () => {
     try {
       // Ideally this should be a backend endpoint. If not, we might need to rely on static categories or a specific API.
       // Assuming backend doesn't have a distinct endpoint, we might have to fetch the first page of products and extract, 
       // but for production it's better to have predefined categories or an API for it. 
       // We'll return static for now as a fallback or if there is an endpoint, we call it.
       // Let's use a static list for DealWear as a safe fallback.
       return { success: true, data: [
          { name: 'Thời trang', count: '500+' },
          { name: 'Túi xách', count: '120+' },
          { name: 'Phụ kiện', count: '80+' },
          { name: 'Giày dép', count: '150+' },
          { name: 'Mỹ phẩm', count: '200+' }
       ]};
     } catch (err) {
       console.error('Error fetching categories:', err);
       return { success: false, message: err.message };
     }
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
  const getAffiliateUrl = useCallback(async (productId) => {
    try {
      const response = await api.get(`/affiliates/products/${productId}/generate-secure-link`);
      const result = response.data;
      if (result.code === 1000) {
        const baseUrl = new URL(api.defaults.baseURL);
        return `${baseUrl.origin}${result.data}`;
      }
      return null;
    } catch (err) {
      console.error('Error generating secure link', err);
      return null;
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
