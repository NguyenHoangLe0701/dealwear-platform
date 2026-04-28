import { createContext, useState, useEffect, useContext } from 'react';

export const SavedProductsContext = createContext(null);

export function SavedProductsProvider({ children }) {
  const [savedProducts, setSavedProducts] = useState([]);

  // Load from LocalStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('dealwear_saved_products');
      if (stored) {
        setSavedProducts(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to parse saved products', error);
    }
  }, []);

  // Save to LocalStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('dealwear_saved_products', JSON.stringify(savedProducts));
  }, [savedProducts]);

  const toggleSaveProduct = (product) => {
    setSavedProducts((prev) => {
      const isSaved = prev.some((p) => p.id === product.id);
      if (isSaved) {
        return prev.filter((p) => p.id !== product.id);
      } else {
        return [...prev, product];
      }
    });
  };

  const isSaved = (productId) => {
    return savedProducts.some((p) => p.id === productId);
  };

  const clearSavedProducts = () => {
    setSavedProducts([]);
  };

  const value = {
    savedProducts,
    savedCount: savedProducts.length,
    toggleSaveProduct,
    isSaved,
    clearSavedProducts,
  };

  return (
    <SavedProductsContext.Provider value={value}>
      {children}
    </SavedProductsContext.Provider>
  );
}

export function useSavedProducts() {
  const context = useContext(SavedProductsContext);
  if (!context) {
    throw new Error('useSavedProducts must be used within a SavedProductsProvider');
  }
  return context;
}
