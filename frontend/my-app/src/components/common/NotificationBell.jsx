/**
 * Notification Bell with unread count badge.
 * Slightly larger touch target for the redesigned header.
 */
import { Bell } from 'lucide-react';

export default function NotificationBell({ count = 0, onClick }) {
  return (
    <button type="button"
      onClick={onClick}
      className="relative p-2.5 rounded-xl text-surface-400 hover:text-surface-100 hover:bg-surface-700/50 transition-colors"
      aria-label="Thông báo"
    >
      <Bell className="w-5 h-5" />
      {count > 0 && (
        <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-bold text-white bg-danger-500 rounded-full ring-2 ring-surface-800">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </button>
  );
}
