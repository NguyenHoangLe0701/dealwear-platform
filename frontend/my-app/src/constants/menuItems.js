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
  RefreshCw,
  ShoppingBag,
  Database,
  DollarSign,
} from 'lucide-react';

const adminMenuGroups = [
  {
    group: 'Thống kê & Phân tích',
    items: [
      { id: 'dashboard', label: 'Tổng quan hệ thống', icon: LayoutDashboard, path: '/admin/dashboard' },
      { id: 'commissions', label: 'Hoa hồng & Đối soát', icon: DollarSign, path: '/admin/commissions' },
    ],
  },
  {
    group: 'Vận hành AI Thương mại',
    items: [
      { id: 'partner-shops', label: 'Cửa hàng đối tác', icon: ShoppingBag, path: '/admin/partner-shops' },
      { id: 'products', label: 'Quản lý Sản phẩm', icon: Box, path: '/admin/products' },
      { id: 'crawler-jobs', label: 'Tiến trình Crawler', icon: RefreshCw, path: '/admin/crawler-jobs' },
      { id: 'ai-processing', label: 'Xử lý dữ liệu AI', icon: Database, path: '/admin/ai-processing' },
      { id: 'workflow-status', label: 'Trạng thái công việc', icon: LinkIcon, path: '/admin/workflow-status' },
    ],
  },
  {
    group: 'Hệ thống Quản trị',
    items: [
      { id: 'users', label: 'Quản lý Tài khoản', icon: Users, path: '/admin/users' },
      { id: 'logs', label: 'Nhật ký & Webhooks', icon: Database, path: '/admin/webhook-logs' },
      { id: 'settings', label: 'Cài đặt hệ thống', icon: Settings, path: '/admin/settings' },
    ],
  },
];

export default adminMenuGroups;
