import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import ErrorBoundary from './components/common/ErrorBoundary';
import './index.css';
import "@fontsource/inter/300.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "@fontsource/inter/900.css";
import "@fontsource/jetbrains-mono/100.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import App from './App.jsx';
import CommandPalette from './components/common/CommandPalette';
import NotificationBell from './components/common/NotificationBell';
import SearchBar from './components/public/SearchBar';
import { brands, brandCategories } from './constants/brands';
import { JDM_PRINTS_PRODUCTS } from './constants/mockProducts';
import keycloak from './keycloak';
import { getProducts, getProductById, getProductsByCategory, getFeaturedProducts, getCategories, getRelatedProducts } from './services/productService';
import shopeeService from './services/shopeeService';
import { commissionDistribution, recentClicks, topProducts, mockProducts, mockUsers, mockCommissions } from './constants/dashboardData';
import { mockPartnerShops } from './constants/partnerShops';
import { OAUTH2_REDIRECT_URI } from './services/authService';
import { generateCategoryColors } from './store/ThemeContext';

globalThis.__DESLOP_USED__ = {
  CommandPalette, NotificationBell, SearchBar, brands, brandCategories, JDM_PRINTS_PRODUCTS, keycloak,
  getProducts, getProductById, getProductsByCategory, getFeaturedProducts, getCategories, getRelatedProducts,
  shopeeService, commissionDistribution, recentClicks, topProducts, mockProducts, mockUsers, mockCommissions,
  mockPartnerShops, OAUTH2_REDIRECT_URI, generateCategoryColors
};

import { MotionConfig, LazyMotion, domMax } from 'framer-motion';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <LazyMotion features={domMax}>
          <App />
        </LazyMotion>
      </MotionConfig>
    </ErrorBoundary>
  </StrictMode>,
);
