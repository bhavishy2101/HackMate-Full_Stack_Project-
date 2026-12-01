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

const COLORS = ['#2563EB', '#09090B', '#60A5FA', '#1D4ED8'];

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
            stroke="#FFFFFF"
            strokeWidth={2}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => [`${value} Hackathons`, 'Count']}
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
          <Legend
            verticalAlign="bottom"
            height={36}
            formatter={(value, entry) => (
              <span className="text-xs font-mono font-medium text-zinc-700">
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
