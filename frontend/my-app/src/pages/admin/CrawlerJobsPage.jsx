import React from 'react';

export default function CrawlerJobsPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Crawler Jobs</h1>
      <div className="bg-white dark:bg-surface-900 rounded-lg shadow-sm p-6 border border-gray-200 dark:border-surface-800">
        <p className="text-gray-600 dark:text-surface-300">Quản lý các tiến trình thu thập dữ liệu từ Instagram.</p>
        <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded text-blue-700 dark:text-blue-400 font-semibold break-words">Đang chạy: 0</div>
          <div className="bg-green-50 dark:bg-green-900/30 p-4 rounded text-green-700 dark:text-green-400 font-semibold break-words">Thành công: 12</div>
          <div className="bg-red-50 dark:bg-red-900/30 p-4 rounded text-red-700 dark:text-red-400 font-semibold break-words">Lỗi: 2</div>
          <div className="bg-yellow-50 dark:bg-yellow-900/30 p-4 rounded text-yellow-700 dark:text-yellow-400 font-semibold break-words">Queue: 0</div>
        </div>
      </div>
    </div>
  );
}
