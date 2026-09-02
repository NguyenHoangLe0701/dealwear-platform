import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  MessageSquare, Search, Reply, Trash2, CheckCircle, Clock, Mail, X, Send,
  AlertTriangle, RefreshCw, Ticket, User, Sparkles, Wrench, ShieldAlert,
  Globe, Crown, Flame, Filter, Zap, CheckCircle2
} from 'lucide-react';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import toast from 'react-hot-toast';
import api from '../../services/api';

const CATEGORY_CONFIG = {
  PAYMENT: {
    label: 'Thanh Toán & Nạp Rút',
    icon: ShieldAlert,
    badge: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-slate-800 dark:text-rose-300 dark:border-slate-700'
  },
  VOUCHER: {
    label: 'Mã Giảm Giá / Voucher',
    icon: Ticket,
    badge: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-slate-800 dark:text-purple-300 dark:border-slate-700'
  },
  ACCOUNT: {
    label: 'Tài Khoản & Đăng Nhập',
    icon: User,
    badge: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-slate-800 dark:text-blue-300 dark:border-slate-700'
  },
  TECHNICAL: {
    label: 'Lỗi Kỹ Thuật Web',
    icon: Wrench,
    badge: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-slate-800 dark:text-amber-300 dark:border-slate-700'
  },
  FEEDBACK: {
    label: 'Góp Ý Hệ Thống',
    icon: Sparkles,
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-slate-800 dark:text-emerald-300 dark:border-slate-700'
  },
  SECONDHAND: {
    label: 'Ký Gửi Secondhand',
    icon: Ticket,
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-slate-800 dark:text-indigo-300 dark:border-slate-700'
  },
  GENERAL: {
    label: 'Hỗ Trợ Chung',
    icon: MessageSquare,
    badge: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
  }
};

const PRIORITY_CONFIG = {
  URGENT: {
    label: 'Khẩn Cấp',
    icon: Flame,
    weight: 4,
    badge: 'bg-rose-50 text-rose-700 border-rose-200 font-bold dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/30',
    cardBorder: 'border-slate-200/90 dark:border-slate-800'
  },
  HIGH: {
    label: 'Ưu Tiên Cao',
    icon: Zap,
    weight: 3,
    badge: 'bg-amber-50 text-amber-700 border-amber-200 font-semibold dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30',
    cardBorder: 'border-slate-200/90 dark:border-slate-800'
  },
  MEDIUM: {
    label: 'Bình Thường',
    icon: Clock,
    weight: 2,
    badge: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    cardBorder: 'border-slate-200/90 dark:border-slate-800'
  },
  LOW: {
    label: 'Thấp',
    icon: Clock,
    weight: 1,
    badge: 'bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-850 dark:text-slate-400 dark:border-slate-800',
    cardBorder: 'border-slate-200/90 dark:border-slate-800'
  }
};

