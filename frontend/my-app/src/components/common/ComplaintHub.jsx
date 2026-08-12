import { useState, useEffect } from 'react';
import { 
  MessageSquare, ChevronRight, Sparkles, Trash2, Mail
} from 'lucide-react';
// eslint-disable-next-line no-unused-vars
import { m, AnimatePresence } from 'framer-motion';
import Dropdown from '../ui/Dropdown';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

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

const renderComplaintTrigger = (isOpen, unreadCount) => (
  <div 
    className={`relative p-2.5 transition duration-200 group cursor-pointer rounded-xl ${isOpen ? 'text-brand-400 bg-surface-800' : 'text-surface-400 hover:text-surface-100 hover:bg-surface-800/50'}`}
    title="Tin nhắn / Khiếu nại"
  >
    <MessageSquare className={`w-5 h-5 transition-transform ${isOpen ? 'scale-110' : 'group-hover:scale-110'}`} />
    {unreadCount > 0 && (
      <m.span 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-bold text-white bg-danger-500 rounded-full ring-2 ring-surface-800"
      >
        {unreadCount > 99 ? '99+' : unreadCount}
      </m.span>
    )}
  </div>
);

export default function ComplaintHub() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      try {
        const res = await api.get('/notifications/admin/support/tickets');
        const raw = res.data?.tickets || [];
        if (!isMounted) return;
        const mapped = raw.map(t => ({
          id: t.id,
          name: t.user_id ? `User: ${t.user_id.substring(0, 8)}` : 'Khách hàng',
          topic: `[${t.category || 'HỖ TRỢ'}] ${t.subject || 'Vé hỗ trợ'}`,
          message: t.subject || '',
          status: t.status || 'OPEN',
          date: t.created_at || new Date().toISOString(),
          read: t.status !== 'OPEN'
        }));
        setComplaints(mapped);
      } catch (err) {
        console.warn('Lỗi khi tải thông báo khiếu nại:', err);
      }
    };

    load();
    const interval = setInterval(load, 30000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const unreadCount = complaints.filter(c => !c.read).length;

  const handleComplaintClick = (c) => {
    if (c?.id) {
      setComplaints(prev => prev.map(item => item.id === c.id ? { ...item, read: true } : item));
    }
    navigate('/admin/complaints');
  };

  const deleteComplaint = async (id) => {
    try {
      await api.delete(`/notifications/admin/support/tickets/${id}`);
      setComplaints(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      console.error('Lỗi khi xóa khiếu nại:', err);
    }
  };

  return (
    <Dropdown
      trigger={(isOpen) => renderComplaintTrigger(isOpen, unreadCount)}
      align="right"
      width="w-[calc(100vw-32px)] sm:w-[420px] !fixed sm:!absolute !left-4 sm:!left-auto sm:!right-0 !top-[72px] sm:!top-full"
    >
      {() => (
        <div className="flex flex-col max-h-[75vh] sm:max-h-[500px]">
          <div className="flex items-center justify-between px-4 py-3 border-b border-surface-700/50">
             <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-surface-100">Khiếu nại & Tin nhắn</span>
                {unreadCount > 0 && <span className="px-1.5 py-0.5 bg-danger-500/20 text-danger-400 text-[10px] font-black rounded-md">{unreadCount} MỚI</span>}
             </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar py-2">
            <AnimatePresence initial={false}>
              {complaints.length === 0 ? (
                <div className="py-12 text-center">
                   <Sparkles className="w-8 h-8 text-surface-600 mx-auto mb-2" />
                   <p className="text-surface-500 text-sm">Hộp thư trống</p>
                </div>
              ) : (
                [...complaints]
                  .sort((a, b) => {
                    if (a.read === b.read) return 0;
                    return a.read ? 1 : -1;
                  })
                  .slice(0, 3)
                  .map((c) => (
                  <m.div
                    key={c.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={() => handleComplaintClick(c)}
                    className={`group relative flex gap-4 px-4 py-3 hover:bg-surface-700/30 transition cursor-pointer ${c.read ? '' : 'bg-brand-500/5'}`}
                  >
                    <div className="mt-1 w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-brand-500/10 text-brand-400">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <p className={`text-sm font-bold truncate ${c.read ? 'text-surface-400' : 'text-surface-100'}`}>
                            {c.name}
                          </p>
                          <span className="text-[10px] text-surface-500 whitespace-nowrap">{formatTime(c.date)}</span>
                       </div>
                       <div className="mb-1">
                         <span className="px-1.5 py-0.5 bg-surface-700/50 text-brand-400 text-[10px] font-bold rounded-md whitespace-nowrap border border-surface-600/50">
                           {c.topic}
                         </span>
                       </div>
                       <p className={`text-xs leading-relaxed line-clamp-2 ${c.read ? 'text-surface-500' : 'text-surface-300'}`}>
                          {c.message}
                       </p>
                    </div>

                    <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity">
                       <button 
                        type="button"
                        aria-label="Xóa khiếu nại"
                        onClick={(e) => { e.stopPropagation(); deleteComplaint(c.id); }}
                        className="p-1.5 rounded-lg bg-surface-800 text-surface-500 hover:text-danger-400 transition-colors"
                       >
                         <Trash2 className="w-3.5 h-3.5" />
                       </button>
                    </div>
                  </m.div>
                ))
              )}
            </AnimatePresence>
          </div>

          <div className="px-4 py-3 border-t border-surface-700/50 bg-surface-800/30">
             <button type="button" 
                onClick={() => navigate('/admin/complaints')}
                className="w-full flex items-center justify-center gap-2 text-xs font-bold text-surface-400 hover:text-surface-100 transition-colors"
             >
                Xem tất cả khiếu nại
                <ChevronRight className="w-4 h-4" />
             </button>
          </div>
        </div>
      )}
    </Dropdown>
  );
}
