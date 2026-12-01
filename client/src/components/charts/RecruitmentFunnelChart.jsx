// ============================================================
// RECRUITMENT FUNNEL CHART COMPONENT (Recharts) - Dark Zinc
// ============================================================
import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';

export const RecruitmentFunnelChart = ({ applications = [], totalMembers = 0 }) => {
  const getCount = (status) => {
    const item = applications.find((a) => a._id === status);
    return item ? item.count : 0;
  };

  const data = [
    { stage: 'Pending Review', count: getCount('Pending'), color: '#F59E0B' },
    { stage: 'Accepted Applications', count: getCount('Accepted'), color: '#F97316' },
    { stage: 'Rejected Applications', count: getCount('Rejected'), color: '#EF4444' },
    { stage: 'Total Placed Members', count: totalMembers, color: '#F97316' },
  ];

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 20, right: 30, left: 40, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#27272A" />
          <XAxis
            type="number"
            tick={{ fontSize: 11, fill: '#A1A1AA', fontFamily: 'JetBrains Mono, monospace' }}
            allowDecimals={false}
            axisLine={{ stroke: '#27272A' }}
            tickLine={{ stroke: '#27272A' }}
          />
          <YAxis
            type="category"
            dataKey="stage"
            tick={{ fontSize: 11, fill: '#D4D4D8', fontWeight: 500 }}
            width={145}
            axisLine={{ stroke: '#27272A' }}
            tickLine={{ stroke: '#27272A' }}
          />
          <Tooltip
            cursor={{ fill: 'rgba(255,255,255,0.03)' }}
            formatter={(value) => [value, 'Count']}
            contentStyle={{
              backgroundColor: '#111114',
              borderRadius: '8px',
              border: '1px solid #27272A',
              color: '#F4F4F5',
              fontSize: '12px',
              fontFamily: 'JetBrains Mono, monospace',
            }}
            itemStyle={{ color: '#F4F4F5' }}
          />
          <Bar dataKey="count" radius={[0, 4, 4, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RecruitmentFunnelChart;
