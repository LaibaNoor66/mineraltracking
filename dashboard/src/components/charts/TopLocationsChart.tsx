import { useMemo } from 'react';
import { useFilters } from '../../context/FilterContext';
import { countByLocation } from '../../utils/aggregates';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const chartWrapper =
  'rounded-[14px] border border-slate-200/90 bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-shadow hover:border-indigo-200 hover:shadow-[0_20px_50px_-15px_rgba(99,102,241,0.2)]';
const chartTitle =
  'mb-4 border-b-2 border-slate-200 pb-2.5 text-lg font-bold tracking-tight text-slate-900';

export function TopLocationsChart() {
  const { filteredEvents } = useFilters();
  const data = useMemo(() => countByLocation(filteredEvents), [filteredEvents]);

  return (
    <div className={chartWrapper}>
      <h3 className={chartTitle}>Events by location</h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.25)" vertical={false} />
          <XAxis dataKey="location" tick={{ fontSize: 10 }} stroke="#94a3b8" angle={-45} textAnchor="end" height={60} interval="preserveStartEnd" />
          <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" allowDecimals={false} />
          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
          <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]} name="Events" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
