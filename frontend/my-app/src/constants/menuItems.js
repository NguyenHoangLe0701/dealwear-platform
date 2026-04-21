/**
 * Sidebar menu configuration for Admin layout.
 * Updated to reflect ROLE_OWNER strategy (Separating System Admin vs Personal Affiliate).
 */
import {
  LayoutDashboard,
  Store,
  Users,
  Settings,
  Link as LinkIcon,
  Search,
  TrendingUp,
  Wallet,
  ClipboardList,
} from 'lucide-react';

const adminMenuGroups = [
  {
    group: 'Quản trị hệ thống',
    items: [
      { id: 'dashboard', label: 'Tổng quan Hệ Thống', icon: LayoutDashboard, path: '/admin/dashboard' },
      { id: 'dealers', label: 'Đối tác (Brands)', icon: Store, path: '/admin/dealers' },
      { id: 'orders', label: 'Đơn hàng toàn sàn', icon: ClipboardList, path: '/admin/orders' },
      { id: 'system-profits', label: 'Doanh thu Phí Sàn', icon: TrendingUp, path: '/admin/system-profits' },
      { id: 'users', label: 'Người dùng', icon: Users, path: '/admin/users' },
    ],
  },
  {
    group: 'Affiliate cá nhân của bạn',
    items: [
      { id: 'products', label: 'Tìm & lấy link SP', icon: Search, path: '/admin/products' },
      { id: 'commissions', label: 'Hoa hồng cá nhân', icon: Wallet, path: '/admin/commissions' },
      { id: 'campaigns', label: 'Quản lý Campaign', icon: LinkIcon, path: '/admin/campaigns' },
    ],
  },
  {
    group: 'Hệ thống',
    items: [
      { id: 'settings', label: 'Cài đặt chung', icon: Settings, path: '/admin/settings' },
    ],
  },
];

export default adminMenuGroups;
