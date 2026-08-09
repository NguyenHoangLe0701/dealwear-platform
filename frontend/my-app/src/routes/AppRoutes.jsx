/**
 * Application routes.
 * Public routes under PublicLayout, Admin routes under AdminLayout, Auth under AuthLayout.
 * Clean separation — public site is completely independent from admin.
 */
import { createBrowserRouter, Navigate } from 'react-router-dom';

// Layouts
import AuthLayout from '../layouts/AuthLayout';
import AdminLayout from '../layouts/AdminLayout';
import PublicLayout from '../layouts/PublicLayout';

// Auth pages
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import OAuth2RedirectHandler from '../pages/auth/OAuth2RedirectHandler';

// Admin pages
import DashboardPage from '../pages/admin/DashboardPage';
import ProductsPage from '../pages/admin/ProductsPage';
import AffiliateApplicationsAdminPage from '../pages/admin/AffiliateApplicationsAdminPage';
import CommissionsPage from '../pages/admin/CommissionsPage';
import UsersPage from '../pages/admin/UsersPage';
import CampaignsPage from '../pages/admin/CampaignsPage';
import ReportsPage from '../pages/admin/ReportsPage';
import AnalyticsPage from '../pages/admin/AnalyticsPage';
import SettingsPage from '../pages/admin/SettingsPage';
import SecondhandAdminPage from '../pages/admin/SecondhandAdminPage';
import PartnerShopsPage from '../pages/admin/PartnerShopsPage';
import ShopConsolePage from '../pages/admin/ShopConsolePage';
import WebhookLogsPage from '../pages/admin/WebhookLogsPage';
import ComplaintsPage from '../pages/admin/ComplaintsPage';
import NotificationsPage from '../pages/admin/NotificationsPage';
import CrawlerJobsPage from '../pages/admin/CrawlerJobsPage';
import AiProcessingPage from '../pages/admin/AiProcessingPage';
import WorkflowStatusPage from '../pages/admin/WorkflowStatusPage';
import CategoryManagementPage from '../pages/admin/CategoryManagementPage';
import SystemHealthPage from '../pages/admin/SystemHealthPage';

// Public pages
import HomePage from '../pages/public/HomePage';
import PublicProductsPage from '../pages/public/PublicProductsPage';
import ProductDetailPage from '../pages/public/ProductDetailPage';
import JdmProductDetailPage from '../pages/public/JdmProductDetailPage';
import AboutPage from '../pages/public/AboutPage';
import BlogPage from '../pages/public/BlogPage';
import CareersPage from '../pages/public/CareersPage';
import TermsPage from '../pages/public/TermsPage';
import ShoppingGuidePage from '../pages/public/ShoppingGuidePage';
import ReturnPolicyPage from '../pages/public/ReturnPolicyPage';
import FAQPage from '../pages/public/FAQPage';
import ContactPage from '../pages/public/ContactPage';
import SecondhandPage from '../pages/public/SecondhandPage';
import ProfilePage from '../pages/public/ProfilePage';
import SavedProductsPage from '../pages/public/SavedProductsPage';
import ShopsPage from '../pages/public/ShopsPage';
import ShopDetailPage from '../pages/public/ShopDetailPage';
import ErrorPage from '../pages/public/ErrorPage';
import AffiliateApplyPage from '../pages/public/AffiliateApplyPage';

import SupportPage from '../pages/user/SupportPage';

const router = createBrowserRouter([
  // ──── Public routes ────
  {
    element: <PublicLayout />,
    errorElement: <ErrorPage />,
    children: [
      { path: '/brands', element: <Navigate to="/shops" replace /> },
      { path: '/brands/:slug', element: <Navigate to="/shops" replace /> },
      { path: '/', element: <HomePage /> },
      { path: '/products', element: <PublicProductsPage /> },
      { path: '/products/:id', element: <ProductDetailPage /> },
      { path: '/jdm-prints/:id', element: <JdmProductDetailPage /> },
      { path: '/about', element: <AboutPage /> },
      { path: '/blog', element: <BlogPage /> },
      { path: '/careers', element: <CareersPage /> },
      { path: '/terms', element: <TermsPage /> },
      { path: '/shopping-guide', element: <ShoppingGuidePage /> },
      { path: '/return-policy', element: <ReturnPolicyPage /> },
      { path: '/faq', element: <FAQPage /> },
      { path: '/support', element: <SupportPage /> },
      { path: '/contact', element: <ContactPage /> },
      { path: '/secondhand', element: <SecondhandPage /> },
      { path: '/profile', element: <ProfilePage /> },
      { path: '/saved', element: <SavedProductsPage /> },
      { path: '/shops', element: <ShopsPage /> },
      { path: '/shops/:slug', element: <ShopDetailPage /> },
      { path: '/affiliate-apply', element: <AffiliateApplyPage /> },
      { path: '*', element: <ErrorPage /> },
    ],
  },

  // ──── Auth routes ────
  {
    element: <AuthLayout />,
    errorElement: <ErrorPage />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
      { path: '/oauth2/redirect', element: <OAuth2RedirectHandler /> },
    ],
  },

  // ──── Admin routes ────
  {
    path: '/admin',
    element: <AdminLayout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'products', element: <ProductsPage /> },
      { path: 'orders', element: <Navigate to="/admin/commissions" replace /> },
      { path: 'commissions', element: <CommissionsPage /> },
      { path: 'users', element: <UsersPage /> },
      { path: 'affiliate-applications', element: <AffiliateApplicationsAdminPage /> },
      { path: 'campaigns', element: <CampaignsPage /> },
      { path: 'analytics', element: <AnalyticsPage /> },
      { path: 'reports', element: <ReportsPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'secondhand', element: <SecondhandAdminPage /> },
      { path: 'partner-shops', element: <PartnerShopsPage /> },
      { path: 'partner-shops/:id', element: <ShopConsolePage /> },
      { path: 'webhook-logs', element: <WebhookLogsPage /> },
      { path: 'complaints', element: <ComplaintsPage /> },
      { path: 'notifications', element: <NotificationsPage /> },
      { path: 'crawler-jobs', element: <CrawlerJobsPage /> },
      { path: 'ai-processing', element: <AiProcessingPage /> },
      { path: 'workflow-status', element: <WorkflowStatusPage /> },
      { path: 'categories', element: <CategoryManagementPage /> },
      { path: 'system-health', element: <SystemHealthPage /> },
    ],
  },
]);

export default router;
