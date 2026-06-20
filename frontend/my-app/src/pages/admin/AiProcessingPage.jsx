import React from 'react';

export default function AiProcessingPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">AI Processing (Gemini Engine)</h1>
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <p className="text-gray-600">Theo dõi trạng thái xử lý ảnh và sinh caption, SEO tags của AI.</p>
        <div className="mt-4 p-4 bg-gray-50 border rounded">
          <h3 className="font-semibold text-gray-700">Recent AI Logs</h3>
          <ul className="mt-2 text-sm text-gray-600 space-y-2">
            <li>✅ Sinh thành công: "Set Váy Dạ Tweed Thu Đông" (Shop: @vintage_boutique)</li>
            <li>✅ Sinh thành công: "Áo Cardigan Len Hàn Quốc" (Shop: @korean_style)</li>
            <li>⏳ Đang xử lý: Image analyzing... (Job ID: #1004)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
