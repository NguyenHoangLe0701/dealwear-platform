import React from 'react';

export default function AiProcessingPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Xử lý dữ liệu AI (Gemini Engine)</h1>
      <div className="bg-white dark:bg-surface-900 rounded-2xl shadow-sm p-6 border border-gray-100 dark:border-surface-800">
        <p className="text-gray-600 dark:text-surface-300">Theo dõi trạng thái xử lý ảnh và sinh caption, SEO tags của AI.</p>
        <div className="mt-4 p-4 bg-gray-50 dark:bg-surface-800 border border-gray-100 dark:border-surface-700 rounded-xl">
          <h3 className="font-semibold text-gray-900 dark:text-white">Nhật ký AI gần đây (Recent Logs)</h3>
          <ul className="mt-3 text-sm text-gray-600 dark:text-surface-300 space-y-3">
            <li className="flex items-center gap-2"><span>✅</span> <span>Sinh thành công: "Set Váy Dạ Tweed Thu Đông" (Shop: @vintage_boutique)</span></li>
            <li className="flex items-center gap-2"><span>✅</span> <span>Sinh thành công: "Áo Cardigan Len Hàn Quốc" (Shop: @korean_style)</span></li>
            <li className="flex items-center gap-2"><span>⏳</span> <span>Đang xử lý: Image analyzing... (Job ID: #1004)</span></li>
          </ul>
        </div>
      </div>
    </div>
  );
}
