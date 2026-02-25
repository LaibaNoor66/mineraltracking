import { useMemo } from 'react';
import { useFilters } from '../../context/FilterContext';
import { countByDisorderType } from '../../utils/aggregates';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = [
  '#6366f1', // Indigo
  '#f59e0b', // Amber
  '#10b981', // Emerald
  '#ef4444', // Red
  '#06b6d4', // Cyan
  '#ec4899', // Pink
];

const chartWrapper =
  'rounded-[14px] border border-slate-200/90 bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-shadow hover:border-indigo-200 hover:shadow-[0_20px_50px_-15px_rgba(99,102,241,0.2)]';
const chartTitle =
  'mb-4 border-b-2 border-slate-200 pb-2.5 text-lg font-bold tracking-tight text-slate-900';

export function DisorderTypePieChart() {
  const { filteredEvents } = useFilters();
  const data = useMemo(() => countByDisorderType(filteredEvents), [filteredEvents]);

  return (
    <div className={chartWrapper}>
      <h3 className={chartTitle}>Disorder Type</h3>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="type"
            cx="50%"
            cy="50%"
            outerRadius={80}
            label={false}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value: number | undefined) => [value ?? 0, 'Events']} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
