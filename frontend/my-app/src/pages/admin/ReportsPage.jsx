/**
 * ReportsPage — Professional analytics & reporting dashboard.
 */
import { useState } from 'react';
import { 
  BarChart3, Download, Calendar, TrendingUp, 
  ArrowUpRight, ArrowDownRight, FileText, 
  Table as TableIcon, FileBarChart, Filter
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area,
} from 'recharts';
import { Card, Button, Dropdown, Badge } from '../../components/ui';
import { revenueChartData, topProducts, statsCards } from '../../constants/dashboardData';
import { formatCurrency, abbreviateNumber, formatNumber } from '../../utils/formatters';

const periods = ['7 ngày', '30 ngày', '3 tháng', '6 tháng', '1 năm'];
const categories = ['Tất cả', 'Thời trang', 'Điện tử', 'Mỹ phẩm', 'Gia dụng'];

export default function ReportsPage() {
  const [period, setPeriod] = useState('1 năm');
  const [category, setCategory] = useState('Tất cả');

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Header with Export Options */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-100 flex items-center gap-2">
            <FileBarChart className="w-7 h-7 text-brand-500" />
            Phân Tích & Báo Cáo
          </h1>
          <p className="text-sm text-surface-400 mt-1">Dữ liệu chi tiết về hiệu suất kinh doanh Affiliate</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Dropdown
            trigger={
              <Button variant="primary" icon={Download} size="md">
                Xuất Báo Cáo
              </Button>
            }
          >
            {(close) => (
              <>
                <div className="px-4 py-2 text-xs font-bold text-surface-500 uppercase tracking-wider">Chọn định dạng</div>
                <Dropdown.Item icon={FileText} onClick={close}>Xuất file PDF (.pdf)</Dropdown.Item>
                <Dropdown.Item icon={TableIcon} onClick={close}>Xuất file Excel (.xlsx)</Dropdown.Item>
                <Dropdown.Item icon={Download} onClick={close}>Xuất file CSV (.csv)</Dropdown.Item>
                <Dropdown.Separator />
                <Dropdown.Item icon={Calendar} onClick={close}>Lịch sử xuất báo cáo</Dropdown.Item>
              </>
            )}
          </Dropdown>
        </div>
      </div>

      {/* KPI Stats Cards with mini Sparklines */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map((card) => (
          <Card key={card.id} padding="p-5" className="relative overflow-hidden group">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-1">{card.label}</p>
                <h3 className="text-2xl font-bold text-surface-500 group-hover:text-surface-100 transition-colors">
                  {card.format === 'currency' ? formatCurrency(card.value) : 
                   card.format === 'percent' ? `${card.value}%` : formatNumber(card.value)}
                </h3>
              </div>
              <Badge variant={card.changeType === 'increase' ? 'success' : 'danger'} size="sm">
                {card.changeType === 'increase' ? '+' : '-'}{card.change}%
              </Badge>
            </div>
            
            {/* Simple sparkline simulation using AreaChart */}
            <div className="h-10 -mx-5 -mb-5 opacity-40 group-hover:opacity-100 transition-opacity">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueChartData.slice(-6)}>
                  <defs>
                    <linearGradient id={`gradient-${card.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={card.id === 'commission' ? '#22c55e' : '#8b5cf6'} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={card.id === 'commission' ? '#22c55e' : '#8b5cf6'} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Area 
                    type="monotone" 
                    dataKey={card.id === 'commission' ? 'commission' : 'revenue'} 
                    stroke={card.id === 'commission' ? '#22c55e' : '#8b5cf6'} 
                    strokeWidth={2} 
                    fillOpacity={1} 
                    fill={`url(#gradient-${card.id})`} 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        ))}
      </div>

      {/* Filters Bar */}
      <Card padding="p-3" className="flex flex-col sm:flex-row items-center gap-4">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-surface-700/30 rounded-lg">
          <Calendar className="w-4 h-4 text-surface-400" />
          <div className="flex items-center gap-1">
            {periods.map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                  period === p
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-surface-400 hover:text-surface-200'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
        
        <div className="h-6 w-px bg-surface-700 hidden sm:block" />
        
        <div className="flex items-center gap-2 px-3 py-1.5 bg-surface-700/30 rounded-lg w-full sm:w-auto">
          <Filter className="w-4 h-4 text-surface-400" />
          <select 
            value={category} 
            onChange={(e) => setCategory(e.target.value)}
            className="bg-transparent text-xs font-medium text-surface-200 outline-none cursor-pointer pr-2"
          >
            {categories.map(c => <option key={c} value={c} className="bg-surface-800">{c}</option>)}
          </select>
        </div>
        
        <div className="ml-auto text-xs text-surface-500 italic hidden lg:block">
          Dữ liệu cập nhật lúc: {new Date().toLocaleTimeString()}
        </div>
      </Card>

      {/* Main Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Large Revenue Area Chart */}
        <Card padding="p-6" className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-surface-100">Doanh Thu & Tăng Trưởng</h2>
              <p className="text-xs text-surface-500">Biến động doanh thu gộp theo thời gian</p>
            </div>
            <div className="flex items-center gap-2 text-success-400 text-sm font-bold">
              <TrendingUp className="w-4 h-4" />
              +12.5%
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} opacity={0.3} />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} dy={10} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={abbreviateNumber} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px', color: '#f8fafc', fontSize: '13px' }}
                  itemStyle={{ color: '#a78bfa' }}
                  formatter={(v) => [formatCurrency(v), 'Doanh thu']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Vertical Bar Chart for Commissions */}
        <Card padding="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-surface-100">Hoa Hồng Thực Nhận</h2>
              <p className="text-xs text-surface-500">Thanh toán dự kiến mỗi tháng</p>
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueChartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} opacity={0.3} />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} dy={10} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={abbreviateNumber} />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px', color: '#f8fafc', fontSize: '13px' }}
                  itemStyle={{ color: '#22c55e' }}
                  formatter={(v) => [formatCurrency(v), 'Hoa hồng']}
                />
                <Bar dataKey="commission" fill="#22c55e" radius={[6, 6, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Detailed Performance Table */}
      <Card padding="p-0" className="overflow-hidden">
        <div className="p-6 border-b border-surface-700/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-500/10 rounded-lg">
              <TrendingUp className="w-5 h-5 text-brand-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-surface-100">Hiệu Suất Từng Sản Phẩm</h2>
              <p className="text-xs text-surface-500">Phân tích top 10 sản phẩm mang lại lợi nhuận cao nhất</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">Xem tất cả</Button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="bg-surface-700/20">
                <th className="px-6 py-4 text-xs font-bold text-surface-400 uppercase tracking-wider">Hạng</th>
                <th className="px-6 py-4 text-xs font-bold text-surface-400 uppercase tracking-wider">Thông tin Sản phẩm</th>
                <th className="px-6 py-4 text-xs font-bold text-surface-400 uppercase tracking-wider">Lượt Click</th>
                <th className="px-6 py-4 text-xs font-bold text-surface-400 uppercase tracking-wider">Doanh Thu</th>
                <th className="px-6 py-4 text-xs font-bold text-surface-400 uppercase tracking-wider">EPC (Ước tính)</th>
                <th className="px-6 py-4 text-xs font-bold text-surface-400 uppercase tracking-wider text-right">Hoa Hồng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-700/40">
              {topProducts.map((p, i) => (
                <tr key={p.id} className="hover:bg-brand-500/5 transition-colors group">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black border-2 ${
                      i === 0 ? 'border-amber-400/30 bg-amber-400/10 text-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.2)]' :
                      i === 1 ? 'border-surface-400/30 bg-surface-400/10 text-surface-300' :
                      i === 2 ? 'border-amber-700/30 bg-amber-700/10 text-amber-600' :
                      'border-surface-700 bg-surface-800 text-surface-500'
                    }`}>
                      {i + 1}
                    </div>
                  </td>
                  <td className="px-6 py-4 min-w-[250px]">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-surface-700 flex-shrink-0 flex items-center justify-center overflow-hidden">
                        {/* Fake image simulation */}
                        <div className="w-full h-full bg-gradient-to-br from-brand-600/30 to-brand-400/10 flex items-center justify-center text-brand-400 font-bold">
                          {p.name.charAt(0)}
                        </div>
                      </div>
                      <div>
                        <p className="font-bold text-surface-200 group-hover:text-brand-400 transition-colors">{p.name}</p>
                        <p className="text-xs text-surface-500">{p.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="text-surface-300 font-medium">{formatNumber(p.clicks)}</span>
                      <ArrowUpRight className="w-3 h-3 text-success-500" />
                    </div>
                  </td>
                  <td className="px-6 py-4 text-surface-200 font-medium">
                    {formatCurrency(p.revenue)}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-brand-400 font-bold">{formatCurrency(p.epc)}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="text-success-400 font-black text-lg">
                      {formatCurrency(p.commission)}
                    </div>
                    <div className="text-[10px] text-surface-500 font-bold uppercase tracking-tighter">
                      Rate: {p.rate}%
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

