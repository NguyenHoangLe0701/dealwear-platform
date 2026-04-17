/**
 * Sidebar menu configuration for Admin layout.
 * Separated from UI so we can swap/extend easily.
 */
import {
  LayoutDashboard,
  ShoppingBag,
  ClipboardList,
  Coins,
  Users,
  Megaphone,
  BarChart3,
  Settings,
  Link as LinkIcon,
} from 'lucide-react';

const adminMenuItems = [
  {
    id: 'dashboard',
    label: 'Tổng quan',
    icon: LayoutDashboard,
    path: '/admin/dashboard',
  },
  {
    id: 'products',
    label: 'Sản phẩm',
    icon: ShoppingBag,
    path: '/admin/products',
  },
  {
    id: 'orders',
    label: 'Đơn hàng',
    icon: ClipboardList,
    path: '/admin/orders',
  },
  {
    id: 'commissions',
    label: 'Hoa hồng',
    icon: Coins,
    path: '/admin/commissions',
  },
  {
    id: 'affiliate-links',
    label: 'Link Affiliate',
    icon: LinkIcon,
    path: '/admin/campaigns',
  },
  {
    id: 'users',
    label: 'Người dùng',
    icon: Users,
    path: '/admin/users',
  },
  {
    id: 'reports',
    label: 'Báo cáo',
    icon: BarChart3,
    path: '/admin/reports',
  },
  {
    id: 'settings',
    label: 'Cài đặt',
    icon: Settings,
    path: '/admin/settings',
  },
];

export default adminMenuItems;
