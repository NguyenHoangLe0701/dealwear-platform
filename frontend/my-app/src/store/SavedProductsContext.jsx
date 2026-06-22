/* eslint-disable react-refresh/only-export-components, react-hooks/set-state-in-effect */
import { createContext, useState, useEffect, useContext, useMemo, useCallback } from 'react';
import PropTypes from 'prop-types';
import { AuthContext } from './AuthContext';

export const SavedProductsContext = createContext(null);

export function SavedProductsProvider({ children }) {
  const { user } = useContext(AuthContext);
  const [savedProducts, setSavedProducts] = useState(() => {
    try {
      const savedUserStr = localStorage.getItem('dealwear_user');
      const savedUser = savedUserStr ? JSON.parse(savedUserStr) : null;
      if (savedUser) {
        const stored = localStorage.getItem(`dealwear_saved_products_${savedUser.id}`);
        return stored ? JSON.parse(stored) : [];
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  useEffect(() => {
    if (user) {
      try {
        const stored = localStorage.getItem(`dealwear_saved_products_${user.id}`);
        setSavedProducts(stored ? JSON.parse(stored) : []);
      } catch (error) {
        console.error('Failed to parse saved products', error);
        setSavedProducts([]);
      }
    } else {
      setSavedProducts([]);
    }
  }, [user]);

  const toggleSaveProduct = useCallback((product) => {
    if (!user) return;
    setSavedProducts((prev) => {
      const isSaved = prev.some((p) => p.id === product.id);
      let updated;
      if (isSaved) {
        updated = prev.filter((p) => p.id !== product.id);
      } else {
        updated = [...prev, product];
      }
      localStorage.setItem(`dealwear_saved_products_${user.id}`, JSON.stringify(updated));
      return updated;
    });
  }, [user]);

  const isSaved = useCallback((productId) => {
    return savedProducts.some((p) => p.id === productId);
  }, [savedProducts]);

  const clearSavedProducts = useCallback(() => {
    if (!user) return;
    setSavedProducts([]);
    localStorage.removeItem(`dealwear_saved_products_${user.id}`);
  }, [user]);

  const value = useMemo(() => ({
    savedProducts,
    savedCount: savedProducts.length,
    toggleSaveProduct,
    isSaved,
    clearSavedProducts,
  }), [savedProducts, toggleSaveProduct, isSaved, clearSavedProducts]);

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
