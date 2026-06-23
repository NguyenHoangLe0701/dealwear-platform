import React from 'react';

export default function WorkflowStatusPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Trạng thái Workflow n8n</h1>
      <div className="bg-white dark:bg-surface-900 rounded-2xl shadow-sm p-6 border border-gray-100 dark:border-surface-800">
        <p className="text-gray-600 dark:text-surface-300">Theo dõi các luồng tự động hóa kết nối n8n.</p>
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between p-4 border border-gray-100 dark:border-surface-800 rounded-xl hover:bg-gray-50 dark:hover:bg-surface-800 transition-colors">
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white">Workflow 1: Admin Thêm Shop</h4>
              <p className="text-xs text-gray-500 dark:text-surface-400 mt-1">Trigger: Webhook - Last run: 2 mins ago</p>
            </div>
            <span className="px-3 py-1 bg-green-100 dark:bg-green-500/10 text-green-700 dark:text-green-400 text-xs font-bold rounded-full border border-green-200 dark:border-green-500/20">Success</span>
          </div>
          <div className="flex items-center justify-between p-4 border border-gray-100 dark:border-surface-800 rounded-xl hover:bg-gray-50 dark:hover:bg-surface-800 transition-colors">
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white">Workflow 2: Cron Trigger (Kiểm tra bài mới)</h4>
              <p className="text-xs text-gray-500 dark:text-surface-400 mt-1">Trigger: Cron 00:00 - Last run: 14 hours ago</p>
            </div>
            <span className="px-3 py-1 bg-green-100 dark:bg-green-500/10 text-green-700 dark:text-green-400 text-xs font-bold rounded-full border border-green-200 dark:border-green-500/20">Success</span>
          </div>
          <div className="flex items-center justify-between p-4 border border-gray-100 dark:border-surface-800 rounded-xl hover:bg-gray-50 dark:hover:bg-surface-800 transition-colors">
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white">Workflow 3: Crawler Error Handler</h4>
              <p className="text-xs text-gray-500 dark:text-surface-400 mt-1">Trigger: On Error - Last run: 2 days ago</p>
            </div>
            <span className="px-3 py-1 bg-gray-100 dark:bg-surface-800 text-gray-600 dark:text-surface-300 text-xs font-bold rounded-full border border-gray-200 dark:border-surface-700">Idle</span>
          </div>
        </div>
      </div>
    </div>
  );
}
