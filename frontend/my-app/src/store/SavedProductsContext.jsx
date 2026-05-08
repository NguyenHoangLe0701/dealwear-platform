/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect, useContext, useMemo, useCallback } from 'react';
import PropTypes from 'prop-types';

export const SavedProductsContext = createContext(null);

export function SavedProductsProvider({ children }) {
  const [savedProducts, setSavedProducts] = useState(() => {
    try {
      const stored = localStorage.getItem('dealwear_saved_products');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to parse saved products', error);
      return [];
    }
  });

  // Save to LocalStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('dealwear_saved_products', JSON.stringify(savedProducts));
  }, [savedProducts]);

  const toggleSaveProduct = useCallback((product) => {
    setSavedProducts((prev) => {
      const isSaved = prev.some((p) => p.id === product.id);
      if (isSaved) {
        return prev.filter((p) => p.id !== product.id);
      } else {
        return [...prev, product];
      }
    });
  }, []);

  const isSaved = useCallback((productId) => {
    return savedProducts.some((p) => p.id === productId);
  }, [savedProducts]);

  const clearSavedProducts = useCallback(() => {
    setSavedProducts([]);
  }, []);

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
