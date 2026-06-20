/**
 * Sidebar menu configuration for Admin layout.
 * Updated: Pure Affiliate Network Navigation (Removing legacy E-commerce).
 */
import {
  LayoutDashboard,
  Box,
  Users,
  Settings,
  Link as LinkIcon,
  TrendingUp,
  RefreshCw,
  ShoppingBag,
  Database,
} from 'lucide-react';

const adminMenuGroups = [
  {
    group: 'Phân tích & Tracking',
    items: [
      { id: 'dashboard', label: 'Dashboard Tổng quan', icon: LayoutDashboard, path: '/admin/dashboard' },
      { id: 'reports', label: 'Analytics & Báo cáo', icon: TrendingUp, path: '/admin/reports' },
    ],
  },
  {
    group: 'AI Commerce Operations',
    items: [
      { id: 'partner-shops', label: 'Partner Shops', icon: ShoppingBag, path: '/admin/partner-shops' },
      { id: 'products', label: 'Products', icon: Box, path: '/admin/products' },
      { id: 'crawler-jobs', label: 'Crawler Jobs', icon: RefreshCw, path: '/admin/crawler-jobs' },
      { id: 'ai-processing', label: 'AI Processing', icon: Database, path: '/admin/ai-processing' },
      { id: 'workflow-status', label: 'Workflow Status', icon: LinkIcon, path: '/admin/workflow-status' },
    ],
  },
  {
    group: 'Hệ thống Quản trị',
    items: [
      { id: 'users', label: 'Quản lý Tài khoản', icon: Users, path: '/admin/users' },
      { id: 'logs', label: 'Logs & Webhooks', icon: Database, path: '/admin/webhook-logs' },
      { id: 'settings', label: 'Cài đặt hệ thống', icon: Settings, path: '/admin/settings' },
    ],
  },
];

export default adminMenuGroups;
