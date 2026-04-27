import { useState, useMemo, useEffect } from 'react';
import { Search, Plus, UserCheck, UserX, Shield, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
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
  const [totalElements, setTotalElements] = useState(0);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  const fetchRealUsers = async () => {
    setLoading(true);
    try {
      // Gọi api /users (user-service) thay vì /auth/users
      const response = await api.get('/users', {
        params: { page, size, sortBy: 'createdAt', direction: 'desc' }
      });
      
      const { data, totalElements: total } = response.data;
      
      const mappedUsers = data.map(u => ({
        id: u.id,
        name: u.fullName || u.email.split('@')[0], 
        email: u.email,
        avatar: u.avatarUrl,
        role: u.role === 'ROLE_ADMIN' ? 'admin' : (u.role === 'ROLE_MANAGER' ? 'manager' : 'affiliate'),
        status: u.status ? u.status.toLowerCase() : 'pending',
        totalCommission: 0,
        joinDate: u.createdAt || new Date().toISOString()
      }));
      
      setUsersData(mappedUsers);
      setTotalElements(total);
    } catch (err) {
      console.error('Failed to fetch real users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRealUsers();
  }, [page, size]);

  const filtered = useMemo(() => {
    if (!search) return usersData;
    return usersData.filter((u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()),
    );
  }, [search, usersData]);

  const toggleSelectAll = () => {
    if (selectedIds.length === usersData.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(usersData.map(u => u.id));
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa ${selectedIds.length} người dùng đã chọn?`)) return;
    
    try {
      await api.delete('/users', { data: selectedIds });
      setSelectedIds([]);
      fetchRealUsers();
    } catch (err) {
      console.error('Failed to bulk delete:', err);
      alert('Lỗi khi xóa người dùng');
    }
  };

  const columns = [
    {
      key: 'select',
      label: (
        <input 
          type="checkbox" 
          className="rounded border-surface-700 bg-surface-800 text-brand-500 focus:ring-brand-500/50"
          checked={usersData.length > 0 && selectedIds.length === usersData.length}
          onChange={toggleSelectAll}
        />
      ),
      render: (_, row) => (
        <input 
          type="checkbox" 
          className="rounded border-surface-700 bg-surface-800 text-brand-500 focus:ring-brand-500/50"
          checked={selectedIds.includes(row.id)}
          onChange={() => toggleSelect(row.id)}
          onClick={(e) => e.stopPropagation()}
        />
      )
    },
    {
      key: 'name',
      label: 'Người dùng',
      render: (v, row) => (
        <div className="flex items-center gap-3">
          <Avatar name={v} src={row.avatar} size="sm" />
          <div>
            <p className="font-medium text-surface-200">{v}</p>
            <p className="text-xs text-surface-500">{row.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'role', label: 'Vai trò', render: (v) => <Badge variant={roleBadge[v]}>{roleLabels[v]}</Badge> },
    { key: 'status', label: 'Trạng thái', render: (v) => <Badge status={v} dot>{statusLabels[v]}</Badge> },
    { key: 'joinDate', label: 'Ngày tham gia', className: 'hidden lg:table-cell', cellClassName: 'hidden lg:table-cell text-xs text-surface-500', render: (v) => formatDate(v) },
    {
      key: 'actions',
      label: '',
      className: 'text-right',
      cellClassName: 'text-right',
      render: (_, row) => (
        <Button 
          variant="ghost" 
          size="sm" 
          icon={Trash2} 
          className="text-error-400 hover:text-error-300 hover:bg-error-500/10"
          onClick={(e) => {
            e.stopPropagation();
            if (window.confirm('Xóa người dùng này?')) {
              api.delete(`/users/${row.id}`).then(() => fetchRealUsers());
            }
          }}
        />
      )
    }
  ];

  const totalPages = Math.ceil(totalElements / size);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-100">Quản lý người dùng</h1>
          <p className="text-sm text-surface-400 mt-1">Tổng cộng {totalElements} người dùng trong hệ thống</p>
        </div>
        <div className="flex items-center gap-2">
          {selectedIds.length > 0 && (
            <Button variant="danger" icon={Trash2} onClick={handleBulkDelete}>
              Xóa {selectedIds.length} mục
            </Button>
          )}
          <Button icon={Plus} onClick={() => setModalOpen(true)}>Thêm người dùng</Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-500/15 flex items-center justify-center"><Shield className="w-5 h-5 text-brand-400" /></div>
            <div><p className="text-sm text-surface-400">Hệ thống</p><p className="text-xl font-bold text-surface-100">Scalable</p></div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-success-500/15 flex items-center justify-center"><UserCheck className="w-5 h-5 text-success-400" /></div>
            <div><p className="text-sm text-surface-400">Phân trang</p><p className="text-xl font-bold text-success-400">Đã kích hoạt</p></div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-warning-500/15 flex items-center justify-center"><UserX className="w-5 h-5 text-warning-400" /></div>
            <div><p className="text-sm text-surface-400">Xóa hàng loạt</p><p className="text-xl font-bold text-warning-400">Sẵn sàng</p></div>
          </div>
        </Card>
      </div>

      <Card padding="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm kiếm nhanh trong trang hiện tại..." className="w-full pl-10 pr-4 py-2 text-sm rounded-lg bg-surface-800/60 border border-surface-700 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all" />
        </div>
      </Card>

      <Card padding="p-0">
        <Table columns={columns} data={filtered} emptyMessage={loading ? "Đang tải dữ liệu..." : "Không tìm thấy người dùng nào."} />
        
        {/* Pagination Controls */}
        <div className="px-4 py-4 border-t border-surface-700/40 flex items-center justify-between bg-surface-800/20">
          <div className="flex items-center gap-4">
            <span className="text-sm text-surface-500">
              Hiển thị 
              <select 
                value={size} 
                onChange={(e) => { setSize(Number(e.target.value)); setPage(0); }}
                className="mx-2 bg-surface-800 border border-surface-700 rounded px-1 text-xs focus:outline-none"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
              mục mỗi trang
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-surface-400 mr-4">Trang {page + 1} / {totalPages || 1}</span>
            <Button 
              variant="ghost" 
              size="sm" 
              icon={ChevronLeft} 
              disabled={page === 0} 
              onClick={() => setPage(p => p - 1)}
            />
            <Button 
              variant="ghost" 
              size="sm" 
              icon={ChevronRight} 
              disabled={page >= totalPages - 1} 
              onClick={() => setPage(p => p + 1)}
            />
          </div>
        </div>
      </Card>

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

