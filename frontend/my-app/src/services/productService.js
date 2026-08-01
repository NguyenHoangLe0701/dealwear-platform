/**
 * Product Service — API layer for product data.
 * Connects to real backend microservices to fetch products from Supabase.
 */
import api from './api';

// In-memory prefetch cache for instant 0ms page transition
const prefetchedCache = new Map();

/**
 * Get all products (public, active only) with optional filters.
 */
export async function getProducts(params = {}) {
  const { data } = await api.get('/affiliates/products/paged', { params });
  return data?.data || data; // handle typical ApiResponse wrapper
}

/**
 * Prefetch a single product by ID when user hovers over a product card.
 */
export function prefetchProduct(id) {
  if (!id || prefetchedCache.has(String(id))) return;
  api.get(`/affiliates/products/${id}`)
    .then(({ data }) => {
      const result = data?.data || data;
      if (result) {
        prefetchedCache.set(String(id), result);
      }
    })
    .catch(() => {
      // Ignore background prefetch errors
    });
}

/**
 * Get a single product by ID (uses prefetched RAM cache if available for 0ms load).
 */
export async function getProductById(id) {
  const key = String(id);
  if (prefetchedCache.has(key)) {
    const cached = prefetchedCache.get(key);
    prefetchedCache.delete(key); // consume once
    return cached;
  }
  const { data } = await api.get(`/affiliates/products/${id}`);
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
