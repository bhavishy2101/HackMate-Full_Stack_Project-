// ============================================================
// RECRUITMENT FUNNEL CHART COMPONENT (Recharts)
// Renders BarChart illustrating the application and placement funnel:
// Pending Applications -> Accepted Applications -> Rejected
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
    { stage: 'Pending Review', count: getCount('Pending'), color: '#f59e0b' },
    { stage: 'Accepted Applications', count: getCount('Accepted'), color: '#10b981' },
    { stage: 'Rejected Applications', count: getCount('Rejected'), color: '#ef4444' },
    { stage: 'Total Placed Members', count: totalMembers, color: '#6366f1' },
  ];

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 20, right: 30, left: 40, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
          <XAxis type="number" tick={{ fontSize: 12, fill: '#64748b' }} allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="stage"
            tick={{ fontSize: 12, fill: '#334155', fontWeight: 600 }}
            width={140}
          />
          <Tooltip
            formatter={(value) => [value, 'Count']}
            contentStyle={{
              backgroundColor: '#fff',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              fontSize: '12px',
            }}
          />
          <Bar dataKey="count" radius={[0, 8, 8, 0]}>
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

