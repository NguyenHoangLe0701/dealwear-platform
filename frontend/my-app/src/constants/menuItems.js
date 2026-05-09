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
  MousePointerClick,
  TrendingUp,
  Wallet,
  RefreshCw,
  ShoppingBag,
  Database,
} from 'lucide-react';

const adminMenuGroups = [
  {
    group: 'Phân tích & Tracking',
    items: [
      { id: 'dashboard', label: 'Tổng quan Mạng lưới', icon: LayoutDashboard, path: '/admin/dashboard' },
      { id: 'clicks', label: 'Lịch sử Traffic (Clicks)', icon: MousePointerClick, path: '/admin/orders' }, // Reusing orders route layout temporarily for Traffic Logs
      { id: 'commissions', label: 'Đối soát Hoa hồng', icon: Wallet, path: '/admin/commissions' },
      { id: 'reports', label: 'Báo cáo Hiệu suất', icon: TrendingUp, path: '/admin/reports' },
    ],
  },
  {
    group: 'Công cụ Affiliate',
    items: [
      { id: 'products', label: 'Kho Sản phẩm & Link', icon: Box, path: '/admin/products' },
      { id: 'campaigns', label: 'Quản lý Chiến dịch', icon: LinkIcon, path: '/admin/campaigns' },
      { id: 'partner-shops', label: 'Shops Đối tác', icon: ShoppingBag, path: '/admin/partner-shops' },
      { id: 'shopee-deals', label: 'Săn Deal Shopee', icon: ShoppingBag, path: '/admin/shopee-deals' },
    ],
  },
  {
    group: 'Hàng Secondhand',
    items: [
      { id: 'secondhand', label: 'Danh sách & Thêm mới', icon: RefreshCw, path: '/admin/secondhand' },
    ],
  },
  {
    group: 'Hệ thống Quản trị',
    items: [
      { id: 'users', label: 'Quản lý Tài khoản', icon: Users, path: '/admin/users' },
      { id: 'webhook-logs', label: 'Log Webhook & Đồng bộ', icon: Database, path: '/admin/webhook-logs' },
      { id: 'settings', label: 'Cài đặt hệ thống', icon: Settings, path: '/admin/settings' },
    ],
  },
];

export default adminMenuGroups;
