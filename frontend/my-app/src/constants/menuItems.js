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
  DollarSign,
  FileBarChart,
  Target,
  ShoppingCart,
  MessageSquare,
  Bell,
  Store,
  Database,
  Tag,
  BarChart3
} from 'lucide-react';

const adminMenuGroups = [
  {
    group: 'Thống kê & Phân tích',
    items: [
      { id: 'dashboard', label: 'Tổng quan hệ thống', icon: LayoutDashboard, path: '/admin/dashboard' },
      { id: 'analytics', label: 'Thống kê Traffic Web', icon: BarChart3, path: '/admin/analytics' },
      { id: 'reports', label: 'Báo cáo hiệu suất', icon: FileBarChart, path: '/admin/reports' },
      { id: 'commissions', label: 'Hoa hồng & Đối soát', icon: DollarSign, path: '/admin/commissions' },
      { id: 'campaigns', label: 'Chiến dịch Affiliate', icon: Target, path: '/admin/campaigns' },
    ],
  },
  {
    group: 'Vận hành AI Thương mại',
    items: [
      { id: 'partner-shops', label: 'Cửa hàng đối tác', icon: ShoppingBag, path: '/admin/partner-shops' },
      { id: 'products', label: 'Quản lý Sản phẩm', icon: Box, path: '/admin/products' },
      { id: 'categories', label: 'Quản lý Danh mục', icon: Tag, path: '/admin/categories' },
      { id: 'crawler-jobs', label: 'Tiến trình Crawler', icon: RefreshCw, path: '/admin/crawler-jobs' },
      { id: 'ai-processing', label: 'Xử lý dữ liệu AI', icon: Database, path: '/admin/ai-processing' },
      { id: 'workflow-status', label: 'Trạng thái công việc', icon: LinkIcon, path: '/admin/workflow-status' },
    ],
  },
  {
    group: 'Kinh doanh & Hỗ trợ Khách hàng',
    items: [
      { id: 'secondhand', label: 'Chợ đồ cũ Ký gửi', icon: Store, path: '/admin/secondhand' },
      { id: 'complaints', label: 'Hỗ trợ & Khiếu nại', icon: MessageSquare, path: '/admin/complaints' },
    ],
  },
  {
    group: 'Hệ thống Quản trị',
    items: [
      { id: 'users', label: 'Quản lý Tài khoản', icon: Users, path: '/admin/users' },
      { id: 'affiliate-applications', label: 'Duyệt Affiliate', icon: Users, path: '/admin/affiliate-applications' },
      { id: 'logs', label: 'Nhật ký & Webhooks', icon: Database, path: '/admin/webhook-logs' },
      { id: 'settings', label: 'Cài đặt hệ thống', icon: Settings, path: '/admin/settings' },
      { id: 'notifications', label: 'Thông báo Push', icon: Bell, path: '/admin/notifications' },
    ],
  },
  {
    group: 'Hệ thống Cũ (Legacy)',
    items: [
      { id: 'orders', label: 'Đơn hàng (Truyền thống)', icon: ShoppingCart, path: '/admin/orders' },
    ],
  },
];

export default adminMenuGroups;
