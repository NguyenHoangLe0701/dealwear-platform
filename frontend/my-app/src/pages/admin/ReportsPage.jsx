/**
 * ReportsPage — analytics & reporting dashboard.
 */
import { useState } from 'react';
import { BarChart3, Download, Calendar } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line,
} from 'recharts';
import { Card, Button } from '../../components/ui';
import { revenueChartData, topProducts } from '../../constants/dashboardData';
import { formatCurrency, abbreviateNumber, formatNumber } from '../../utils/formatters';

const periods = ['7 ngày', '30 ngày', '3 tháng', '6 tháng', '1 năm'];

export default function ReportsPage() {
  const [period, setPeriod] = useState('1 năm');

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-100">Báo cáo & Thống kê</h1>
          <p className="text-sm text-surface-400 mt-1">Phân tích hiệu suất chi tiết</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" icon={Download} size="sm">Xuất báo cáo</Button>
        </div>
      </div>

      {/* Period filter */}
      <Card padding="p-4">
        <div className="flex items-center gap-3 overflow-x-auto pb-1">
          <Calendar className="w-4 h-4 text-surface-500 flex-shrink-0" />
          {periods.map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-2 text-xs font-medium rounded-lg whitespace-nowrap transition-all ${
                period === p
                  ? 'bg-brand-600 text-white'
                  : 'bg-surface-700/50 text-surface-400 hover:text-surface-200 hover:bg-surface-700'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </Card>

      {/* Charts grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Revenue bar chart */}
        <Card padding="p-4 lg:p-5">
          <h2 className="text-lg font-semibold text-surface-100 mb-4">Doanh thu theo tháng</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueChartData} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={abbreviateNumber} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#e2e8f0', fontSize: '13px' }}
                formatter={(v) => [formatCurrency(v)]}
              />
              <Bar dataKey="revenue" name="Doanh thu" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Commission line chart */}
        <Card padding="p-4 lg:p-5">
          <h2 className="text-lg font-semibold text-surface-100 mb-4">Hoa hồng theo tháng</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={revenueChartData} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={abbreviateNumber} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#e2e8f0', fontSize: '13px' }}
                formatter={(v) => [formatCurrency(v)]}
              />
              <Line type="monotone" dataKey="commission" name="Hoa hồng" stroke="#22c55e" strokeWidth={2.5} dot={{ r: 4, fill: '#22c55e' }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Top performers table */}
      <Card padding="p-4 lg:p-5">
        <div className="flex items-center gap-3 mb-4">
          <BarChart3 className="w-5 h-5 text-brand-400" />
          <h2 className="text-lg font-semibold text-surface-100">Top sản phẩm hiệu quả</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-surface-700/50">
                <th className="px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider">#</th>
                <th className="px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider">Sản phẩm</th>
                <th className="px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider hidden sm:table-cell">Đơn hàng</th>
                <th className="px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider">Doanh thu</th>
                <th className="px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider">Hoa hồng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-700/30">
              {topProducts.map((p, i) => (
                <tr key={p.id} className="hover:bg-surface-700/30 transition-colors">
                  <td className="px-4 py-3">
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                      i === 0 ? 'bg-amber-500/15 text-amber-400' :
                      i === 1 ? 'bg-surface-500/15 text-surface-300' :
                      i === 2 ? 'bg-amber-700/15 text-amber-600' :
                      'bg-surface-700 text-surface-400'
                    }`}>{i + 1}</span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-surface-200">{p.name}</p>
                    <p className="text-xs text-surface-500 mt-0.5">{p.category}</p>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell text-surface-300">{formatNumber(p.orders)}</td>
                  <td className="px-4 py-3 text-surface-200">{formatCurrency(p.revenue)}</td>
                  <td className="px-4 py-3 text-success-400 font-medium">{formatCurrency(p.commission)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
