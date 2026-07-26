import { useState, useEffect } from 'react';
import {
  MessageSquare, Search, Reply, Trash2, CheckCircle, Clock, Mail, X, Send, AlertTriangle
} from 'lucide-react';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import toast from 'react-hot-toast';
import api from '../../services/api';

const STORAGE_KEY = 'dealwear_complaints:v1';
const getComplaintsStorage = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
};

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState(getComplaintsStorage);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null); // null = xóa tất cả, string id = xóa 1

  const [filterPriority, setFilterPriority] = useState('all');

  const fetchAdminTickets = async () => {
    try {
      const res = await api.get('/products/admin/support/tickets');
      const apiList = res.data || res;
      if (Array.isArray(apiList) && apiList.length > 0) {
        const formatted = apiList.map(t => ({
          id: t.id,
          ticketCode: t.ticketCode || (`DW-2026-${String(t.id).slice(-4)}`),
          name: t.customerName || 'Khách hàng',
          email: t.customerEmail,
          topic: t.topic,
          message: t.message,
          priority: t.priority || 'MEDIUM',
          status: t.status || 'NEW',
          date: t.createdAt || new Date().toISOString(),
          read: t.status !== 'NEW',
          replies: t.replies || []
        }));
        setComplaints(formatted);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(formatted));
        return;
      }
    } catch (err) {
      console.warn('Admin API support tickets fetch failed or offline, using localStorage fallback:', err);
    }
    setComplaints(getComplaintsStorage());
  };

  useEffect(() => {
    fetchAdminTickets();
    const loadComplaints = () => {
      setComplaints(getComplaintsStorage());
    };
    globalThis.addEventListener('storage', loadComplaints);
    globalThis.addEventListener('complaint_added', loadComplaints);
    return () => {
      globalThis.removeEventListener('storage', loadComplaints);
      globalThis.removeEventListener('complaint_added', loadComplaints);
    };
  }, []);

  const openDeleteModal = (id = null) => {
    setDeleteTarget(id);
    setDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    setDeleteModalOpen(false);
    const updated = deleteTarget === null
      ? []
      : complaints.filter(c => c.id !== deleteTarget);
    setComplaints(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    globalThis.dispatchEvent(new Event('storage'));
    setDeleteTarget(null);
  };

  const handleReplyClick = (c) => {
    setReplyingTo(c.id);
    setReplyMessage('');
    if (!c.read) handleMarkRead(c.id);
  };

  const handleSendReply = async (c) => {
    if (!replyMessage.trim()) { toast.error('Vui lòng nhập nội dung phản hồi!'); return; }
    try {
      try {
        await api.post(`/products/admin/support/tickets/${c.id}/reply`, {
          message: replyMessage,
          adminUsername: 'admin'
        });
      } catch (e) {
        console.warn('Backend Support Ticket reply endpoint failed or offline:', e);
      }
      await api.post('/admin/notifications/send', {
        eventId: `COMPLAINT-REPLY-${crypto.randomUUID()}`,
        recipient: c.email,
        type: 'EMAIL',
        subject: `Phản hồi khiếu nại: ${c.topic}`,
        message: 'Bạn có một phản hồi mới từ DealWear',
        metadata: {
          template: 'complaint-reply-email',
          customerName: c.name,
          originalTime: new Date(c.date).toLocaleString('vi-VN'),
          originalMessage: c.message,
          replyContent: replyMessage
        }
      });
      const updated = complaints.map(x => x.id === c.id
        ? { ...x, read: true, status: x.status === 'NEW' ? 'IN_PROGRESS' : x.status, replies: [...(x.replies || []), { message: replyMessage, date: new Date().toISOString() }] }
        : x);
      setComplaints(updated);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      toast.success(`Đã gửi phản hồi đến ${c.email}`);
      setReplyingTo(null);
      setReplyMessage('');
    } catch (error) {
      console.error('Lỗi khi gửi email:', error);
      toast.error('Không thể gửi email, vui lòng thử lại sau.');
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await api.patch(`/products/admin/support/tickets/${id}/status?status=${newStatus}`);
      toast.success(`Đã cập nhật trạng thái sang ${newStatus}`);
    } catch (err) {
      console.warn('Offline mode: updating status in localStorage:', err);
      toast.success(`[Offline] Đã cập nhật trạng thái sang ${newStatus}`);
    }
    const updated = complaints.map(c => c.id === id ? { ...c, status: newStatus, read: newStatus !== 'NEW' } : c);
    setComplaints(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    globalThis.dispatchEvent(new Event('storage'));
  };

  const handleMarkRead = (id) => {
    const updated = complaints.map(c => c.id === id ? { ...c, read: true, status: c.status === 'NEW' ? 'IN_PROGRESS' : (c.status || 'IN_PROGRESS') } : c);
    setComplaints(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    globalThis.dispatchEvent(new Event('storage'));
  };

  const handleMarkAllRead = () => {
    const updated = complaints.map(c => ({ ...c, read: true, status: c.status === 'NEW' ? 'IN_PROGRESS' : (c.status || 'IN_PROGRESS') }));
    setComplaints(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    globalThis.dispatchEvent(new Event('storage'));
  };

  const filteredComplaints = complaints.filter(c => {
    const q = searchTerm.toLowerCase();
    const match = c.name?.toLowerCase().includes(q) || c.email?.toLowerCase().includes(q) ||
                  c.topic?.toLowerCase().includes(q) || c.message?.toLowerCase().includes(q) ||
                  c.ticketCode?.toLowerCase().includes(q);
    const status = c.status || (c.read ? 'RESOLVED' : 'NEW');
    const pri = c.priority || 'MEDIUM';

    let matchStatus = true;
    if (filterStatus === 'unread') matchStatus = !c.read || status === 'NEW';
    else if (filterStatus === 'read') matchStatus = c.read && status !== 'NEW';
    else if (filterStatus !== 'all') matchStatus = status === filterStatus;

    let matchPriority = true;
    if (filterPriority !== 'all') matchPriority = pri.toUpperCase() === filterPriority.toUpperCase();

    return match && matchStatus && matchPriority;
  });

  const unreadCount = complaints.filter(c => !c.read).length;

  return (
    <div className="space-y-6 animate-fade-in pb-10">

      {/* ══ Header Banner — đồng bộ NotificationsPage ══ */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface-800 p-6 rounded-2xl border border-surface-700/50 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="flex items-center gap-4 relative z-10">
          <MessageSquare className="w-10 h-10 text-surface-100 shrink-0" />
          <div>
            <h1 className="text-2xl font-bold text-surface-100 mb-1">Tin nhắn &amp; Khiếu nại</h1>
            <p className="text-surface-400 text-sm">Bạn có {unreadCount} tin nhắn chưa đọc</p>
          </div>
        </div>
        <div className="flex gap-3 relative z-10">
          <button type="button" onClick={handleMarkAllRead} disabled={unreadCount === 0}
            className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition ${
              unreadCount > 0
                ? 'bg-surface-200 text-surface-900 hover:bg-surface-300 border border-surface-300'
                : 'bg-surface-800 text-surface-500 border border-surface-700 cursor-not-allowed'
            }`}
          >
            <CheckCircle className="w-4 h-4" /> Đánh dấu đã đọc tất cả
          </button>
          <button type="button" onClick={() => openDeleteModal(null)} disabled={complaints.length === 0}
            className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition ${
              complaints.length > 0
                ? 'bg-danger-500/10 text-danger-500 hover:bg-danger-500 hover:text-white border border-danger-500/20'
                : 'bg-surface-800 text-surface-500 border border-surface-700 cursor-not-allowed'
            }`}
          >
            <Trash2 className="w-4 h-4" /> Xóa tất cả
          </button>
        </div>
      </div>

      {/* ══ Filter & Search — đồng bộ NotificationsPage ══ */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-2 w-full md:w-auto p-1 bg-surface-800 rounded-xl border border-surface-700/50">
          {[['all','Tất cả'],['NEW','Chờ xử lý (NEW)'],['IN_PROGRESS','Đang xử lý'],['RESOLVED','Đã giải quyết'],['CLOSED','Đã đóng']].map(([val, label]) => (
            <button type="button" key={val} onClick={() => setFilterStatus(val)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                filterStatus === val
                  ? 'bg-brand-500/15 text-brand-400 border border-brand-500/30'
                  : 'text-surface-400 hover:text-surface-100 hover:bg-surface-700/40 border border-transparent'
              }`}
            >{label}</button>
          ))}
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="bg-surface-800 border border-surface-700 rounded-xl py-2 px-3 text-xs text-surface-200 font-bold focus:outline-none focus:border-brand-500"
          >
            <option value="all">⚡ Mức ưu tiên: Tất cả</option>
            <option value="URGENT">🔴 Khẩn cấp (Urgent)</option>
            <option value="HIGH">🟠 Cao (High)</option>
            <option value="MEDIUM">🟡 Vừa (Medium)</option>
            <option value="LOW">🟢 Thấp (Low)</option>
          </select>

          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
            <input type="text" placeholder="Tìm kiếm mã, email..." value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-surface-700/50 border border-surface-600/50 rounded-xl py-2 pl-9 pr-3 text-xs text-surface-100 placeholder-surface-500 focus:outline-none focus:border-brand-500/50 transition"
            />
          </div>
        </div>
      </div>

      {/* ══ Danh sách ══ */}
      <div className="space-y-3">
        {filteredComplaints.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 bg-surface-800/50 rounded-2xl border border-surface-700/50">
            <MessageSquare className="w-12 h-12 text-surface-600 mb-4" />
            <p className="text-lg font-bold text-surface-300">Không có phiếu hỗ trợ / tin nhắn nào</p>
            <p className="text-surface-500 mt-1">
              {searchTerm || filterStatus !== 'all' ? 'Không tìm thấy kết quả phù hợp với bộ lọc.' : 'Hộp thư của bạn hiện đang trống.'}
            </p>
          </div>
        )}

        {filteredComplaints.map(c => (
          <div key={c.id}
            className={`group flex gap-4 p-4 rounded-xl border transition relative overflow-hidden ${
              c.read
                ? 'bg-surface-800/50 border-surface-700/50 hover:border-surface-600'
                : 'bg-surface-800 border-brand-500/30 hover:border-brand-500/60 shadow-lg shadow-brand-500/5'
            }`}
          >
            {!c.read && <div className="absolute left-0 top-0 bottom-0 w-1 bg-brand-500" />}

            {/* Icon */}
            <div className="mt-0.5 flex items-center justify-center shrink-0 text-brand-400">
              <Mail className="w-7 h-7" />
            </div>

            <div className="flex-1 min-w-0 pr-10">
              {/* Header */}
              <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 mb-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-md font-mono text-[11px] font-bold">
                      #{c.ticketCode || (`DW-2026-${String(c.id).slice(-4)}`)}
                    </span>
                    <h3 className={`text-base font-bold flex items-center gap-2 ${c.read ? 'text-surface-300' : 'text-surface-100'}`}>
                      {c.name}
                      {!c.read && <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />}
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-surface-500">
                    <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{c.email}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />
                      {new Date(c.date || c.createdAt || Date.now()).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' })}
                    </span>
                    {c.priority && (
                      <span className={`font-bold uppercase text-[10px] px-1.5 py-0.5 rounded ${
                        c.priority === 'URGENT' ? 'bg-rose-500/20 text-rose-400' :
                        c.priority === 'HIGH' ? 'bg-amber-500/20 text-amber-400' : 'bg-surface-700 text-surface-300'
                      }`}>
                        Priority: {c.priority}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-surface-400 whitespace-nowrap bg-surface-800 px-2.5 py-1 rounded-lg border border-surface-700">
                    {c.topic || c.subject || 'Phiếu hỗ trợ'}
                  </span>
                  
                  <select
                    value={c.status || (c.read ? 'RESOLVED' : 'NEW')}
                    onChange={(e) => handleUpdateStatus(c.id, e.target.value)}
                    className="bg-surface-900 border border-surface-700 text-xs text-surface-200 font-bold px-2.5 py-1 rounded-lg focus:outline-none focus:border-brand-500 cursor-pointer shadow-sm"
                  >
                    <option value="NEW">🔴 Chờ xử lý (NEW)</option>
                    <option value="IN_PROGRESS">🔵 Đang xử lý (IN_PROGRESS)</option>
                    <option value="RESOLVED">🟢 Đã giải quyết (RESOLVED)</option>
                    <option value="CLOSED">⚪ Đã đóng (CLOSED)</option>
                  </select>
                </div>
              </div>

              <p className={`text-sm leading-relaxed ${c.read ? 'text-surface-500' : 'text-surface-300'}`}>{c.message}</p>

              {/* Replies */}
              {c.replies && c.replies.length > 0 && (
                <div className="mt-3 space-y-2 pl-4 border-l-2 border-brand-500/30">
                  {c.replies.map((reply) => (
                    <div key={reply.date || reply.message.slice(0, 20)} className="p-3 bg-surface-700/30 rounded-xl border border-brand-500/10">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-brand-400">Phản hồi của bạn</span>
                        <span className="text-[10px] text-surface-500">
                          {new Date(reply.date).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' })}
                        </span>
                      </div>
                      <p className="text-sm text-surface-300 leading-relaxed">{reply.message}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Reply form */}
              {replyingTo === c.id && (
                <div className="mt-3 p-4 bg-surface-800 rounded-xl border border-brand-500/30">
                  <div className="flex justify-between items-center mb-2">
                    <div className="text-xs font-semibold text-brand-400">Soạn phản hồi gửi tới {c.email}</div>
                    <button type="button" aria-label="Đóng form phản hồi" onClick={() => setReplyingTo(null)} className="text-surface-400 hover:text-surface-200">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea rows={4} placeholder="Nhập nội dung phản hồi..." aria-label="Nội dung phản hồi" value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    className="w-full bg-surface-900 border border-surface-700 rounded-lg p-3 text-sm text-surface-100 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 resize-none mb-3"
                  />
                  <div className="flex justify-end gap-2">
                    <Button variant="surface" size="sm" onClick={() => setReplyingTo(null)}>Hủy</Button>
                    <Button variant="primary" size="sm" icon={Send} onClick={() => handleSendReply(c)}>Gửi phản hồi</Button>
                  </div>
                </div>
              )}
            </div>

            {/* Hover action buttons */}
            <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 flex flex-col gap-2 transition-opacity">
              {replyingTo !== c.id && (
                <button type="button" onClick={() => handleReplyClick(c)}
                  className="p-2 rounded-xl bg-surface-700 text-surface-400 hover:bg-brand-500/10 hover:text-brand-400 transition-colors shadow-lg"
                  title="Phản hồi"
                >
                  <Reply className="w-4 h-4" />
                </button>
              )}
              {!c.read && (
                <button type="button" onClick={() => handleMarkRead(c.id)}
                  className="p-2 rounded-xl bg-surface-700 text-surface-400 hover:bg-emerald-500/10 hover:text-emerald-400 transition-colors shadow-lg"
                  title="Đánh dấu đã đọc"
                >
                  <CheckCircle className="w-4 h-4" />
                </button>
              )}
              <button type="button" onClick={() => openDeleteModal(c.id)}
                className="p-2 rounded-xl bg-surface-700 text-surface-400 hover:bg-danger-500/10 hover:text-danger-400 transition-colors shadow-lg"
                title="Xóa tin nhắn"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ══ Delete Modal ══ */}
      <Modal isOpen={deleteModalOpen} onClose={() => setDeleteModalOpen(false)}
        title="Xác nhận xóa" size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteModalOpen(false)}>Hủy</Button>
            <button type="button" onClick={confirmDelete}
              className="px-4 py-2 text-sm font-semibold bg-danger-500 hover:bg-danger-600 text-white rounded-lg transition-colors"
            >
              {deleteTarget === null ? 'Xóa tất cả' : 'Xóa tin nhắn'}
            </button>
          </>
        }
      >
        <div className="text-center py-4">
          <div className="w-14 h-14 mx-auto mb-4 bg-danger-500/10 rounded-2xl flex items-center justify-center">
            <AlertTriangle className="w-7 h-7 text-danger-400" />
          </div>
          <p className="text-surface-200 font-medium mb-2">
            {deleteTarget === null ? 'Xóa tất cả tin nhắn?' : 'Xóa tin nhắn này?'}
          </p>
          <p className="text-xs text-surface-500 mt-3">Hành động này không thể hoàn tác.</p>
        </div>
      </Modal>
    </div>
  );
}
