/**
 * NotificationHub — Real-time notification center for Shopee updates and system events.
 */
import { useState, useEffect, useRef } from 'react';
import { 
  Bell, ShoppingBag, Zap, Link as LinkIcon, 
  ChevronRight, Sparkles, Check, Trash2, Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Dropdown from '../ui/Dropdown';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const INITIAL_NOTIFICATIONS = [
  { id: 1, type: 'shopee', title: 'Sản phẩm mới từ Shopee', message: 'Bộ sưu tập Hoodie Vintage vừa cập nhật 20 sản phẩm mới.', time: '2 phút trước', read: false },
  { id: 2, type: 'system', title: 'Hệ thống', message: 'Tài khoản của bạn đã được xác minh bảo mật.', time: '1 giờ trước', read: true },
];

export default function NotificationHub() {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const unreadCount = notifications.filter(n => !n.read).length;
  const stompClient = useRef(null);

  // Real-time WebSocket connection
  useEffect(() => {
    const socket = new SockJS('http://localhost:8080/ws-notifications');
    const client = new Client({
      webSocketFactory: () => socket,
      debug: (str) => console.log(str),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    client.onConnect = () => {
      console.log('Connected to WebSocket');
      client.subscribe('/topic/public', (message) => {
        const payload = JSON.parse(message.body);
        const newNotify = {
          id: Date.now(),
          ...payload,
          read: false,
          isNew: true
        };
        setNotifications(prev => [newNotify, ...prev]);
      });
    };

    client.activate();
    stompClient.current = client;

    return () => {
      if (stompClient.current) {
        stompClient.current.deactivate();
      }
    };
  }, []);

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const deleteNotify = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <Dropdown
      trigger={
        <button className="relative p-2.5 rounded-xl text-surface-400 hover:text-surface-100 hover:bg-surface-700/50 transition-colors">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <motion.span 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-bold text-white bg-danger-500 rounded-full ring-2 ring-surface-800"
            >
              {unreadCount}
            </motion.span>
          )}
        </button>
      }
      align="right"
      width="w-80 sm:w-96"
    >
      {() => (
        <div className="flex flex-col max-h-[500px]">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-surface-700/50">
             <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-surface-100">Thông báo</span>
                {unreadCount > 0 && <span className="px-1.5 py-0.5 bg-brand-500/20 text-brand-400 text-[10px] font-black rounded-md">{unreadCount} MỚI</span>}
             </div>
             <button onClick={markAllRead} className="text-[11px] text-brand-400 hover:text-brand-300 font-bold transition-colors">
                Đánh dấu đã đọc
             </button>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto custom-scrollbar py-2">
            <AnimatePresence initial={false}>
              {notifications.length === 0 ? (
                <div className="py-12 text-center">
                   <Sparkles className="w-8 h-8 text-surface-600 mx-auto mb-2" />
                   <p className="text-surface-500 text-sm">Hộp thư trống</p>
                </div>
              ) : (
                notifications.map((n) => (
                  <motion.div
                    key={n.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`group relative flex gap-4 px-4 py-3 hover:bg-surface-700/30 transition-all cursor-pointer ${!n.read ? 'bg-brand-500/5' : ''}`}
                  >
                    <div className={`mt-1 w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      n.type === 'shopee' ? 'bg-orange-500/10 text-orange-500' :
                      n.type === 'system' ? 'bg-blue-500/10 text-blue-500' :
                      'bg-brand-500/10 text-brand-400'
                    }`}>
                      {n.type === 'shopee' ? <ShoppingBag className="w-5 h-5" /> : 
                       n.type === 'system' ? <Zap className="w-5 h-5" /> : 
                       <LinkIcon className="w-5 h-5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                       <div className="flex items-center justify-between gap-2 mb-1">
                          <p className={`text-sm font-bold truncate ${!n.read ? 'text-surface-100' : 'text-surface-300'}`}>
                            {n.title}
                          </p>
                          <span className="text-[10px] text-surface-500 whitespace-nowrap">{n.time}</span>
                       </div>
                       <p className={`text-xs leading-relaxed line-clamp-2 ${!n.read ? 'text-surface-300' : 'text-surface-500'}`}>
                          {n.message}
                       </p>
                    </div>

                    {/* Actions on hover */}
                    <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity">
                       <button 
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

          {/* Footer */}
          <div className="px-4 py-3 border-t border-surface-700/50 bg-surface-800/30">
             <button className="w-full flex items-center justify-center gap-2 text-xs font-bold text-surface-400 hover:text-surface-100 transition-colors">
                Xem tất cả thông báo
                <ChevronRight className="w-4 h-4" />
             </button>
          </div>
        </div>
      )}
    </Dropdown>
  );
}
