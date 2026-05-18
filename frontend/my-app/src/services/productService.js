/**
 * Product Service — API layer for product data.
 * Connects to real backend microservices to fetch products from Supabase.
 */
import api from './api';

/**
 * Get all products (public, active only) with optional filters.
 */
export async function getProducts(params = {}) {
  const { data } = await api.get('/products', { params });
  return data?.data || data; // handle typical ApiResponse wrapper
}

/**
 * Get a single product by ID.
 */
export async function getProductById(id) {
  const { data } = await api.get(`/products/${id}`);
  return data?.data || data;
}

/**
 * Get products by category.
 */
export async function getProductsByCategory(category) {
  const { data } = await api.get('/products', { params: { category } });
  return data?.data || data;
}

/**
 * Get featured products (top items for homepage).
 */
export async function getFeaturedProducts(limit = 8) {
  const { data } = await api.get('/products/featured', { params: { limit } });
  return data?.data || data;
}

/**
 * Get all available categories with product counts.
 */
export async function getCategories() {
  const { data } = await api.get('/products/categories');
  return data?.data || data;
}

/**
 * Get related products (same category, excluding current).
 */
export async function getRelatedProducts(productId, limit = 4) {
  const { data } = await api.get(`/products/${productId}/related`, { params: { limit } });
  return data?.data || data;
}
