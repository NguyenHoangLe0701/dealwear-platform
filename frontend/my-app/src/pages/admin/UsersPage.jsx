/**
 * UsersPage — affiliate user management.
 */
import { useState, useMemo, useEffect } from 'react';
import { Search, Plus, UserCheck, UserX, Shield } from 'lucide-react';
import { Card, Badge, Table, Button, Avatar, Modal, Input } from '../../components/ui';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';

const roleLabels = { admin: 'Admin', manager: 'Manager', affiliate: 'Affiliate' };
const roleBadge = { admin: 'danger', manager: 'warning', affiliate: 'info' };
const statusLabels = { active: 'Hoạt động', suspended: 'Bị khóa', pending: 'Chờ duyệt' };

export default function UsersPage() {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [usersData, setUsersData] = useState([]);

  useEffect(() => {
    const fetchRealUsers = async () => {
      try {
        const response = await api.get('/auth/users');
        const mappedUsers = response.data.map(u => ({
          id: u.id,
          name: u.fullName || u.email.split('@')[0], 
          email: u.email,
          role: u.role === 'ROLE_ADMIN' ? 'admin' : (u.role === 'ROLE_MANAGER' ? 'manager' : 'affiliate'),
          status: u.status ? u.status.toLowerCase() : 'pending',
          totalCommission: 0,
          joinDate: u.createdAt || new Date().toISOString()
        }));
        setUsersData(mappedUsers);
      } catch (err) {
        console.error('Failed to fetch real users:', err);
      }
    };
    fetchRealUsers();
  }, []);

  const filtered = useMemo(() => {
    return usersData.filter((u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()),
    );
  }, [search, usersData]);

  const activeCount = usersData.filter((u) => u.status === 'active').length;
  const pendingCount = usersData.filter((u) => u.status === 'pending').length;

  const columns = [
    {
      key: 'name',
      label: 'Người dùng',
      render: (v, row) => (
        <div className="flex items-center gap-3">
          <Avatar name={v} size="sm" />
          <div>
            <p className="font-medium text-surface-200">{v}</p>
            <p className="text-xs text-surface-500">{row.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'role', label: 'Vai trò', render: (v) => <Badge variant={roleBadge[v]}>{roleLabels[v]}</Badge> },
    { key: 'status', label: 'Trạng thái', render: (v) => <Badge status={v} dot>{statusLabels[v]}</Badge> },
    { key: 'totalCommission', label: 'Tổng hoa hồng', render: (v) => <span className="text-success-400 font-medium">{formatCurrency(v)}</span>, className: 'hidden md:table-cell', cellClassName: 'hidden md:table-cell' },
    { key: 'joinDate', label: 'Ngày tham gia', className: 'hidden lg:table-cell', cellClassName: 'hidden lg:table-cell text-xs text-surface-500', render: (v) => formatDate(v) },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-100">Quản lý người dùng</h1>
          <p className="text-sm text-surface-400 mt-1">{usersData.length} người dùng trong hệ thống (Dữ liệu Live Thực)</p>
        </div>
        <Button icon={Plus} onClick={() => setModalOpen(true)}>Thêm người dùng</Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-500/15 flex items-center justify-center"><Shield className="w-5 h-5 text-brand-400" /></div>
            <div><p className="text-sm text-surface-400">Tổng người dùng</p><p className="text-xl font-bold text-surface-100">{usersData.length}</p></div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-success-500/15 flex items-center justify-center"><UserCheck className="w-5 h-5 text-success-400" /></div>
            <div><p className="text-sm text-surface-400">Đang hoạt động</p><p className="text-xl font-bold text-success-400">{activeCount}</p></div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-warning-500/15 flex items-center justify-center"><UserX className="w-5 h-5 text-warning-400" /></div>
            <div><p className="text-sm text-surface-400">Chờ duyệt</p><p className="text-xl font-bold text-warning-400">{pendingCount}</p></div>
          </div>
        </Card>
      </div>

      {/* Search */}
      <Card padding="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm theo tên hoặc email..." className="w-full pl-10 pr-4 py-2 text-sm rounded-lg bg-surface-800/60 border border-surface-700 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all" />
        </div>
      </Card>

      <Card padding="p-0">
        <Table columns={columns} data={filtered} emptyMessage="Hệ thống cơ sở dữ liệu hiện chưa có người dùng nào đăng ký." />
      </Card>

      {/* Add user modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Thêm người dùng mới" footer={<><Button variant="ghost" onClick={() => setModalOpen(false)}>Hủy</Button><Button onClick={() => setModalOpen(false)}>Thêm</Button></>}>
        <div className="space-y-4">
          <Input id="user-name" label="Họ và tên" placeholder="Nguyễn Văn A" />
          <Input id="user-email" label="Email" type="email" placeholder="email@example.com" />
          <Input id="user-phone" label="Số điện thoại" placeholder="0901234567" />
          <div>
            <label className="text-sm font-medium text-surface-300 mb-1.5 block">Vai trò</label>
            <select className="w-full rounded-lg border border-surface-700 bg-surface-800/60 text-surface-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500">
              <option value="affiliate">Affiliate</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );
}
