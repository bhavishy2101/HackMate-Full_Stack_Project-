// ============================================================
// SKILLS DEMAND CHART COMPONENT (Recharts)
// Renders BarChart comparing Top In-Demand vs Available Skills.
// Data from MongoDB Aggregation Pipeline:
// Teams.aggregate -> inDemandSkills
// Users.aggregate -> availableSkills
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
  // Merge the two arrays by skill name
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
      <div className="h-64 flex items-center justify-center text-gray-400 text-sm">
        No skill data available to visualize.
      </div>
    );
  }

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 25 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis
            dataKey="skill"
            tick={{ fontSize: 12, fill: '#64748b' }}
            interval={0}
            angle={-25}
            textAnchor="end"
          />
          <YAxis tick={{ fontSize: 12, fill: '#64748b' }} allowDecimals={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '13px' }} />
          <Bar
            name="Teams Requiring Skill"
            dataKey="inDemand"
            fill="#6366f1"
            radius={[6, 6, 0, 0]}
          />
          <Bar
            name="Developers with Skill"
            dataKey="available"
            fill="#10b981"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SkillsDemandChart;

