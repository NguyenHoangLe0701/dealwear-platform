import React from 'react';

export default function WorkflowStatusPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">n8n Workflow Status</h1>
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <p className="text-gray-600">Theo dõi các luồng tự động hóa kết nối n8n.</p>
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between p-4 border rounded hover:bg-gray-50">
            <div>
              <h4 className="font-semibold text-gray-800">Workflow 1: Admin Thêm Shop</h4>
              <p className="text-xs text-gray-500">Trigger: Webhook - Last run: 2 mins ago</p>
            </div>
            <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">Success</span>
          </div>
          <div className="flex items-center justify-between p-4 border rounded hover:bg-gray-50">
            <div>
              <h4 className="font-semibold text-gray-800">Workflow 2: Cron Trigger (Kiểm tra bài mới)</h4>
              <p className="text-xs text-gray-500">Trigger: Cron 00:00 - Last run: 14 hours ago</p>
            </div>
            <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">Success</span>
          </div>
          <div className="flex items-center justify-between p-4 border rounded hover:bg-gray-50">
            <div>
              <h4 className="font-semibold text-gray-800">Workflow 3: Crawler Error Handler</h4>
              <p className="text-xs text-gray-500">Trigger: On Error - Last run: 2 days ago</p>
            </div>
            <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded-full">Idle</span>
          </div>
        </div>
      </div>
    </div>
  );
}
