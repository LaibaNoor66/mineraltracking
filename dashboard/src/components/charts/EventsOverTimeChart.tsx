import { useMemo } from 'react';
import { useFilters } from '../../context/FilterContext';
import { eventsByYear } from '../../utils/aggregates';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export function EventsOverTimeChart() {
  const { displayEvents } = useFilters();
  const data = useMemo(() => eventsByYear(displayEvents), [displayEvents]);

  return (
    <div className="rounded-[14px] border border-slate-200/90 bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-shadow hover:border-indigo-200 hover:shadow-[0_20px_50px_-15px_rgba(99,102,241,0.2)]">
      <h3 className="mb-4 border-b-2 border-slate-200 pb-2.5 text-lg font-bold tracking-tight text-slate-900">
        Events by Year
      </h3>
      <ResponsiveContainer width="100%" height={380}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.25)" vertical={false} />
          <XAxis
            dataKey="year"
            tick={{ fontSize: 10, fill: '#475569', dy: 10 }}
            stroke="#94a3b8"
            interval="preserveStartEnd"
            angle={-45}
            textAnchor="end"
            height={50}
            tickFormatter={(value) => String(value)}
          />
          <YAxis tick={{ fontSize: 12 }} allowDecimals={false} stroke="#94a3b8" />
          <Tooltip
            contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
            formatter={(value: number | undefined) => [value ?? 0, 'Events']}
            labelFormatter={(label) => `Year ${label}`}
          />
          <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} name="Events" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