const STATUS_CONFIG = {
  OPEN: {
    label: 'Chờ Xử Lý',
    badge: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20',
    dot: 'bg-amber-500'
  },
  IN_PROGRESS: {
    label: 'Đang Xử Lý',
    badge: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20',
    dot: 'bg-blue-500'
  },
  RESOLVED: {
    label: 'Đã Giải Quyết',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
    dot: 'bg-emerald-500'
  },
  CLOSED: {
    label: 'Đã Đóng',
    badge: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
    dot: 'bg-slate-400'
  }
};

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTab, setFilterTab] = useState('all');
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchTickets = useCallback((showToast = false) => {
    return api.get('/notifications/admin/support/tickets')
      .then(res => {
        const raw = res.data?.tickets || [];
        const mapped = raw.map(t => {
          const msgs = t.messages || [];
          const userMsgObj = msgs.find(m => m.sender_type === 'USER');
          const userMessage = userMsgObj?.message || t.subject || 'Không có nội dung chi tiết';
          const adminReplies = msgs.filter(m => m.sender_type === 'ADMIN').map(m => ({
            message: m.message,
            date: m.created_at
          }));

          const rawUserId = t.user_id || 'guest:127.0.0.1';
          const isGuest = rawUserId.startsWith('guest:') || rawUserId === 'guest-user';

          let clientIp = isGuest && rawUserId.startsWith('guest:') ? rawUserId.replace('guest:', '') : null;
          if (!clientIp) {
            const ipMatch = userMessage.match(/IP:\s*([0-9a-fA-F.:]+)/);
            if (ipMatch) clientIp = ipMatch[1];
          }
          if (!clientIp) clientIp = '127.0.0.1';

          const emailMatch = userMessage.match(/Email:\s*([^\s|]+)|([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
          const userEmail = emailMatch ? (emailMatch[1] || emailMatch[2]) : null;

          const displayMessage = userMessage.replace(/^(IP:[^\n]+\n?|Email:[^\n]+\n?)+/gi, '').trim();

          const priorityKey = (t.priority || 'MEDIUM').toUpperCase();
          const categoryKey = (t.category || 'GENERAL').toUpperCase();

          return {
            id: t.id,
            userId: rawUserId,
            isGuest,
            clientIp,
            userEmail,
            displayName: isGuest ? 'Khách vãng lai' : `Thành viên #${rawUserId.substring(0, 8)}`,
            subject: t.subject || 'Yêu cầu hỗ trợ',
            message: displayMessage || userMessage,
            replies: adminReplies,
            status: t.status || 'OPEN',
            date: t.created_at || new Date().toISOString(),
            read: t.status !== 'OPEN',
            category: categoryKey,
            priority: priorityKey
          };
        });
        setComplaints(mapped);
        if (showToast) toast.success('Đã làm mới danh sách tin nhắn & khiếu nại!');
      })
      .catch(err => {
        console.error('Lỗi khi tải danh sách khiếu nại:', err);
        if (showToast) toast.error('Không thể tải danh sách khiếu nại từ server.');
      })
      .finally(() => {
        setLoading(false);
        setIsRefreshing(false);
      });
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const handleReload = () => {
    setIsRefreshing(true);
    fetchTickets(true);
  };

  const openDeleteModal = (id = null) => {
    setDeleteTarget(id);
    setDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    const targetId = deleteTarget;
    setDeleteModalOpen(false);
    
    const deletePromise = targetId === null
      ? api.delete('/notifications/admin/support/tickets')
      : api.delete(`/notifications/admin/support/tickets/${targetId}`);

    return deletePromise
      .then(() => {
        if (targetId === null) {
          setComplaints([]);
          toast.success('Đã xóa toàn bộ vé khiếu nại khỏi Database!');
        } else {
          setComplaints(prev => prev.filter(c => c.id !== targetId));
          toast.success('Đã xóa vé khiếu nại vĩnh viễn khỏi Database!');
        }
      })
      .catch(err => {
        console.error('Lỗi khi xóa vé hỗ trợ:', err);
        toast.error('Không thể xóa vé trên server. Vui lòng thử lại sau.');
        fetchTickets();
      })
      .finally(() => {
        setDeleteTarget(null);
      });
  };

  const handleReplyClick = (c) => {
    if (replyingTo === c.id) {
      setReplyingTo(null);
      setReplyMessage('');
    } else {
      setReplyingTo(c.id);
      setReplyMessage('Cảm ơn bạn đã phản hồi. DealWear đã kiểm tra và xử lý xong sự cố của bạn.');
    }
  };

  const handleSendReply = async (ticketId) => {
    if (!replyMessage.trim()) {
      toast.error('Vui lòng nhập nội dung trả lời.');
      return;
    }
    try {
      await api.post(`/notifications/admin/support/tickets/${ticketId}/reply`, { message: replyMessage });
      toast.success('Đã gửi phản hồi thành công!');
      setReplyingTo(null);
      setReplyMessage('');
      fetchTickets();
    } catch (err) {
      console.error('Lỗi khi gửi phản hồi:', err);
      toast.error('Không thể gửi phản hồi. Vui lòng thử lại sau.');
    }
  };

  const handleMarkRead = async (ticketId) => {
    try {
      await api.put(`/notifications/admin/support/tickets/${ticketId}/status?status=IN_PROGRESS`);
      setComplaints(prev => prev.map(c => c.id === ticketId ? { ...c, read: true, status: 'IN_PROGRESS' } : c));
      toast.success('Đã chuyển trạng thái sang Đang Xử Lý');
    } catch {
      setComplaints(prev => prev.map(c => c.id === ticketId ? { ...c, read: true } : c));
      toast.success('Đã đánh dấu đã đọc');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const openTickets = complaints.filter(c => !c.read);
      await Promise.all(openTickets.map(c => api.put(`/notifications/admin/support/tickets/${c.id}/status?status=IN_PROGRESS`)));
      setComplaints(prev => prev.map(c => ({ ...c, read: true, status: 'IN_PROGRESS' })));
      toast.success('Đã đánh dấu xử lý tất cả');
    } catch {
      setComplaints(prev => prev.map(c => ({ ...c, read: true })));
      toast.success('Đã đánh dấu đã đọc');
    }
  };

  const stats = useMemo(() => {
    const total = complaints.length;
    const urgent = complaints.filter(c => c.priority === 'URGENT' || c.priority === 'HIGH').length;
    const member = complaints.filter(c => !c.isGuest).length;
    const guest = complaints.filter(c => c.isGuest).length;
    const unread = complaints.filter(c => !c.read).length;
    const resolved = complaints.filter(c => c.read).length;
    return { total, urgent, member, guest, unread, resolved };
  }, [complaints]);

  const sortedAndFilteredComplaints = useMemo(() => {
    return complaints
      .filter(c => {
        const q = searchTerm.toLowerCase();
        const match = c.displayName?.toLowerCase().includes(q) ||
                      c.userEmail?.toLowerCase().includes(q) ||
                      c.clientIp?.toLowerCase().includes(q) ||
                      c.subject?.toLowerCase().includes(q) ||
                      c.message?.toLowerCase().includes(q) ||
                      c.category?.toLowerCase().includes(q);

        if (!match) return false;

        if (filterTab === 'urgent') return c.priority === 'URGENT' || c.priority === 'HIGH';
        if (filterTab === 'member') return !c.isGuest;
        if (filterTab === 'guest') return c.isGuest;
        if (filterTab === 'unread') return !c.read;
        if (filterTab === 'resolved') return c.read;
        return true;
      })
      .sort((a, b) => {
        const weightA = PRIORITY_CONFIG[a.priority]?.weight || 2;
        const weightB = PRIORITY_CONFIG[b.priority]?.weight || 2;
        if (weightB !== weightA) {
          return weightB - weightA;
        }
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      });
  }, [complaints, searchTerm, filterTab]);

  return (
    <div className="space-y-6 animate-fade-in pb-16">

      <div className="relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800/90 rounded-2xl p-6 shadow-sm dark:shadow-xl backdrop-blur-md">
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 border border-brand-200 dark:bg-linear-to-br dark:from-brand-500/20 dark:via-purple-500/10 dark:to-transparent dark:border-brand-500/30 dark:text-brand-400 flex items-center justify-center shadow-xs shrink-0">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3 tracking-tight">
                Tin Nhắn &amp; Khiếu Nại
                {stats.urgent > 0 && (
                  <span className="px-3 py-0.5 text-xs font-extrabold bg-rose-500 text-white dark:bg-rose-500/20 dark:text-rose-400 dark:border dark:border-rose-500/30 rounded-full shadow-xs flex items-center gap-1.5 animate-pulse">
                    <Flame className="w-3.5 h-3.5" />
                    {stats.urgent} vé ưu tiên cao
                  </span>
                )}
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">
                Phân loại vé hỗ trợ tự động: Phân tách Thành viên đã đăng nhập vs Khách vãng lai và mức độ Khẩn cấp.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-xs">
              <span className="text-slate-500 dark:text-slate-400">Tổng vé:</span>
              <span className="font-bold text-slate-900 dark:text-white">{stats.total}</span>
              <span className="text-slate-300 dark:text-slate-600">|</span>
              <span className="text-amber-600 dark:text-amber-400 font-semibold">Chờ: {stats.unread}</span>
            </div>

            <button
              type="button"
              onClick={handleReload}
              disabled={isRefreshing}
              className="px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-800 dark:text-slate-200 dark:border-slate-700/80 shadow-xs cursor-pointer active:scale-95"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-brand-500' : 'text-slate-400'}`} />
              <span>Làm mới</span>
            </button>

            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={stats.unread === 0}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition cursor-pointer active:scale-95 ${
                stats.unread > 0
                  ? 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white font-black shadow-md'
                  : 'bg-slate-100 text-slate-400 border border-slate-200 dark:bg-slate-800/50 dark:text-slate-500 dark:border-slate-800 cursor-not-allowed'
              }`}
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Đánh dấu đã đọc</span>
            </button>

            <button
              type="button"
              onClick={() => openDeleteModal(null)}
              disabled={complaints.length === 0}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition cursor-pointer active:scale-95 ${
                complaints.length > 0
                  ? 'bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/30'
                  : 'bg-slate-100 text-slate-400 border border-slate-200 dark:bg-slate-800/50 dark:text-slate-500 dark:border-slate-800 cursor-not-allowed'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Xóa tất cả</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="flex flex-wrap gap-1.5 p-1.5 bg-slate-100/90 dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs backdrop-blur-md">
          {[
            { key: 'all', label: 'Tất cả', count: stats.total, icon: Filter },
            { key: 'urgent', label: 'Khẩn cấp & Cao', count: stats.urgent, icon: Flame, highlight: true },
            { key: 'member', label: 'Thành viên', count: stats.member, icon: Crown },
            { key: 'guest', label: 'Khách vãng lai (IP)', count: stats.guest, icon: Globe },
            { key: 'unread', label: 'Chờ xử lý', count: stats.unread, icon: Clock },
            { key: 'resolved', label: 'Đã giải quyết', count: stats.resolved, icon: CheckCircle2 }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = filterTab === tab.key;
            return (
              <button
                type="button"
                key={tab.key}
                onClick={() => setFilterTab(tab.key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200 dark:bg-slate-800 dark:text-white dark:border-slate-700/80'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/40'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${tab.highlight && tab.count > 0 ? 'text-rose-500 dark:text-rose-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  (() => {
                    if (tab.highlight && tab.count > 0) {
                      return 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300 dark:border dark:border-rose-500/30';
                    }
                    if (isActive) {
                      return 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-200';
                    }
                    return 'bg-slate-200/60 text-slate-600 dark:bg-slate-800/80 dark:text-slate-400';
                  })()
                }`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm theo mã user, IP, nội dung, chủ đề..."
            aria-label="Tìm kiếm tin nhắn"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl py-2.5 pl-10 pr-4 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition shadow-2xs"
          />
        </div>
      </div>

      <div className="space-y-4">
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <RefreshCw className="w-8 h-8 text-brand-500 animate-spin mb-3" />
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Đang tải danh sách khiếu nại từ máy chủ...</p>
          </div>
        )}

        {!loading && sortedAndFilteredComplaints.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200 dark:border-slate-800 text-center p-6 shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 flex items-center justify-center text-slate-400 mb-3">
              <MessageSquare className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">Không có tin nhắn nào</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
              {searchTerm ? 'Không tìm thấy kết quả phù hợp với từ khóa.' : 'Hiện tại chưa có vé hỗ trợ nào trong mục này.'}
            </p>
          </div>
        )}

        {!loading && sortedAndFilteredComplaints.map(c => {
          const categoryMeta = CATEGORY_CONFIG[c.category] || CATEGORY_CONFIG.GENERAL;
          const priorityMeta = PRIORITY_CONFIG[c.priority] || PRIORITY_CONFIG.MEDIUM;
          const statusMeta = STATUS_CONFIG[c.status] || STATUS_CONFIG.OPEN;
          const CategoryIcon = categoryMeta.icon;
          const PriorityIcon = priorityMeta.icon;

          return (
            <div
              key={c.id}
              className={`bg-white dark:bg-slate-900/90 rounded-2xl border transition-all duration-300 overflow-hidden shadow-xs hover:shadow-lg hover:border-slate-300 dark:hover:border-slate-700/80 relative group ${
                c.read ? 'border-slate-200/90 dark:border-slate-800/90' : 'border-l-4 border-l-brand-500 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="p-5 space-y-4">
                
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-3.5 border-b border-slate-100 dark:border-slate-800/80">
                  
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 font-bold text-xs shrink-0 bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 shadow-xs">
                      {c.isGuest ? (
                        <Globe className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                      ) : (
                        <Crown className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        {c.isGuest ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800/90 dark:text-slate-300 dark:border-slate-700/80">
                            <Globe className="w-3 h-3 text-slate-400" />
                            Khách Vãng Lai
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20">
                            <Crown className="w-3 h-3 text-amber-500" />
                            Thành Viên
                          </span>
                        )}

                        <span className="font-bold text-sm text-slate-900 dark:text-slate-100 tracking-tight">
                          {c.displayName}
                        </span>

                        {!c.read && (
                          <span className="px-2 py-0.5 text-[10px] font-black bg-brand-500 text-white rounded-full uppercase tracking-wider animate-pulse">
                            MỚI
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                        {c.userEmail && (
                          <span className="flex items-center gap-1.5 font-mono text-slate-700 dark:text-slate-300 font-medium">
                            <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            {c.userEmail}
                          </span>
                        )}

                        {c.clientIp && (
                          <span className="flex items-center gap-1.5 font-mono bg-slate-100 dark:bg-slate-800/70 px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-slate-700/60 text-slate-700 dark:text-slate-300 text-xs font-semibold">
                            <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            IP: {c.clientIp}
                          </span>
                        )}

                        <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          {new Date(c.date).toLocaleString('vi-VN', {
                            hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric'
                          })}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold border ${priorityMeta.badge}`}>
                      <PriorityIcon className="w-3.5 h-3.5" />
                      {priorityMeta.label}
                    </span>

                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold border ${categoryMeta.badge}`}>
                      <CategoryIcon className="w-3.5 h-3.5" />
                      {categoryMeta.label}
                    </span>

                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border ${statusMeta.badge}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                      {statusMeta.label}
                    </span>

                    <div className="flex items-center gap-1.5 pl-2 border-l border-slate-200 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => handleReplyClick(c)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer active:scale-95 ${
                          replyingTo === c.id
                            ? 'bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-white border border-slate-300 dark:border-slate-700 shadow-sm'
                            : 'bg-linear-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white shadow-md shadow-brand-500/20'
                        }`}
                      >
                        <Reply className="w-3.5 h-3.5" />
                        <span>Phản hồi</span>
                      </button>

                      {!c.read && (
                        <button
                          type="button"
                          onClick={() => handleMarkRead(c.id)}
                          className="p-2 rounded-xl text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:text-emerald-400 dark:hover:bg-emerald-500/10 border border-slate-200 dark:border-slate-800 transition cursor-pointer"
                          title="Đánh dấu đang xử lý"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => openDeleteModal(c.id)}
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-500/10 border border-slate-200 dark:border-slate-800 transition cursor-pointer"
                        title="Xóa vé"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h4 className="font-bold text-base text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Chủ đề:</span>
                    {c.subject}
                  </h4>

                  <div className="p-4 rounded-xl bg-slate-50/90 border border-slate-200/80 text-sm text-slate-800 leading-relaxed font-normal dark:bg-slate-950/70 dark:border-slate-800/90 dark:text-slate-200 whitespace-pre-wrap shadow-inner">
                    {c.message}
                  </div>
                </div>

                {c.replies && c.replies.length > 0 && (
                  <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
                    <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
                      <Reply className="w-3.5 h-3.5 text-brand-500 dark:text-brand-400 rotate-180" />
                      Lịch sử phản hồi từ Admin ({c.replies.length})
                    </div>

                    <div className="space-y-2.5 pl-3 border-l-2 border-brand-500/40">
                      {c.replies.map((reply, idx) => (
                        <div key={reply.date || `reply-${idx}`} className="p-3.5 bg-brand-50/40 border border-brand-100 dark:bg-slate-950/80 dark:border-slate-800/90 rounded-xl space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-brand-700 dark:text-brand-400 flex items-center gap-1.5">
                              <Crown className="w-3 h-3 text-amber-500 dark:text-amber-400" />
                              Admin DealWear
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {new Date(reply.date).toLocaleString('vi-VN', {
                                hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric'
                              })}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap pt-1">
                            {reply.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {replyingTo === c.id && (
                  <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-brand-200 dark:bg-slate-950/90 dark:border-brand-500/30 space-y-3 animate-fade-in shadow-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-brand-600 dark:text-brand-400 flex items-center gap-1.5">
                        <Send className="w-3.5 h-3.5" />
                        Gửi phản hồi trực tiếp tới người dùng
                      </span>
                      <button
                        type="button"
                        onClick={() => setReplyingTo(null)}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-white transition p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {[
                        'Cảm ơn bạn đã phản hồi. DealWear đã kiểm tra và xử lý xong sự cố của bạn.',
                        'Bộ phận kỹ thuật đang kiểm tra mã giảm giá này, vui lòng chờ trong 15-30 phút.',
                        'Vui lòng cung cấp thêm hình ảnh lỗi để chúng tôi có thể hỗ trợ nhanh nhất.'
                      ].map((tpl) => (
                        <button
                          key={tpl}
                          type="button"
                          onClick={() => setReplyMessage(tpl)}
                          className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 text-[11px] text-slate-700 border border-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-800 dark:text-slate-300 dark:border-slate-700/60 transition text-left cursor-pointer truncate max-w-xs"
                        >
                          "{tpl.substring(0, 35)}..."
                        </button>
                      ))}
                    </div>

                    <textarea
                      rows={4}
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      placeholder="Nhập nội dung câu trả lời hỗ trợ..."
                      className="w-full bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-700/80 rounded-xl p-3 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition resize-none"
                    />

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setReplyingTo(null)}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition"
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSendReply(c.id)}
                        className="px-5 py-2 rounded-xl text-xs font-bold bg-linear-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white shadow-md shadow-brand-500/20 transition active:scale-95 flex items-center gap-2"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Gửi phản hồi ngay</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ══ Delete Confirmation Modal ══ */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Xác nhận xóa vé khiếu nại"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteModalOpen(false)}>Hủy</Button>
            <button
              type="button"
              onClick={confirmDelete}
              className="px-4 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl transition shadow-xs cursor-pointer"
            >
              {deleteTarget === null ? 'Xóa toàn bộ vé' : 'Xác nhận xóa vé'}
            </button>
          </>
        }
      >
        <div className="text-center py-4 space-y-3">
          <div className="w-14 h-14 mx-auto bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-2xl flex items-center justify-center text-rose-600 dark:text-rose-400">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">
              {deleteTarget === null ? 'Xóa toàn bộ vé trong hệ thống?' : 'Xóa vé hỗ trợ này khỏi Database?'}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Dữ liệu vé cùng các tin nhắn liên quan sẽ bị xóa vĩnh viễn và không thể khôi phục.
            </p>
          </div>
        </div>
      </Modal>

    </div>
  );
}
