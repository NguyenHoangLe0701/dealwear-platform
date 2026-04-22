/**
 * Application routes.
 * Admin routes nested under AdminLayout, Auth routes under AuthLayout.
 * Clean separation — public routes can be added later without conflicts.
 */
import { createBrowserRouter, Navigate } from 'react-router-dom';

// Layouts
import AuthLayout from '../layouts/AuthLayout';
import AdminLayout from '../layouts/AdminLayout';

// Auth pages
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import OAuth2RedirectHandler from '../pages/auth/OAuth2RedirectHandler';

// Admin pages
import DashboardPage from '../pages/admin/DashboardPage';
import ProductsPage from '../pages/admin/ProductsPage';
import OrdersPage from '../pages/admin/OrdersPage';
import CommissionsPage from '../pages/admin/CommissionsPage';
import UsersPage from '../pages/admin/UsersPage';
import CampaignsPage from '../pages/admin/CampaignsPage';
import ReportsPage from '../pages/admin/ReportsPage';
import SettingsPage from '../pages/admin/SettingsPage';

const router = createBrowserRouter([
  // ──── Auth routes ────
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/oauth2/redirect', element: <OAuth2RedirectHandler /> },
    ],
  },

  // ──── Admin routes ────
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'products', element: <ProductsPage /> },
      { path: 'orders', element: <OrdersPage /> },
      { path: 'commissions', element: <CommissionsPage /> },
      { path: 'users', element: <UsersPage /> },
      { path: 'campaigns', element: <CampaignsPage /> },
      { path: 'reports', element: <ReportsPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },

  // ──── Root redirect ────
  { path: '/', element: <Navigate to="/login" replace /> },

  // ──── Future: Public routes will go here ────
  // {
  //   path: '/',
  //   element: <PublicLayout />,
  //   children: [
  //     { index: true, element: <HomePage /> },
  //     { path: 'products', element: <PublicProductsPage /> },
  //   ],
  // },
]);

export default router;
