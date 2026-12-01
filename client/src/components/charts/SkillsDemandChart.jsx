// ============================================================
// SKILLS DEMAND CHART COMPONENT (Recharts) - Dark Zinc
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
  Legend,
} from 'recharts';

export const SkillsDemandChart = ({ inDemand = [], available = [] }) => {
  const skillMap = new Map();

  inDemand.forEach((item) => {
    skillMap.set(item.skill, { skill: item.skill, inDemand: item.demand, available: 0 });
  });

  available.forEach((item) => {
    if (skillMap.has(item.skill)) {
      skillMap.get(item.skill).available = item.available;
    } else {
      skillMap.set(item.skill, { skill: item.skill, inDemand: 0, available: item.available });
    }
  });

  const chartData = Array.from(skillMap.values()).slice(0, 8);

  if (chartData.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-zinc-500 font-mono text-xs">
        No skill data available to visualize.
      </div>
    );
  }

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 25 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" />
          <XAxis
            dataKey="skill"
            tick={{ fontSize: 11, fill: '#52525B', fontFamily: 'JetBrains Mono, monospace' }}
            interval={0}
            angle={-25}
            textAnchor="end"
            axisLine={{ stroke: '#E4E4E7' }}
            tickLine={{ stroke: '#E4E4E7' }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#52525B', fontFamily: 'JetBrains Mono, monospace' }}
            allowDecimals={false}
            axisLine={{ stroke: '#E4E4E7' }}
            tickLine={{ stroke: '#E4E4E7' }}
          />
          <Tooltip
            cursor={{ fill: 'rgba(9, 9, 11, 0.04)' }}
            contentStyle={{
              backgroundColor: '#FFFFFF',
              borderRadius: '8px',
              border: '1px solid #E4E4E7',
              color: '#09090B',
              boxShadow: '0 8px 20px -6px rgba(9,9,11,0.12)',
              fontSize: '12px',
              fontFamily: 'JetBrains Mono, monospace',
            }}
          />
          <Legend
            wrapperStyle={{ paddingTop: '20px', fontSize: '12px', color: '#3F3F46' }}
          />
          <Bar
            name="Teams Requiring Skill"
            dataKey="inDemand"
            fill="#09090B"
            radius={[4, 4, 0, 0]}
          />
          <Bar
            name="Developers with Skill"
            dataKey="available"
            fill="#A1A1AA"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SkillsDemandChart;
