/**
 * Dashboard Charts — Revenue & Commission over 12 months.
 * Updated with professional color palette and better design.
 */
import { lazy, Suspense } from 'react';
import PropTypes from 'prop-types';
import { abbreviateNumber } from '../../utils/formatters';

/**
 * Custom tooltip for charts — matches the new surface design.
 */
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-800/90 backdrop-blur-md border border-surface-700/50 rounded-xl px-4 py-3 shadow-2xl">
      <p className="text-xs font-semibold text-surface-400 mb-2">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="text-sm font-medium" style={{ color: p.color }}>
          {p.name}: {abbreviateNumber(p.value)}₫
        </p>
      ))}
    </div>
  );
}

CustomTooltip.propTypes = {
  active: PropTypes.bool,
  payload: PropTypes.arrayOf(PropTypes.shape({
    name: PropTypes.string,
    value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    color: PropTypes.string,
  })),
  label: PropTypes.string,
};

function renderLegendText(value) {
  return (
    <span className="text-xs font-medium text-surface-400 hover:text-surface-200 transition-colors">
      {value}
    </span>
  );
}

const LazyRevenueChart = lazy(() => import('recharts').then((m) => {
  const { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } = m;
  function RevenueChartInner({ data }) {
    return (
      <ResponsiveContainer width="100%" height={320}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="gradRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradCommission" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} opacity={0.4} />
          <XAxis 
            dataKey="date" 
            tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 500 }} 
            axisLine={false} 
            tickLine={false} 
            dy={10}
          />
          <YAxis 
            yAxisId="left"
            tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 500 }} 
            axisLine={false} 
            tickLine={false} 
            tickFormatter={abbreviateNumber}
            dx={-5}
          />
          <YAxis 
            yAxisId="right"
            orientation="right"
            tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 500 }} 
            axisLine={false} 
            tickLine={false} 
            dx={5}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area 
            yAxisId="left"
            type="monotone" 
            dataKey="commission" 
            name="Hoa hồng (₫)" 
            stroke="#10b981" 
            strokeWidth={3} 
            fill="url(#gradCommission)" 
            activeDot={{ r: 6, strokeWidth: 0 }}
          />
          <Area 
            yAxisId="right"
            type="monotone" 
            dataKey="clicks" 
            name="Lượt Click" 
            stroke="#6366f1" 
            strokeWidth={3} 
            fill="url(#gradRevenue)" 
            activeDot={{ r: 6, strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    );
  }
  RevenueChartInner.propTypes = { data: PropTypes.array };
  return { default: RevenueChartInner };
}));

/**
 * Revenue & Commission Area Chart.
 */
export function RevenueChart({ data }) {
  return (
    <Suspense fallback={<div className="h-[320px] w-full flex items-center justify-center text-surface-500">Đang tải biểu đồ...</div>}>
      <LazyRevenueChart data={data} />
    </Suspense>
  );
}
RevenueChart.propTypes = { data: PropTypes.array };

const LazyCommissionPieChart = lazy(() => import('recharts').then((m) => {
  const { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } = m;
  function CommissionPieChartInner({ data }) {
    return (
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={65}
            outerRadius={95}
            paddingAngle={5}
            dataKey="value"
            stroke="none"
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(30, 41, 59, 0.9)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(51, 65, 85, 0.5)',
              borderRadius: '12px',
              color: '#f1f5f9',
              fontSize: '13px',
              boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)'
            }}
            itemStyle={{ color: '#f1f5f9' }}
            formatter={(value) => [`${value}%`, 'Tỉ lệ']}
          />
          <Legend
            verticalAlign="bottom"
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ paddingTop: '20px' }}
            formatter={renderLegendText}
          />
        </PieChart>
      </ResponsiveContainer>
    );
  }
  CommissionPieChartInner.propTypes = { data: PropTypes.array };
  return { default: CommissionPieChartInner };
}));

/**
 * Commission Distribution Pie Chart.
 */
export function CommissionPieChart({ data }) {
  return (
    <Suspense fallback={<div className="h-[280px] w-full flex items-center justify-center text-surface-500">Đang tải biểu đồ...</div>}>
      <LazyCommissionPieChart data={data} />
    </Suspense>
  );
}
CommissionPieChart.propTypes = { data: PropTypes.array };
