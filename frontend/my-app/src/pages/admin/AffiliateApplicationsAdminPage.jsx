import React, { useState, useEffect, useRef } from 'react';
import { CheckCircle, XCircle, Clock, ExternalLink, ChevronLeft, ChevronRight, ChevronDown, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/common/EmptyState';
import Avatar from '../../components/ui/Avatar';

const statusLabels = {
  '': 'Tất cả trạng thái',
  'PENDING': 'Chờ duyệt',
  'APPROVED': 'Đã duyệt',
  'REJECTED': 'Từ chối'
};

const apiGetApplications = async (statusFilter, page) => {
  try {
    const response = await api.get('/affiliates/applications', {
      params: {
        status: statusFilter,
        page,
        size: 10
      }
    });
    return { success: true, data: response.data };
  } catch {
    return { success: false };
  }
};

const apiApproveApplication = async (id) => {
  try {
    await api.put(`/affiliates/applications/${id}/approve`);
    return { success: true };
  } catch (err) {
    return { success: false, message: err.response?.data?.message || 'Có lỗi xảy ra' };
  }
};

const apiRejectApplication = async (id) => {
  try {
    await api.put(`/affiliates/applications/${id}/reject`);
    return { success: true };
  } catch (err) {
    return { success: false, message: err.response?.data?.message || 'Có lỗi xảy ra' };
  }
};

const AffiliateApplicationsAdminPage = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const filterRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setIsFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const reloadApplications = () => {
    setLoading(true);
    apiGetApplications(statusFilter, page)
      .then((res) => {
        if (res.success && res.data) {
          const list = Array.isArray(res.data.data) ? res.data.data : (Array.isArray(res.data) ? res.data : []);
          const pages = res.data.totalPages ?? res.data.pagination?.totalPages ?? 1;
          const elements = res.data.totalElements ?? res.data.pagination?.totalElements ?? list.length;
          setApplications(list);
          setTotalPages(pages);
          setTotalElements(elements);
        } else {
          toast.error('Lỗi khi tải danh sách đơn đăng ký');
        }
      })
      .catch((err) => {
        console.error('Error fetching affiliate applications:', err);
        toast.error('Lỗi khi tải danh sách đơn đăng ký');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    let active = true;
    apiGetApplications(statusFilter, page)
      .then((res) => {
        if (!active) return;
        if (res.success && res.data) {
          const list = Array.isArray(res.data.data) ? res.data.data : (Array.isArray(res.data) ? res.data : []);
          const pages = res.data.totalPages ?? res.data.pagination?.totalPages ?? 1;
          const elements = res.data.totalElements ?? res.data.pagination?.totalElements ?? list.length;
          setApplications(list);
          setTotalPages(pages);
          setTotalElements(elements);
        } else {
          toast.error('Lỗi khi tải danh sách đơn đăng ký');
        }
      })
      .catch((err) => {
        console.error('Error fetching affiliate applications:', err);
        if (active) toast.error('Lỗi khi tải danh sách đơn đăng ký');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [statusFilter, page]);

  const handleApprove = async (id) => {
    if (!globalThis.confirm('Bạn có chắc chắn muốn duyệt đơn này?')) return;
    const res = await apiApproveApplication(id);
    if (res.success) {
      toast.success('Đã duyệt đơn đăng ký');
      reloadApplications();
    } else {
      toast.error(res.message);
    }
  };

  const handleReject = async (id) => {
    if (!globalThis.confirm('Bạn có chắc chắn muốn từ chối đơn này?')) return;
    const res = await apiRejectApplication(id);
    if (res.success) {
      toast.success('Đã từ chối đơn đăng ký');
      reloadApplications();
    } else {
      toast.error(res.message);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING':
        return <Badge variant="warning" icon={Clock}>Chờ duyệt</Badge>;
      case 'APPROVED':
        return <Badge variant="success" icon={CheckCircle}>Đã duyệt</Badge>;
      case 'REJECTED':
        return <Badge variant="danger" icon={XCircle}>Từ chối</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const generatePageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(0, page - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages - 1, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(0, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight dark:text-white mb-2">Đơn đăng ký Affiliate</h1>
          <p className="text-gray-500 dark:text-surface-400">Quản lý các yêu cầu trở thành đối tác. Có tổng cộng {totalElements} đơn.</p>
        </div>
        <Button 
          variant="outline" 
          icon={RefreshCw} 
          onClick={reloadApplications} 
          loading={loading}
          className="border-surface-700 hover:bg-surface-800 text-surface-300"
        >
          Làm mới
        </Button>
      </div>

      <div className="bg-white dark:bg-surface-800 rounded-2xl shadow-sm border border-gray-200/60 dark:border-surface-700 overflow-hidden transition-all duration-300 hover:shadow-md">
        {/* Toolbar */}
        <div className="p-5 border-b border-gray-100 dark:border-surface-700 bg-gray-50/50 dark:bg-surface-800/50 flex flex-wrap gap-4 items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-gray-600 dark:text-surface-300">Lọc theo:</span>
            <div className="relative" ref={filterRef}>
              <button
                type="button"
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className="flex items-center justify-between min-w-[160px] pl-4 pr-3 py-2 bg-white dark:bg-surface-900 border border-gray-200 dark:border-surface-700 hover:border-gray-300 dark:hover:border-surface-500 rounded-lg text-sm font-semibold text-gray-700 dark:text-surface-200 transition-all cursor-pointer shadow-sm select-none"
              >
                <span>{statusLabels[statusFilter]}</span>
                <ChevronDown className="w-4 h-4 text-gray-400" />
              </button>

              {isFilterOpen && (
                <div className="absolute z-50 left-0 top-full mt-1.5 min-w-[160px] w-full bg-white dark:bg-surface-800 border border-gray-200 dark:border-surface-700 rounded-xl shadow-xl py-1 animate-fade-in">
                  {Object.entries(statusLabels).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setLoading(true);
                        setStatusFilter(val);
                        setPage(0);
                        setIsFilterOpen(false);
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 dark:hover:bg-surface-700 transition-colors"
                    >
                      <span className={statusFilter === val ? 'text-brand-600 font-bold dark:text-brand-400' : 'text-gray-700 font-medium dark:text-surface-300'}>
                        {label}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Table Content */}
        {(() => {
          if (loading) {
            return (
              <div className="flex flex-col items-center justify-center min-h-[400px]">
                <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-gray-500 font-medium">Đang tải dữ liệu...</p>
              </div>
            );
          }
          if (applications.length === 0) {
            return (
              <div className="min-h-[400px] flex items-center justify-center">
                <EmptyState 
                  title="Không tìm thấy đơn đăng ký nào" 
                  description={statusFilter ? 'Không có đơn đăng ký nào ở trạng thái này.' : 'Hiện tại chưa có đơn đăng ký Affiliate nào trong hệ thống.'}
                />
              </div>
            );
          }
          return (
          <div className="overflow-x-auto min-h-[400px]">
            <table className="w-full text-left text-sm text-gray-600 dark:text-surface-300">
              <thead className="text-xs uppercase bg-gray-50 dark:bg-surface-900 text-gray-700 dark:text-surface-200 border-b border-gray-200 dark:border-surface-700">
                <tr>
                  <th className="px-6 py-4 font-bold tracking-wider">Người dùng</th>
                  <th className="px-6 py-4 font-bold tracking-wider">Kênh quảng bá</th>
                  <th className="px-6 py-4 font-bold tracking-wider">Ngày gửi</th>
                  <th className="px-6 py-4 font-bold tracking-wider">Trạng thái</th>
                  <th className="px-6 py-4 font-bold tracking-wider text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-surface-700/50">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-brand-50/30 dark:hover:bg-surface-700/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={app.email} className="w-10 h-10 rounded-xl" />
                        <div>
                          <div className="font-bold text-gray-900 dark:text-white">{app.email}</div>
                          <div className="text-xs text-gray-500 dark:text-surface-400 mt-0.5">ID: {app.userId}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 max-w-[250px]">
                      <div className="flex items-center gap-2 mb-1">
                        <a href={app.socialLinks} target="_blank" rel="noreferrer" 
                           className="font-medium text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 truncate">
                          {app.socialLinks}
                          <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </a>
                      </div>
                      <div className="text-xs text-gray-500 dark:text-surface-400 line-clamp-2" title={app.description}>
                        {app.description}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-500 dark:text-surface-400 font-medium">
                      {new Date(app.createdAt).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(app.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      {app.status === 'PENDING' ? (
                        <div className="flex items-center justify-end gap-2">
                          <Button 
                            size="sm" 
                            variant="primary" 
                            onClick={() => handleApprove(app.id)}
                            className="!px-4 !py-2 !rounded-lg !text-xs font-bold shadow-sm shadow-brand-500/20 hover:shadow-brand-500/40"
                          >
                            Duyệt
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            onClick={() => handleReject(app.id)}
                            className="!px-4 !py-2 !rounded-lg !text-xs font-bold !text-danger-600 hover:!bg-danger-50 hover:!border-danger-200 dark:hover:!bg-danger-500/10"
                          >
                            Từ chối
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs font-medium text-gray-400 dark:text-surface-500 bg-gray-100 dark:bg-surface-800 px-3 py-1.5 rounded-lg inline-block">
                          Đã xử lý
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })()}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-100 dark:border-surface-700 bg-gray-50/50 dark:bg-surface-800/50 flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500 dark:text-surface-400">
              Hiển thị <span className="text-gray-900 dark:text-white">{(page * 10) + 1}</span> - <span className="text-gray-900 dark:text-white">{Math.min((page + 1) * 10, totalElements)}</span> trong <span className="text-gray-900 dark:text-white">{totalElements}</span> đơn
            </span>
            
            <div className="flex items-center gap-1 bg-white dark:bg-surface-900 p-1 border border-gray-200 dark:border-surface-700 rounded-xl shadow-sm">
              <button 
                aria-label="Trang trước"
                disabled={page === 0}
                onClick={() => { setLoading(true); setPage(p => Math.max(0, p - 1)); }}
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed dark:text-surface-400 dark:hover:bg-surface-700 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <div className="flex items-center px-1">
                {generatePageNumbers().map((pageNum) => (
                  <button
                    key={pageNum}
                    onClick={() => { setLoading(true); setPage(pageNum); }}
                    className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm font-bold transition-all duration-200 ${
                      page === pageNum 
                        ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20' 
                        : 'text-gray-600 hover:bg-gray-100 dark:text-surface-300 dark:hover:bg-surface-700'
                    }`}
                  >
                    {pageNum + 1}
                  </button>
                ))}
              </div>

              <button 
                aria-label="Trang sau"
                disabled={page >= totalPages - 1}
                onClick={() => { setLoading(true); setPage(p => Math.min(totalPages - 1, p + 1)); }}
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed dark:text-surface-400 dark:hover:bg-surface-700 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AffiliateApplicationsAdminPage;
