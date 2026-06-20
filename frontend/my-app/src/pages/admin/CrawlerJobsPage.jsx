import React from 'react';

export default function CrawlerJobsPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Crawler Jobs</h1>
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <p className="text-gray-600">Quản lý các tiến trình thu thập dữ liệu từ Instagram.</p>
        <div className="mt-4 grid grid-cols-4 gap-4">
          <div className="bg-blue-50 p-4 rounded text-blue-700 font-semibold">Đang chạy: 0</div>
          <div className="bg-green-50 p-4 rounded text-green-700 font-semibold">Thành công: 12</div>
          <div className="bg-red-50 p-4 rounded text-red-700 font-semibold">Lỗi: 2</div>
          <div className="bg-yellow-50 p-4 rounded text-yellow-700 font-semibold">Queue: 0</div>
        </div>
      </div>
    </div>
  );
}
