import { useState, useEffect, useRef } from 'react';
import { 
  Bell, ShoppingBag, Link as LinkIcon, 
  ChevronRight, Sparkles, Trash2, ShieldCheck, Megaphone
} from 'lucide-react';
// eslint-disable-next-line no-unused-vars
import { m, AnimatePresence } from 'framer-motion';
import Dropdown from '../ui/Dropdown';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';

// Strip /api/v1 or /api suffix to get bare host, then append WebSocket path
const WS_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1')
  .replace(/\/api(\/v\d+)?$/, '') + '/ws-notifications';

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

const getNotificationIcon = (type) => {
  switch (type) {
    case 'EMAIL':  return <LinkIcon className="w-6 h-6" />;
    case 'SMS':    return <Megaphone className="w-6 h-6" />;
    case 'PUSH':   return <ShoppingBag className="w-6 h-6" />;
    case 'SYSTEM': return <ShieldCheck className="w-6 h-6" />;
    default:       return <Bell className="w-6 h-6" />;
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

const renderNotificationTrigger = (isOpen, unreadCount) => (
  <div 
    className={`relative p-2.5 transition duration-200 group cursor-pointer rounded-xl ${isOpen ? 'text-brand-400 bg-surface-800' : 'text-surface-400 hover:text-surface-100 hover:bg-surface-800/50'}`}
    title="Thông báo"
  >
    <Bell className={`w-5 h-5 transition-transform ${isOpen ? 'scale-110' : 'group-hover:scale-110'}`} />
    {unreadCount > 0 && (
      <m.span 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-bold text-white bg-danger-500 rounded-full ring-2 ring-surface-800"
      >
        {unreadCount}
      </m.span>
    )}
  </div>
);

export default function NotificationHub() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [user] = useState(() => {
    const userDataStr = localStorage.getItem('dealwear_user');
    if (userDataStr) {
      try {
        return JSON.parse(userDataStr);
      } catch (error) {
        console.error('Error parsing user data from localStorage:', error);
        return null;
      }
    }
    // Fallback for testing if not logged in
    return { id: 'guest' };
  });
  const unreadCount = notifications.filter(n => !n.read && !n.isRead).length;
  const stompClient = useRef(null);

  // Lấy lịch sử thông báo
  useEffect(() => {
    if (!user) return;
    
    const fetchNotifications = async () => {
      try {
        const response = await api.get(`/notifications/${user.id}`);
        const notificationList = response.data?.data?.content || [];
        setNotifications(notificationList.map(n => ({
          ...n,
          time: formatTime(n.createdAt),
          read: n.read === undefined ? n.isRead : n.read
        })));
      } catch (error) {
        // Lỗi mạng hoặc chưa có thông báo — không log để tránh spam console
        if (error.response?.status !== 404) {
          console.error('Lỗi khi tải thông báo:', error);
        }
      }
    };
    fetchNotifications();

    // Listen for cross-component sync events
    const handleSync = () => fetchNotifications();
    globalThis.addEventListener('dealwear_notification_read', handleSync);

    return () => {
      globalThis.removeEventListener('dealwear_notification_read', handleSync);
    };
  }, [user]);

  // Real-time WebSocket connection
  useEffect(() => {
    if (!user) return;

    const socket = new SockJS(WS_URL, null, { withCredentials: true });
    const client = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
    });

    const onMessageReceived = (message) => {
      const payload = JSON.parse(message.body);
      const newNotify = {
        id: payload.id || Date.now(),
        title: payload.title,
        message: payload.message,
        type: payload.type || 'SYSTEM',
        time: 'Vừa xong',
        read: false,
        isNew: true
      };
      setNotifications(prev => [newNotify, ...prev]);
    };

    client.onConnect = () => {
      // Đăng ký kênh Public (tin tức hệ thống)
      client.subscribe('/topic/announcements', onMessageReceived);
      
      // Đăng ký kênh Private (thông báo cá nhân)
      client.subscribe(`/user/${user.id}/queue/notifications`, onMessageReceived);
    };

    client.activate();
    stompClient.current = client;

    return () => {
      if (stompClient.current) stompClient.current.deactivate();
    };
  }, [user]);

  const handleMarkAsRead = async (id) => {
    // Optimistic update: Tắt thông báo ngay lập tức trên UI để người dùng thấy phản hồi nhanh
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    try {
      await api.post(`/notifications/read/${id}`);
    } catch (error) {
      console.error('Error marking as read:', error);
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

  const deleteNotify = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <Dropdown
      trigger={(isOpen) => renderNotificationTrigger(isOpen, unreadCount)}
      align="right"
      width="w-[calc(100vw-32px)] sm:w-[420px] !fixed sm:!absolute !left-4 sm:!left-auto sm:!right-0 !top-[72px] sm:!top-full"
    >
      {() => (
        <div className="flex flex-col max-h-[75vh] sm:max-h-[500px]">
          <div className="flex items-center justify-between px-4 py-3 border-b border-surface-700/50">
             <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-surface-100">Thông báo</span>
                {unreadCount > 0 && <span className="px-2 py-0.5 bg-brand-500 text-white text-[10px] font-black rounded-md">{unreadCount} MỚI</span>}
             </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar py-2">
            <AnimatePresence initial={false}>
              {notifications.length === 0 ? (
                <div className="py-12 text-center">
                   <Sparkles className="w-8 h-8 text-surface-600 mx-auto mb-2" />
                   <p className="text-surface-500 text-sm">Hộp thư trống</p>
                </div>
              ) : (
                [...notifications]
                  .sort((a, b) => {
                    if (a.read === b.read) return 0;
                    return a.read ? 1 : -1;
                  })
                  .slice(0, 3)
                  .map((n) => (
                  <m.div
                    key={n.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={() => handleNotificationClick(n)}
                    className={`group relative flex gap-4 px-4 py-3 hover:bg-surface-700/30 transition cursor-pointer ${n.read ? '' : 'bg-brand-500/5'}`}
                  >
                    <div className={`mt-0.5 flex items-center justify-center shrink-0 ${getNotificationColor(n.type)}`}>
                      {getNotificationIcon(n.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <p className={`text-sm font-bold truncate ${n.read ? 'text-surface-400' : 'text-surface-100'}`}>
                            {n.title}
                          </p>
                          <span className="text-[10px] text-surface-500 whitespace-nowrap">{n.time}</span>
                       </div>
                       <p className={`text-xs leading-relaxed line-clamp-2 ${n.read ? 'text-surface-500' : 'text-surface-300'}`}>
                          {n.message}
                       </p>
                       {n.actionUrl && (
                         <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold text-brand-400 bg-brand-500/10 group-hover:bg-brand-500/20 px-2.5 py-1 rounded-md transition-colors w-fit">
                           <LinkIcon className="w-3 h-3" />
                           Xem chi tiết
                         </div>
                       )}
                    </div>

                    <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity">
                       <button type="button" 
                        aria-label="Xóa thông báo"
                        onClick={(e) => { e.stopPropagation(); deleteNotify(n.id); }}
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
                onClick={() => navigate('/admin/notifications')}
                className="w-full flex items-center justify-center gap-2 text-xs font-bold text-surface-400 hover:text-surface-100 transition-colors"
             >
                Xem tất cả thông báo
                <ChevronRight className="w-4 h-4" />
             </button>
          </div>
        </div>
      )}
    </Dropdown>
  );
}
