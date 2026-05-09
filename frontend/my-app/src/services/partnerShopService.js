import api from './api';

export const partnerShopService = {
  // --- PARTNER SHOPS ---
  
  searchShops: async (params = {}) => {
    const { data } = await api.get('/products/partner-shops', { params });
    return data;
  },

  getShopBySlug: async (slug) => {
    const { data } = await api.get(`/products/partner-shops/slug/${slug}`);
    return data;
  },

  getShopById: async (id) => {
    const { data } = await api.get(`/products/partner-shops/${id}`);
    return data;
  },

  createShop: async (shopData) => {
    const { data } = await api.post('/products/partner-shops', shopData);
    return data;
  },

  updateShop: async (id, shopData) => {
    const { data } = await api.put(`/products/partner-shops/${id}`, shopData);
    return data;
  },

  deleteShop: async (id) => {
    const { data } = await api.delete(`/products/partner-shops/${id}`);
    return data;
  },

  // --- SHOP PRODUCTS ---

  searchShopProducts: async (shopId, params = {}) => {
    const { data } = await api.get(`/products/partner-shops/${shopId}/products`, { params });
    return data;
  },

  addShopProduct: async (shopId, productData) => {
    const { data } = await api.post(`/products/partner-shops/${shopId}/products`, productData);
    return data;
  },

  updateShopProduct: async (shopId, productId, productData) => {
    const { data } = await api.put(`/products/partner-shops/${shopId}/products/${productId}`, productData);
    return data;
  },

  deleteShopProduct: async (shopId, productId) => {
    const { data } = await api.delete(`/products/partner-shops/${shopId}/products/${productId}`);
    return data;
  }
};
