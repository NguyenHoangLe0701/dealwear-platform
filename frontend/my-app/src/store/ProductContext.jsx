/**
 * ProductContext — Shared product state for Admin CRUD and Public website.
 * Admin adds/edits/deletes products → Public website reads them in real-time.
 * Data persists to localStorage so it survives page refreshes.
 */
import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';
import { mockProducts as initialProducts } from '../constants/dashboardData';

const ProductContext = createContext(null);

const STORAGE_KEY = 'dealwear_products';

/**
 * Load products from localStorage, fall back to mock data on first run.
 */
// URL migrations: map old broken URLs → new working URLs
const IMAGE_MIGRATIONS = {
  'https://images.unsplash.com/photo-1590658268037-6bf12f032f55': 'https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b',
  'https://images.unsplash.com/photo-1558618666-fcd25c85f82e': 'https://images.unsplash.com/photo-1565814329452-e1efa11c5b89',
};

function migrateImageUrl(url = '') {
  const base = url.split('?')[0];
  const newBase = IMAGE_MIGRATIONS[base];
  return newBase ? `${newBase}?w=600&h=600&fit=crop` : url;
}

function loadProducts() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Apply image URL migrations to fix any broken URLs from old data
        return parsed.map((p) => ({ ...p, imageUrl: migrateImageUrl(p.imageUrl) }));
      }
    }
  } catch { /* ignore parse errors */ }
  return [...initialProducts];
}

function saveProducts(products) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

export function ProductProvider({ children }) {
  const [products, setProducts] = useState(loadProducts);

  // Persist on every change
  const updateProducts = useCallback((updater) => {
    setProducts((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveProducts(next);
      return next;
    });
  }, []);

  // ──── CRUD Operations ────

  const addProduct = useCallback((product) => {
    updateProducts((prev) => {
      const maxId = prev.reduce((max, p) => Math.max(max, p.id), 0);
      const newProduct = {
        type: 'affiliate', // Default
        ...product,
        id: maxId + 1,
        status: product.status || 'active',
        createdAt: new Date().toISOString(),
      };
      return [...prev, newProduct];
    });
  }, [updateProducts]);

  const updateProduct = useCallback((id, updates) => {
    updateProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p))
    );
  }, [updateProducts]);

  const deleteProduct = useCallback((id) => {
    updateProducts((prev) => prev.filter((p) => p.id !== id));
  }, [updateProducts]);

  const getProductById = useCallback((id) => {
    return products.find((p) => p.id === Number(id)) || null;
  }, [products]);

  // ──── Query helpers (for public site) ────

  const activeProducts = useMemo(
    () => products.filter((p) => p.status === 'active'),
    [products]
  );

  const getCategories = useCallback(() => {
    const categoryMap = {};
    activeProducts.forEach((p) => {
      categoryMap[p.category] = (categoryMap[p.category] || 0) + 1;
    });
    return Object.entries(categoryMap).map(([name, count]) => ({ name, count }));
  }, [activeProducts]);

  const getFilteredProducts = useCallback(({ category, search, sort, type, condition } = {}) => {
    let result = [...activeProducts];

    if (type) {
      result = result.filter((p) => p.type === type);
    }

    if (condition) {
      result = result.filter((p) => p.condition === condition);
    }

    if (category && category !== 'Tất cả') {
      result = result.filter((p) => p.category === category);
    }

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      );
    }

    if (sort) {
      switch (sort) {
        case 'price-asc': result.sort((a, b) => a.price - b.price); break;
        case 'price-desc': result.sort((a, b) => b.price - a.price); break;
        case 'newest': result.sort((a, b) => b.id - a.id); break;
        case 'popular': result.sort((a, b) => b.stock - a.stock); break;
      }
    }

    return result;
  }, [activeProducts]);

  const getRelatedProducts = useCallback((productId, limit = 4) => {
    const product = products.find((p) => p.id === Number(productId));
    if (!product) return [];
    return activeProducts
      .filter((p) => p.id !== product.id && p.category === product.category)
      .slice(0, limit);
  }, [products, activeProducts]);

  const resetToDefaults = useCallback(() => {
    updateProducts([...initialProducts]);
  }, [updateProducts]);

  const value = useMemo(() => ({
    // All products (admin sees all)
    products,
    // Active products (public sees these)
    activeProducts,
    // CRUD
    addProduct,
    updateProduct,
    deleteProduct,
    getProductById,
    // Queries
    getCategories,
    getFilteredProducts,
    getRelatedProducts,
    // Utils
    resetToDefaults,
  }), [products, activeProducts, addProduct, updateProduct, deleteProduct, getProductById, getCategories, getFilteredProducts, getRelatedProducts, resetToDefaults]);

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
