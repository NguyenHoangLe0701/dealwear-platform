import { useState, useEffect, useRef } from 'react';
import { 
  Bell, ShoppingBag, Link as LinkIcon, 
  ChevronRight, Sparkles, Trash2, ShieldCheck, Megaphone
} from 'lucide-react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import Dropdown from '../ui/Dropdown';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';

// Strip /api/v1 or /api suffix to get bare host, then append WebSocket path
const WS_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1')
  .replace(/\/api(\/v\d+)?$/, '') + '/ws-notifications';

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

    const socket = new SockJS(WS_URL);
    const client = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
    });

    const onMessageReceived = (message) => {
      const payload = JSON.parse(message.body);
      const newNotify = {
        id: Date.now(),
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
    try {
      await api.post(`/notifications/read/${id}`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const handleNotificationClick = (n) => {
    if (!n.read) handleMarkAsRead(n.id);
    if (n.actionUrl) {
      const url = new URL(n.actionUrl, globalThis.location.origin);
      navigate(url.pathname + url.search + url.hash);
    } else if (n.title?.includes('Chiến dịch') || n.title?.includes('SALE') || n.title?.includes('DEAL')) {
      navigate('/admin/campaigns');
    }
  };

  const deleteNotify = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const getNotificationIcon = (title) => {
    if (title.includes('Shopee') || title.includes('SALE')) return <ShoppingBag className="w-5 h-5" />;
    if (title.includes('Mật khẩu') || title.includes('bảo mật')) return <ShieldCheck className="w-5 h-5" />;
    if (title.includes('Chiến dịch')) return <LinkIcon className="w-5 h-5" />;
    return <Megaphone className="w-5 h-5" />;
  };

  const getNotificationColor = (title) => {
    if (title.includes('Shopee') || title.includes('SALE')) return 'bg-orange-500/10 text-orange-500';
    if (title.includes('Mật khẩu') || title.includes('bảo mật')) return 'bg-red-500/10 text-red-500';
    if (title.includes('Chiến dịch')) return 'bg-green-500/10 text-green-500';
    return 'bg-blue-500/10 text-blue-500';
  };

  return (
    <Dropdown
      trigger={
        <div 
          className="relative p-2.5 rounded-xl text-surface-400 hover:text-brand-400 hover:bg-brand-500/10 transition-all duration-200 group cursor-pointer"
          title="Thông báo"
        >
          <Bell className="w-5 h-5 group-hover:scale-110 transition-transform" />
          {unreadCount > 0 && (
            <motion.span 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-bold text-white bg-danger-500 rounded-full ring-2 ring-surface-800"
            >
              {unreadCount}
            </motion.span>
          )}
        </div>
      }
      align="right"
      width="w-80 sm:w-96"
    >
      {() => (
        <div className="flex flex-col max-h-[500px]">
          <div className="flex items-center justify-between px-4 py-3 border-b border-surface-700/50">
             <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-surface-100">Thông báo</span>
                {unreadCount > 0 && <span className="px-1.5 py-0.5 bg-brand-500/20 text-brand-400 text-[10px] font-black rounded-md">{unreadCount} MỚI</span>}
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
                notifications.slice(0, 3).map((n) => (
                  <motion.div
                    key={n.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={() => handleNotificationClick(n)}
                    className={`group relative flex gap-4 px-4 py-3 hover:bg-surface-700/30 transition-all cursor-pointer ${n.read ? '' : 'bg-brand-500/5'}`}
                  >
                    <div className={`mt-1 w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${getNotificationColor(n.title)}`}>
                      {getNotificationIcon(n.title)}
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
                    </div>

                    <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity">
                       <button type="button" 
                        onClick={(e) => { e.stopPropagation(); deleteNotify(n.id); }}
                        className="p-1.5 rounded-lg bg-surface-800 text-surface-500 hover:text-danger-400 transition-colors"
                       >
                         <Trash2 className="w-3.5 h-3.5" />
                       </button>
                    </div>
                  </motion.div>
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
