// ============================================================
// HACKATHONS MODE CHART COMPONENT (Recharts) - Dark Zinc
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

const COLORS = ['#F97316', '#E4E4E7', '#F59E0B', '#3F3F46'];

export const HackathonsModeChart = ({ stats = [] }) => {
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
      <div className="h-64 flex items-center justify-center text-zinc-500 font-mono text-xs">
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
            stroke="#111114"
            strokeWidth={2}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => [`${value} Hackathons`, 'Count']}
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
          <Legend
            verticalAlign="bottom"
            height={36}
            formatter={(value, entry) => (
              <span className="text-xs font-mono font-medium text-zinc-300">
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
