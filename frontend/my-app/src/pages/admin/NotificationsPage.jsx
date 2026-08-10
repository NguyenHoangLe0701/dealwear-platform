import React, { useState, useEffect, useCallback } from 'react';
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, m } from 'framer-motion';
import { 
  Bell, ShieldCheck, Link as LinkIcon, Megaphone, ShoppingBag, 
  CheckCircle2, Trash2, Search, Loader2, AlertTriangle, RefreshCw
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import api from '../../services/api';
import NotificationComposerModal from './components/NotificationComposerModal';

const formatTime = (dateString) => {
  if (!dateString) return 'Vừa xong';
  const now = new Date();
  const past = new Date(dateString);
  const diffInMs = now - past;
  const diffInMins = Math.floor(diffInMs / 60000);
  
  if (diffInMins < 1) return 'Vừa xong';
  if (diffInMins < 60) return `${diffInMins} phút trước`;
  const diffInHours = Math.floor(diffInMins / 60);
  if (diffInHours < 24) return `${diffInHours} giờ trước`;
  return past.toLocaleDateString('vi-VN');
};

// Dựa trên trường `type` từ API: EMAIL | SMS | PUSH | SYSTEM
const getNotificationIcon = (type) => {
  switch (type) {
    case 'EMAIL': return <LinkIcon className="w-7 h-7" />;
    case 'SMS':   return <Megaphone className="w-7 h-7" />;
    case 'PUSH':  return <ShoppingBag className="w-7 h-7" />;
    case 'SYSTEM': return <ShieldCheck className="w-7 h-7" />;
    default:       return <Bell className="w-7 h-7" />;
  }
};

const getNotificationColor = (type) => {
  switch (type) {
    case 'EMAIL':  return 'text-indigo-400';
    case 'SMS':    return 'text-orange-400';
    case 'PUSH':   return 'text-emerald-400';
    case 'SYSTEM': return 'text-red-400';
    default:       return 'text-blue-400';
  }
};

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL'); // ALL, UNREAD, READ
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [user] = useState(() => {
    const userDataStr = localStorage.getItem('dealwear_user');
    return userDataStr ? JSON.parse(userDataStr) : { id: 'guest' };
  });

  const fetchNotifications = useCallback(() => {
    if (!user || user.id === 'guest') {
      setLoading(false);
      return Promise.resolve();
    }
    return api.get(`/notifications/${user.id}?page=0&size=100`)
      .then(response => {
        const notificationList = response.data?.data?.content || [];
        setNotifications(notificationList.map(n => ({
          ...n,
          time: formatTime(n.createdAt),
          read: n.read === undefined ? n.isRead : n.read
        })));
      })
      .catch(error => {
        console.error('Lỗi khi tải thông báo:', error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [user]);

  const handleReload = () => {
    setIsRefreshing(true);
    setLoading(true);
    fetchNotifications().finally(() => {
      setIsRefreshing(false);
    });
  };

  useEffect(() => {
    let active = true;
    if (!user || user.id === 'guest') {
      Promise.resolve().then(() => {
        if (active) setLoading(false);
      });
      return () => { active = false; };
    }
    api.get(`/notifications/${user.id}?page=0&size=100`)
      .then(response => {
        if (!active) return;
        const notificationList = response.data?.data?.content || [];
        setNotifications(notificationList.map(n => ({
          ...n,
          time: formatTime(n.createdAt),
          read: n.read === undefined ? n.isRead : n.read
        })));
      })
      .catch(error => {
        if (active) console.error('Lỗi khi tải thông báo:', error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [user]);

  const handleMarkAsRead = async (id) => {
    try {
      await api.post(`/notifications/read/${id}`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
      // Dispatch event to sync with NotificationHub in header
      globalThis.dispatchEvent(new Event('dealwear_notification_read'));
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    const unreadIds = notifications.flatMap(n => n.read ? [] : [n.id]);
    if (unreadIds.length === 0) return;
    
    try {
      // Optimistic update
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      // Note: Ideally the backend should have a /read-all endpoint, 
      // but for now we loop. Can be optimized later.
      await Promise.all(unreadIds.map(id => api.post(`/notifications/read/${id}`)));
      globalThis.dispatchEvent(new Event('dealwear_notification_read'));
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const deleteNotify = async (e, id) => {
    e.stopPropagation();
    try {
      await api.delete(`/notifications/${id}`);
      setNotifications(prev => prev.filter(n => n.id !== id));
      globalThis.dispatchEvent(new Event('dealwear_notification_read'));
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  const handleDeleteAll = () => {
    setDeleteModalOpen(true);
  };

  const confirmDeleteAll = async () => {
    setDeleteModalOpen(false);
    try {
      // Optimitic update
      const currentNotifications = [...notifications];
      setNotifications([]);
      
      const idsToDelete = currentNotifications.map(n => n.id);
      
      // Delete all shown notifications via bulk API
      await api.delete('/notifications/bulk', { data: idsToDelete });
      
      globalThis.dispatchEvent(new Event('dealwear_notification_read'));
    } catch (error) {
      console.error('Error deleting all notifications:', error);
    }
  };

  const handleNotificationClick = (n) => {
    if (!n.read) handleMarkAsRead(n.id);
    if (n.actionUrl) {
      try {
        const url = new URL(n.actionUrl, globalThis.location.origin);
        navigate(url.pathname + url.search + url.hash);
      } catch {
        navigate(n.actionUrl);
      }
    }
  };

  const filteredNotifications = notifications.filter(n => {
    const matchesSearch = (n.title || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (n.message || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'ALL' || (filter === 'UNREAD' && !n.read) || (filter === 'READ' && n.read);
    return matchesSearch && matchesFilter;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface-800 p-6 rounded-2xl border border-surface-700/50 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="flex items-center gap-4 relative z-10">
          <Bell className="w-10 h-10 text-surface-100 shrink-0" />
          <div>
            <h1 className="text-2xl font-bold text-surface-100 mb-1">Trung tâm Thông báo</h1>
            <p className="text-surface-400 text-sm">
              Bạn có {unreadCount} thông báo chưa đọc
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 relative z-10">
          <button type="button" 
            onClick={handleReload}
            disabled={isRefreshing || loading}
            className="px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition bg-surface-800 text-surface-200 hover:bg-surface-700 border border-surface-700 shadow-md cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-brand-400' : ''}`} />
            Làm mới
          </button>

          <button type="button" 
            onClick={() => setComposerOpen(true)}
            className="px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition bg-brand-500 text-white hover:bg-brand-600 shadow-lg shadow-brand-500/25"
          >
            <Megaphone className="w-4 h-4" />
            Soạn Thông báo
          </button>
          <button type="button" 
            onClick={handleMarkAllAsRead}
            disabled={unreadCount === 0}
            className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition ${
              unreadCount > 0 
                ? 'bg-surface-200 text-surface-900 hover:bg-surface-300 border border-surface-300' 
                : 'bg-surface-800 text-surface-500 border border-surface-700 cursor-not-allowed'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            Đánh dấu đã đọc tất cả
          </button>
          
          <button type="button" 
            onClick={handleDeleteAll}
            disabled={notifications.length === 0}
            className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition ${
              notifications.length > 0 
                ? 'bg-danger-500/10 text-danger-500 hover:bg-danger-500 hover:text-white border border-danger-500/20' 
                : 'bg-surface-800 text-surface-500 border border-surface-700 cursor-not-allowed'
            }`}
          >
            <Trash2 className="w-4 h-4" />
            Xóa tất cả
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex gap-2 w-full sm:w-auto p-1 bg-surface-800 rounded-xl border border-surface-700/50">
          {['ALL', 'UNREAD', 'READ'].map(f => (
            <button type="button"
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-sm font-bold transition ${
                filter === f 
                  ? 'bg-brand-500/10 text-brand-500 border border-brand-500/20' 
                  : 'text-surface-500 hover:text-surface-100 hover:bg-surface-700/40 border border-transparent'
              }`}
            >
              {f === 'ALL' && 'Tất cả'}
              {f === 'UNREAD' && 'Chưa đọc'}
              {f === 'READ' && 'Đã đọc'}
            </button>
          ))}
        </div>
        
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input
            type="text"
            placeholder="Tìm kiếm thông báo..."
            aria-label="Tìm kiếm thông báo"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-surface-700/50 border border-surface-600/50 rounded-xl py-2.5 pl-10 pr-4 text-sm text-surface-100 placeholder-surface-500 focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/50 transition"
          />
        </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 bg-surface-800/50 rounded-2xl border border-surface-700/50">
             <Loader2 className="w-8 h-8 text-brand-500 animate-spin mb-4" />
             <p className="text-surface-400">Đang tải thông báo...</p>
          </div>
        )}
        {!loading && filteredNotifications.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 bg-surface-800/50 rounded-2xl border border-surface-700/50">
             <Bell className="w-12 h-12 text-surface-600 mb-4" />
             <p className="text-lg font-bold text-surface-300">Không có thông báo nào</p>
             <p className="text-surface-500 mt-1">
               {searchTerm ? 'Không tìm thấy kết quả phù hợp với từ khóa.' : 'Hộp thư của bạn hiện đang trống.'}
             </p>
          </div>
        )}
        {!loading && filteredNotifications.length > 0 && (
          <AnimatePresence initial={false}>
            {filteredNotifications.map((n) => (
              <m.div
                key={n.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                onClick={() => handleNotificationClick(n)}
                className={`group flex flex-col sm:flex-row gap-4 p-4 rounded-xl border transition cursor-pointer relative overflow-hidden ${
                  n.read 
                    ? 'bg-surface-800/50 border-surface-700/50 hover:border-surface-600'
                    : 'bg-surface-800 border-brand-500/30 hover:border-brand-500/60 shadow-lg shadow-brand-500/5'
                }`}
              >
                {!n.read && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-brand-500" />
                )}
                
                <div className={`mt-0.5 flex items-center justify-center shrink-0 ${getNotificationColor(n.type)}`}>
                  {getNotificationIcon(n.type)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 mb-1.5">
                     <h3 className={`text-base font-bold truncate ${n.read ? 'text-surface-400' : 'text-surface-100'}`}>
                       {n.title}
                     </h3>
                     <span className="text-xs font-medium text-surface-500 whitespace-nowrap bg-surface-800/50 px-2 py-1 rounded-md border border-surface-700/50">
                       {n.time}
                     </span>
                  </div>
                  <p className={`text-sm leading-relaxed ${n.read ? 'text-surface-500' : 'text-surface-300'}`}>
                    {n.message}
                  </p>
                  
                  {n.actionUrl && (
                    <div className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-brand-400 bg-brand-500/10 group-hover:bg-brand-500/20 px-3 py-1.5 rounded-lg transition-colors w-fit">
                      <LinkIcon className="w-3.5 h-3.5" />
                      Nhấn để xem chi tiết
                    </div>
                  )}
                </div>

                <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 flex gap-2 transition-opacity">
                   <button type="button" 
                    onClick={(e) => deleteNotify(e, n.id)}
                    className="p-2 rounded-xl bg-surface-700 text-surface-400 hover:bg-danger-500/10 hover:text-danger-400 transition-colors shadow-lg"
                    title="Xóa thông báo"
                   >
                     <Trash2 className="w-4 h-4" />
                   </button>
                </div>
              </m.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* ──── Delete Confirmation Modal ──── */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Xác nhận xóa"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteModalOpen(false)}>Hủy</Button>
            <button type="button"
              onClick={confirmDeleteAll}
              className="px-4 py-2 text-sm font-semibold bg-danger-500 hover:bg-danger-600 text-white rounded-lg transition-colors"
            >
              Xóa tất cả
            </button>
          </>
        }
      >
        <div className="text-center py-4">
          <div className="w-14 h-14 mx-auto mb-4 bg-danger-500/10 rounded-2xl flex items-center justify-center">
            <AlertTriangle className="w-7 h-7 text-danger-400" />
          </div>
          <p className="text-surface-200 font-medium mb-2">
            Bạn có chắc chắn muốn xóa tất cả thông báo?
          </p>
          <p className="text-xs text-surface-500 mt-3">
            Hành động này sẽ xóa vĩnh viễn toàn bộ lịch sử thông báo của bạn. Không thể hoàn tác.
          </p>
        </div>
      </Modal>

      {/* ──── Notification Composer Modal ──── */}
      <NotificationComposerModal 
        isOpen={composerOpen} 
        onClose={() => setComposerOpen(false)} 
      />
    </div>
  );
}
