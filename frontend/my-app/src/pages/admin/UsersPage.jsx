import { useState, useEffect, useCallback } from 'react';
import { Search, Plus, UserCheck, UserX, Shield, Trash2, Edit2, ChevronLeft, ChevronRight, AlertTriangle, RefreshCw } from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';

const roleLabels = { admin: 'Admin', manager: 'Manager', affiliate: 'Affiliate' };
const roleBadge = { admin: 'danger', manager: 'warning', affiliate: 'info' };

export default function UsersPage() {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [usersData, setUsersData] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', phone: '', role: 'affiliate' });
  const [creating, setCreating] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [bulkDeleteModalOpen, setBulkDeleteModalOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const currentUser = (() => {
    try {
      const stored = localStorage.getItem('dealwear_user');
      // Trong AuthContext.jsx, dealwear_user được lưu trực tiếp là object user (u)
      // chứ không phải object bọc { user: u }
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  })();



  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchRealUsers = useCallback(async () => {
    setLoading(true);
    try {
      // Gọi api /users (user-service) thay vì /auth/users
      const response = await api.get('/users', {
        params: { 
          page, 
          size, 
          sortBy: 'createdAt', 
          direction: 'desc',
          role: roleFilter || undefined,
          status: statusFilter || undefined
        }
      });

      
      const { data, totalElements: total } = response.data;
      
      const mappedUsers = data.map(u => {
        let mappedRole = 'affiliate';
        const rawRole = u.role ? u.role.toUpperCase() : '';
        if (rawRole === 'ROLE_ADMIN' || rawRole === 'ADMIN') mappedRole = 'admin';
        else if (rawRole === 'ROLE_MANAGER' || rawRole === 'MANAGER') mappedRole = 'manager';

        return {
          id: u.id,
          name: u.fullName || u.email.split('@')[0], 
          email: u.email,
          phone: u.phoneNumber || '',
          avatar: u.avatarUrl,
          role: mappedRole,
          status: u.status ? u.status.toLowerCase() : 'pending',
          lastActiveAt: u.lastActiveAt,
          deletedAt: u.deletedAt,
          totalCommission: 0,
          joinDate: u.createdAt || new Date().toISOString()
        };
      });
      
      setUsersData(mappedUsers);
      setTotalElements(total);
    } catch (err) {
      console.error('Failed to fetch real users:', err);
    }
      setLoading(false);
  }, [page, size, roleFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchRealUsers, 0);
    return () => clearTimeout(timer);
  }, [fetchRealUsers]);

  const filtered = (() => {
    if (!search) return usersData;
    return usersData.filter((u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()),
    );
  })();

  const toggleSelectAll = () => {
    if (selectedIds.length >= usersData.filter(u => String(u.id) !== String(currentUser?.id)).length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(usersData.flatMap(u => String(u.id) === String(currentUser?.id) ? [] : [u.id]));
    }

  };

  const toggleSelect = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleCreateUser = async () => {
    if (!newUser.name?.trim()) {
      showToast('Vui lòng nhập Họ và tên cho người dùng!', 'error');
      return;
    }
    if (!newUser.email?.trim()) {
      showToast('Vui lòng nhập Email cho người dùng!', 'error');
      return;
    }
    if (!newUser.id && !newUser.password?.trim()) {
      showToast('Vui lòng nhập Mật khẩu cho người dùng mới!', 'error');
      return;
    }
    setCreating(true);
    try {
      await api.post('/auth/admin/users', newUser);
      setModalOpen(false);
      setNewUser({ name: '', email: '', password: '', phone: '', role: 'affiliate' });
      showToast(newUser.id ? 'Cập nhật thành công' : 'Đã thêm người dùng mới');
      fetchRealUsers();
    } catch (err) {
      console.error('Failed to save user:', err);
      const errorMsg = err.response?.data?.message || err.response?.data?.error || err.message;
      showToast(errorMsg, 'error');
    }
      setCreating(false);
  };

  const handleEdit = (user) => {
    setNewUser({
      id: user.id,
      name: user.name,
      email: user.email,
      password: '',
      phone: user.phone || '',
      role: user.role
    });
    setModalOpen(true);
  };

  const openDeleteConfirm = (user) => {
    setUserToDelete(user);
    setDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!userToDelete) return;
    const deletedId = userToDelete.id;
    setDeleting(true);
    try {
      await api.delete(`/users/${deletedId}`);
      
      // Optimistic UI: Xóa khỏi state ngay lập tức để người dùng biến mất khỏi bảng
      setUsersData(prev => prev.filter(u => u.id !== deletedId));
      setTotalElements(prev => prev - 1);
      
      setDeleteModalOpen(false);
      setUserToDelete(null);
      showToast('Đã xóa người dùng thành công');
      
      // Vẫn gọi fetch để đồng bộ lại các thông số phân trang chính xác nhất
      await fetchRealUsers();
    } catch (err) {
      console.error('Failed to delete user:', err);
      const errorMsg = err.response?.data?.message || 'Không thể xóa người dùng';
      showToast(errorMsg, 'error');
      setDeleteModalOpen(false);
      setUserToDelete(null);
    }
      setDeleting(false);
  };

  const handleBulkDelete = async () => {
    setDeleting(true);
    const idsToDelete = [...selectedIds];
    try {
      await api.delete('/users', { data: idsToDelete });
      
      // Optimistic UI for bulk delete
      setUsersData(prev => prev.filter(u => !idsToDelete.includes(u.id)));
      setTotalElements(prev => prev - idsToDelete.length);
      
      setBulkDeleteModalOpen(false);
      setSelectedIds([]);
      showToast(`Đã xóa ${idsToDelete.length} người dùng thành công`);
      await fetchRealUsers();
    } catch (err) {
      console.error('Failed to bulk delete:', err);
      showToast('Lỗi khi xóa hàng loạt', 'error');
      setBulkDeleteModalOpen(false);
    }
      setDeleting(false);
  };

  const handleSuspend = async (user) => {
    try {
      await api.put(`/users/${user.id}/status`, null, { params: { status: 'SUSPENDED' } });
      showToast('Đã khóa tài khoản người dùng');
      fetchRealUsers();
    } catch (err) {
      console.error('Failed to suspend user:', err);
      showToast('Lỗi khi khóa tài khoản', 'error');
    }
  };

  const handleRestore = async (user) => {
    try {
      await api.put(`/users/${user.id}/restore`);
      showToast('Đã khôi phục tài khoản người dùng');
      fetchRealUsers();
    } catch (err) {
      console.error('Failed to restore user:', err);
      showToast('Lỗi khi khôi phục tài khoản', 'error');
    }
  };

  const columns = [
    {
      key: 'select',
      label: (
        <input 
          type="checkbox" 
          aria-label="Chọn tất cả người dùng"
          className="rounded border-surface-700 bg-surface-800 text-brand-500 focus:ring-brand-500/50"
          checked={usersData.length > 0 && selectedIds.length === usersData.length}
          onChange={toggleSelectAll}
        />
      ),
      render: (_, row) => (
        <input 
          type="checkbox" 
          aria-label="Chọn người dùng này"
          className={`rounded border-surface-700 bg-surface-800 text-brand-500 focus:ring-brand-500/50 ${String(row.id) === String(currentUser?.id) ? 'opacity-20 cursor-not-allowed' : ''}`}
          checked={selectedIds.includes(row.id)}
          disabled={String(row.id) === String(currentUser?.id)}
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
    { key: 'status', label: 'Trạng thái', render: (v, row) => {
        if (row.status === 'deleted') return <Badge variant="danger" dot>Đã xóa (Lưu tạm)</Badge>;
        if (row.status === 'suspended') return <Badge variant="warning" dot>Bị khóa</Badge>;
        
        let isOnline = false;
        if (row.lastActiveAt) {
          const lastActive = new Date(row.lastActiveAt).getTime();
          const now = Date.now();
          if (now - lastActive < 2 * 60 * 1000) {
            isOnline = true;
          }
        }
        
        if (isOnline) {
          return <Badge variant="success" dot>Đang hoạt động</Badge>;
        }
        return <Badge variant="default" dot>Không hoạt động</Badge>;
    } },
    { key: 'joinDate', label: 'Ngày tham gia', className: 'hidden lg:table-cell', cellClassName: 'hidden lg:table-cell text-xs text-surface-500', render: (v) => formatDate(v) },
    {
      key: 'actions',
      label: '',
      className: 'text-right',
      cellClassName: 'text-right',
      render: (_, row) => (
        <div className="flex items-center justify-end gap-1">
          <Button 
            variant="ghost" 
            size="sm" 
            icon={Edit2} 
            className="text-surface-400 hover:text-brand-400 hover:bg-brand-500/10"
            onClick={(e) => {
              e.stopPropagation();
              handleEdit(row);
            }}
          />
          {currentUser && String(row.id) !== String(currentUser?.id) && row.email !== currentUser?.email && (
            <>
              {row.status === 'deleted' ? (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  icon={UserCheck} 
                  className="text-surface-500 hover:text-success-400 hover:bg-success-500/10"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRestore(row);
                  }}
                  title="Khôi phục người dùng"
                />
              ) : (
                <>
                  {row.status !== 'suspended' && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      icon={UserX} 
                      className="text-surface-500 hover:text-warning-400 hover:bg-warning-500/10"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSuspend(row);
                      }}
                      title="Khóa tài khoản"
                    />
                  )}
                  {row.status === 'suspended' && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      icon={UserCheck} 
                      className="text-surface-500 hover:text-success-400 hover:bg-success-500/10"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRestore(row);
                      }}
                      title="Mở khóa tài khoản"
                    />
                  )}
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    icon={Trash2} 
                    className="text-surface-500 hover:text-error-400 hover:bg-error-500/10"
                    onClick={(e) => {
                      e.stopPropagation();
                      openDeleteConfirm(row);
                    }}
                    title="Xóa người dùng"
                  />
                </>
              )}
            </>
          )}

        </div>
      )
    }
  ];



  const totalPages = Math.ceil(totalElements / size);

  let submitButtonLabel = 'Thêm mới';
  if (creating) {
    submitButtonLabel = 'Đang lưu...';
  } else if (newUser.id) {
    submitButtonLabel = 'Lưu thay đổi';
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-100">Quản lý người dùng</h1>
          <p className="text-sm text-surface-400 mt-1">Tổng cộng {totalElements} người dùng trong hệ thống</p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            icon={RefreshCw} 
            onClick={fetchRealUsers} 
            loading={loading}
            className="border-surface-700 hover:bg-surface-800 text-surface-300"
          >
            Làm mới
          </Button>
          {selectedIds.length > 0 && (
            <Button variant="danger" icon={Trash2} onClick={() => setBulkDeleteModalOpen(true)}>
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
            <Shield className="w-8 h-8 text-brand-400" />
            <div><p className="text-sm text-surface-400">Hệ thống</p><p className="text-xl font-bold text-surface-100">Scalable</p></div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <UserCheck className="w-8 h-8 text-success-400" />
            <div><p className="text-sm text-surface-400">Phân trang</p><p className="text-xl font-bold text-success-400">Đã kích hoạt</p></div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <UserX className="w-8 h-8 text-warning-400" />
            <div><p className="text-sm text-surface-400">Xóa hàng loạt</p><p className="text-xl font-bold text-warning-400">Sẵn sàng</p></div>
          </div>
        </Card>
      </div>

      <Card padding="p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
            <input 
              type="text" 
              value={search} 
              aria-label="Tìm kiếm người dùng"
              onChange={(e) => setSearch(e.target.value)} 
              placeholder="Tìm kiếm nhanh trong danh sách..." 
              className="w-full pl-10 pr-4 py-2 text-sm rounded-lg bg-surface-800/60 border border-surface-700 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition" 
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select 
              aria-label="Lọc theo vai trò"
              value={roleFilter} 
              onChange={(e) => { setRoleFilter(e.target.value); setPage(0); }}
              className="bg-surface-800 border border-surface-700 rounded-lg px-3 py-2 text-sm text-surface-200 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
            >
              <option value="">Tất cả vai trò</option>
              <option value="ROLE_ADMIN">Admin</option>
              <option value="ROLE_MANAGER">Manager</option>
              <option value="ROLE_AFFILIATE">Affiliate</option>
            </select>
            <select 
              aria-label="Lọc theo trạng thái"
              value={statusFilter} 
              onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}
              className="bg-surface-800 border border-surface-700 rounded-lg px-3 py-2 text-sm text-surface-200 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="ONLINE">Đang hoạt động</option>
              <option value="OFFLINE">Không hoạt động</option>
              <option value="SUSPENDED">Bị khóa</option>
              <option value="DELETED">Đã xóa</option>
            </select>
          </div>
        </div>
      </Card>


      <Card padding="p-0">
        <Table columns={columns} data={filtered} emptyMessage={loading ? "Đang tải dữ liệu..." : "Không tìm thấy người dùng nào."} />
        
        {/* Pagination Controls */}
        <div className="px-4 py-4 border-t border-surface-700/40 flex flex-col sm:flex-row items-center justify-between gap-4 bg-surface-800/20">
          <div className="flex items-center gap-4 w-full sm:w-auto justify-center sm:justify-start overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
            <span className="text-sm text-surface-500 whitespace-nowrap shrink-0">
              <span>Hiển thị </span>
              <select 
                value={size} 
                onChange={(e) => { setSize(Number(e.target.value)); setPage(0); }}
                className="mx-2 bg-surface-800 border border-surface-700 rounded px-1 text-xs focus:outline-none"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
              <span> mục mỗi trang</span>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-sm text-surface-400 mr-2 sm:mr-4 whitespace-nowrap">Trang {page + 1} / {totalPages || 1}</span>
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

      {/* Toast notification */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl shadow-2xl text-sm font-medium transition animate-fade-in ${
          toast.type === 'error'
            ? 'bg-error-500/90 text-white border border-error-400/30'
            : 'bg-brand-500/90 text-white border border-brand-400/30'
        }`}>
          {toast.message}
        </div>
      )}

      <Modal 
        isOpen={modalOpen} 
        onClose={() => {
          setModalOpen(false);
          setNewUser({ name: '', email: '', password: '', phone: '', role: 'affiliate' });
        }} 
        title={newUser.id ? "Chỉnh sửa người dùng" : "Thêm người dùng mới"}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)} disabled={creating}>Hủy</Button>
            <Button onClick={handleCreateUser} disabled={creating}>
              {submitButtonLabel}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input 
            id="user-name" 
            label="Họ và tên *" 
            placeholder="Nguyễn Văn A" 
            value={newUser.name} 
            onChange={(e) => setNewUser({...newUser, name: e.target.value})} 
          />
          <Input 
            id="user-email" 
            label="Email *" 
            type="email" 
            placeholder="email@example.com" 
            value={newUser.email} 
            onChange={(e) => setNewUser({...newUser, email: e.target.value})} 
            disabled={!!newUser.id}
          />
          <Input 
            id="user-password" 
            label={newUser.id ? "Mật khẩu mới (để trống nếu không đổi)" : "Mật khẩu *"} 
            type="password" 
            placeholder={newUser.id ? "********" : "Mật khẩu cho người dùng mới"} 
            value={newUser.password} 
            onChange={(e) => setNewUser({...newUser, password: e.target.value})} 
          />
          <Input 
            id="user-phone" 
            label="Số điện thoại" 
            placeholder="0901234567" 
            value={newUser.phone} 
            onChange={(e) => setNewUser({...newUser, phone: e.target.value})} 
          />
          <div>
            <label htmlFor="user-role" className="text-sm font-medium text-surface-300 mb-1.5 block">Vai trò</label>
            <select 
              id="user-role" 
              className="w-full rounded-lg border border-surface-700 bg-surface-800/60 text-surface-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 disabled:opacity-50 disabled:cursor-not-allowed" 
              value={newUser.role} 
              onChange={(e) => setNewUser({...newUser, role: e.target.value})}
              disabled={newUser.email === 'admin@dealwear.vn' || newUser.email === currentUser?.email}
            >
              <option value="affiliate">Affiliate</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
            {(newUser.email === 'admin@dealwear.vn' || newUser.email === currentUser?.email) && (
              <p className="text-xs text-warning-400 mt-1">Không thể thay đổi vai trò của tài khoản quản trị hệ thống hoặc chính bạn.</p>
            )}
          </div>
        </div>
      </Modal>

      {/* Professional Deletion Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Xác nhận xóa"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteModalOpen(false)} disabled={deleting}>Hủy bỏ</Button>
            <Button variant="danger" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Đang xóa...' : 'Xác nhận xóa'}
            </Button>
          </>
        }
      >
        <div className="flex flex-col items-center text-center py-4">
          <div className="w-16 h-16 rounded-full bg-error-500/10 flex items-center justify-center mb-4">
            <AlertTriangle className="w-8 h-8 text-error-500" />
          </div>
          <h3 className="text-lg font-semibold text-surface-100 mb-2">Bạn chắc chắn muốn xóa?</h3>
          <p className="text-surface-400 text-sm max-w-[300px]">
            Tài khoản <span className="text-surface-200 font-medium">{userToDelete?.email}</span> sẽ được chuyển vào thùng rác. Quản trị viên có thể khôi phục tài khoản này trong vòng 60 ngày trước khi bị xóa vĩnh viễn.
          </p>
        </div>
      </Modal>
      {/* Bulk Deletion Confirmation Modal */}
      <Modal
        isOpen={bulkDeleteModalOpen}
        onClose={() => setBulkDeleteModalOpen(false)}
        title="Xác nhận xóa hàng loạt"
        footer={
          <>
            <Button variant="ghost" onClick={() => setBulkDeleteModalOpen(false)} disabled={deleting}>Hủy bỏ</Button>
            <Button variant="danger" onClick={handleBulkDelete} disabled={deleting}>
              {deleting ? 'Đang xóa...' : 'Xác nhận xóa tất cả'}
            </Button>
          </>
        }
      >
        <div className="flex flex-col items-center text-center py-4">
          <div className="w-16 h-16 rounded-full bg-error-500/10 flex items-center justify-center mb-4">
            <AlertTriangle className="w-8 h-8 text-error-500" />
          </div>
          <h3 className="text-lg font-semibold text-surface-100 mb-2">Xóa hàng loạt?</h3>
          <p className="text-surface-400 text-sm max-w-[300px]">
            Bạn đang chuẩn bị xóa <span className="text-error-400 font-bold">{selectedIds.length}</span> người dùng đã chọn. Hành động này không thể hoàn tác.
          </p>
        </div>
      </Modal>
    </div>
  );
}

