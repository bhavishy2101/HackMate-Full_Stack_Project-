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
    { stage: 'Pending Review', count: getCount('Pending'), color: '#60A5FA' },
    { stage: 'Accepted Applications', count: getCount('Accepted'), color: '#2563EB' },
    { stage: 'Rejected Applications', count: getCount('Rejected'), color: '#09090B' },
    { stage: 'Total Placed Members', count: totalMembers, color: '#1D4ED8' },
  ];

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 20, right: 30, left: 40, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E4E4E7" />
          <XAxis
            type="number"
            tick={{ fontSize: 11, fill: '#52525B', fontFamily: 'JetBrains Mono, monospace' }}
            allowDecimals={false}
            axisLine={{ stroke: '#E4E4E7' }}
            tickLine={{ stroke: '#E4E4E7' }}
          />
          <YAxis
            type="category"
            dataKey="stage"
            tick={{ fontSize: 11, fill: '#27272A', fontWeight: 500 }}
            width={145}
            axisLine={{ stroke: '#E4E4E7' }}
            tickLine={{ stroke: '#E4E4E7' }}
          />
          <Tooltip
            cursor={{ fill: 'rgba(9, 9, 11, 0.04)' }}
            formatter={(value) => [value, 'Count']}
            contentStyle={{
              backgroundColor: '#FFFFFF',
              borderRadius: '8px',
              border: '1px solid #E4E4E7',
              color: '#09090B',
              boxShadow: '0 8px 20px -6px rgba(9,9,11,0.12)',
              fontSize: '12px',
              fontFamily: 'JetBrains Mono, monospace',
            }}
            itemStyle={{ color: '#09090B' }}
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
