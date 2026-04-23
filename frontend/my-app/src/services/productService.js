/**
 * Product Service — API layer for product data.
 * Currently uses mock data; ready to swap to real GET /api/products endpoint.
 */
import { mockProducts } from '../constants/dashboardData';

const SIMULATED_DELAY = 300;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Get all products (public, active only).
 */
export async function getProducts({ category, search, sort } = {}) {
  await delay(SIMULATED_DELAY);

  let products = mockProducts.filter((p) => p.status === 'active');

  if (category && category !== 'Tất cả') {
    products = products.filter((p) => p.category === category);
  }

  if (search) {
    const q = search.toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q)
    );
  }

  if (sort) {
    switch (sort) {
      case 'price-asc':
        products.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        products.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
        products.sort((a, b) => b.id - a.id);
        break;
      case 'popular':
        products.sort((a, b) => b.stock - a.stock);
        break;
      default:
        break;
    }
  }

  return products;
}

/**
 * Get a single product by ID.
 */
export async function getProductById(id) {
  await delay(SIMULATED_DELAY);
  const product = mockProducts.find((p) => p.id === Number(id));
  return product || null;
}

/**
 * Get products by category.
 */
export async function getProductsByCategory(category) {
  return getProducts({ category });
}

/**
 * Get featured products (top items for homepage).
 */
export async function getFeaturedProducts(limit = 8) {
  await delay(SIMULATED_DELAY);
  return mockProducts
    .filter((p) => p.status === 'active')
    .slice(0, limit);
}

/**
 * Get all available categories with product counts.
 */
export async function getCategories() {
  await delay(SIMULATED_DELAY);
  const active = mockProducts.filter((p) => p.status === 'active');
  const categoryMap = {};
  active.forEach((p) => {
    categoryMap[p.category] = (categoryMap[p.category] || 0) + 1;
  });
  return Object.entries(categoryMap).map(([name, count]) => ({ name, count }));
}

/**
 * Get related products (same category, excluding current).
 */
export async function getRelatedProducts(productId, limit = 4) {
  await delay(SIMULATED_DELAY);
  const product = mockProducts.find((p) => p.id === Number(productId));
  if (!product) return [];
  return mockProducts
    .filter((p) => p.id !== product.id && p.category === product.category && p.status === 'active')
    .slice(0, limit);
}
