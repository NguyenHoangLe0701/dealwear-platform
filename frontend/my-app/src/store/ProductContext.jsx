import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import PropTypes from 'prop-types';

const ProductContext = createContext(null);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

export function ProductProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ──── Fetch Products from API ────
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/affiliates/products`);
      const result = await response.json();
      if (result.code === 1000) {
        setProducts(result.data);
      } else {
        throw new Error(result.message || 'Failed to fetch products');
      }
    } catch (err) {
      console.error('Error fetching products:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // ──── CRUD Operations via API ────

  const addProduct = useCallback(async (product) => {
    try {
      const response = await fetch(`${API_URL}/affiliates/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...product, type: 'affiliate' }),
      });
      const result = await response.json();
      if (result.code === 1000) {
        setProducts((prev) => [...prev, result.data]);
        return result.data;
      }
    } catch (err) {
      console.error('Error adding product:', err);
    }
  }, []);

  const updateProduct = useCallback(async (id, updates) => {
    try {
      const response = await fetch(`${API_URL}/affiliates/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      const result = await response.json();
      if (result.code === 1000) {
        setProducts((prev) => prev.map((p) => (p.id === id ? result.data : p)));
        return result.data;
      }
    } catch (err) {
      console.error('Error updating product:', err);
    }
  }, []);

  const deleteProduct = useCallback(async (id) => {
    try {
      const response = await fetch(`${API_URL}/affiliates/products/${id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (result.code === 1000) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
      }
    } catch (err) {
      console.error('Error deleting product:', err);
    }
  }, []);

  const getProductById = useCallback((id) => {
    return products.find((p) => p.id === Number(id) || p.id === String(id)) || null;
  }, [products]);

  // ──── Affiliate Redirector Logic ────
  /**
   * Generates a secure redirect URL for affiliate links to prevent hijacking and scraping.
   * Instead of exposing the raw Shopee link, we use our backend redirector.
   */
  const getAffiliateUrl = useCallback((productId) => {
    return `${API_URL}/affiliates/products/go/${productId}`;
  }, []);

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

    if (type) result = result.filter((p) => p.type === type);
    if (condition) result = result.filter((p) => p.condition === condition);
    if (category && category !== 'Tất cả') result = result.filter((p) => p.category === category);

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q) ||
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
    const product = products.find((p) => p.id === Number(productId) || p.id === String(productId));
    if (!product) return [];
    return activeProducts
      .filter((p) => p.id !== product.id && p.category === product.category)
      .slice(0, limit);
  }, [products, activeProducts]);

  const value = useMemo(() => ({
    products,
    activeProducts,
    loading,
    error,
    addProduct,
    updateProduct,
    deleteProduct,
    getProductById,
    getAffiliateUrl,
    getCategories,
    getFilteredProducts,
    getRelatedProducts,
    refreshProducts: fetchProducts,
  }), [products, activeProducts, loading, error, addProduct, updateProduct, deleteProduct, getProductById, getAffiliateUrl, getCategories, getFilteredProducts, getRelatedProducts, fetchProducts]);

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
