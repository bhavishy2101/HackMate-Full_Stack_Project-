// ============================================================
// HACKATHONS MODE CHART COMPONENT (Recharts)
// Donut chart showing distribution of hackathons by mode
// (Online, Offline, Hybrid) and moderation statuses.
// ============================================================
import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899'];

export const HackathonsModeChart = ({ stats = [] }) => {
  // Aggregate modes across approval statuses
  let online = 0;
  let offline = 0;
  let hybrid = 0;

  stats.forEach((item) => {
    online += item.online || 0;
    offline += item.offline || 0;
    hybrid += item.hybrid || 0;
  });

  const data = [
    { name: 'Online', value: online },
    { name: 'Offline', value: offline },
    { name: 'Hybrid', value: hybrid },
  ].filter((d) => d.value > 0);

  if (data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-400 text-sm">
        No hackathon mode data available.
      </div>
    );
  }

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={65}
            outerRadius={95}
            paddingAngle={4}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => [`${value} Hackathons`, 'Count']}
            contentStyle={{
              backgroundColor: '#fff',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              fontSize: '12px',
            }}
          />
          <Legend
            verticalAlign="bottom"
            height={36}
            formatter={(value, entry) => (
              <span className="text-xs font-semibold text-gray-700">
                {value} ({entry.payload.value})
              </span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default HackathonsModeChart;

