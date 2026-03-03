import { useMemo } from 'react';
import type { HydrologyRecord } from '../../types/hydrology';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';

const chartWrapper = 'rounded-lg border border-slate-200/90 bg-white p-3 shadow-sm sm:rounded-xl sm:p-5';
const chartTitle = 'mb-3 border-b border-slate-200 pb-2 text-base font-bold tracking-tight text-slate-900 sm:mb-4 sm:text-lg';

const TOOLTIP_STYLE = { fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' };
const COLORS = ['#6366f1', '#f59e0b', '#10b981', '#3b82f6', '#ec4899', '#ef4444'];

/** Exclude numeric/coordinate values wrongly parsed as type (e.g. Northing). */
function isRealCategory(value: string): boolean {
  const v = value.trim();
  if (!v) return false;
  if (/^\d+(\.\d+)?$/.test(v)) return false; // pure number
  if (v.includes('UTM') || v.includes('Easting') || v.includes('Northing')) return false;
  return true;
}

interface HydrologyChartsProps {
  records: HydrologyRecord[];
  /** Show "Water Points by Category" chart only when filter is All or Reko Diq */
  showCategoryChart?: boolean;
  /** Single-column layout for sidebar (next to map) */
  sidebar?: boolean;
}

const OTHER_THRESHOLD = 2; // group types with count <= this into "Other"
const CATEGORY_COLORS: Record<string, string> = {
  Community: '#22c55e', // Green
  Security: '#f97316',  // Orange
  Mining: '#9333ea',    // Purple
  Other: '#64748b',     // Slate
};

const CHART_HEIGHT = 260;
const SIDEBAR_CHART_HEIGHT = 220;

export function HydrologyCharts({ records, showCategoryChart = true, sidebar = false }: HydrologyChartsProps) {
  const chartHeight = sidebar ? SIDEBAR_CHART_HEIGHT : CHART_HEIGHT;
  const categoryData = useMemo(() => {
    const byCat: Record<string, number> = {};
    records.forEach((r) => {
      const c = r.category || 'Other';
      byCat[c] = (byCat[c] ?? 0) + 1;
    });
    return ['Community', 'Security', 'Mining', 'Other']
      .filter((cat) => (byCat[cat] ?? 0) > 0)
      .map((cat) => ({ category: cat, count: byCat[cat] ?? 0, fill: CATEGORY_COLORS[cat] ?? CATEGORY_COLORS.Other }));
  }, [records]);

  const typeData = useMemo(() => {
    const byType: Record<string, number> = {};
    records.forEach((r) => {
      const raw = r['Type of Water Source']?.trim() || '';
      const t = isRealCategory(raw) ? raw : 'Other / Unspecified';
      byType[t] = (byType[t] ?? 0) + 1;
    });
    const entries = Object.entries(byType)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
    // Group small slices into "Other" for a cleaner chart
    const main: { name: string; count: number }[] = [];
    let otherCount = 0;
    entries.forEach(({ name, count }) => {
      if (count > OTHER_THRESHOLD) main.push({ name, count });
      else otherCount += count;
    });
    if (otherCount > 0) main.push({ name: 'Other', count: otherCount });
    return main.map((e, i) => ({ ...e, fill: COLORS[i % COLORS.length] }));
  }, [records]);

  const statusData = useMemo(() => {
    const byStatus: Record<string, number> = {};
    records.forEach((r) => {
      const raw = r.Status?.trim() || '';
      const s = isRealCategory(raw) ? raw : 'Other / Unspecified';
      byStatus[s] = (byStatus[s] ?? 0) + 1;
    });
    return Object.entries(byStatus)
      .map(([status, count]) => ({ status, count }))
      .sort((a, b) => b.count - a.count);
  }, [records]);

  const settlementData = useMemo(() => {
    const bySettlement: Record<string, number> = {};
    records.forEach((r) => {
      const raw = r['Settlement Name']?.trim() || '';
      const s = isRealCategory(raw) ? raw : null;
      if (s) bySettlement[s] = (bySettlement[s] ?? 0) + 1;
    });
    return Object.entries(bySettlement)
      .map(([settlement, count]) => ({ settlement, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [records]);

  return (
    <div className={sidebar ? 'flex flex-col gap-3 sm:gap-4' : 'grid gap-4 sm:gap-6 md:grid-cols-2'}>
      {showCategoryChart && categoryData.length > 0 && (
        <div className={chartWrapper}>
          <h3 className={chartTitle}>Water Points by Category</h3>
          <ResponsiveContainer width="100%" height={chartHeight}>
            <BarChart data={categoryData} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.25)" vertical={false} />
              <XAxis dataKey="category" tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number | undefined) => [v ?? 0, 'Sources']} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} name="Water points">
                {categoryData.map((entry) => (
                  <Cell key={entry.category} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {settlementData.length > 0 && (
        <div className={chartWrapper}>
          <h3 className={chartTitle}>Water Points by Settlement (Top 10)</h3>
          <ResponsiveContainer width="100%" height={chartHeight}>
            <BarChart data={settlementData} margin={{ top: 8, right: 8, left: 8, bottom: 8 }} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.25)" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11 }} stroke="#94a3b8" allowDecimals={false} />
              <YAxis type="category" dataKey="settlement" width={100} tick={{ fontSize: 10 }} stroke="#94a3b8" />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number | undefined) => [v ?? 0, 'Sources']} />
              <Bar dataKey="count" fill="#6366f1" radius={[0, 6, 6, 0]} name="Water points" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className={chartWrapper}>
        <h3 className={chartTitle}>Type of Water Points</h3>
        <ResponsiveContainer width="100%" height={chartHeight}>
          {typeData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">
              No categorical data to display
            </div>
          ) : typeData.length <= 6 ? (
            <PieChart>
              <Pie
                data={typeData}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={false}
              >
                {typeData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number | undefined) => [v ?? 0, 'Count']} />
              <Legend layout="vertical" align="right" verticalAlign="middle" />
            </PieChart>
          ) : (
            <BarChart data={typeData} margin={{ top: 8, right: 8, left: 8, bottom: 8 }} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.25)" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11 }} stroke="#94a3b8" allowDecimals={false} />
              <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} stroke="#94a3b8" />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number | undefined) => [v ?? 0, 'Count']} />
              <Bar dataKey="count" fill="#8b5cf6" radius={[0, 6, 6, 0]} name="Sources" />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      <div className={chartWrapper}>
        <h3 className={chartTitle}>Point Status</h3>
        <ResponsiveContainer width="100%" height={chartHeight}>
          <BarChart data={statusData} margin={{ top: 8, right: 8, left: 8, bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.25)" vertical={false} />
            <XAxis 
              dataKey="status" 
              tick={{ fontSize: 10, dy: 10 }} 
              stroke="#94a3b8" 
              angle={-30} 
              textAnchor="end" 
              height={50} 
            />
            <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" allowDecimals={false} />
            <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number | undefined) => [v ?? 0, 'Count']} />
            <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]} name="Sources" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
