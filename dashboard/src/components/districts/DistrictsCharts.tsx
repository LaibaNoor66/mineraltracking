import { useMemo } from 'react';
import type { District } from '../../types/district';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const chartWrapper = 'rounded-xl border-2 border-slate-200 bg-white p-3 shadow-sm sm:p-5';
const chartTitle = 'mb-4 border-b-2 border-slate-200 pb-2 text-lg font-bold tracking-tight text-slate-900';

const TOOLTIP_STYLE = { fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0', padding: '8px 12px' };
const LEGEND_STYLE = { fontSize: 12 };

interface DistrictsChartsProps {
  districts: District[];
}

export function DistrictsCharts({ districts }: DistrictsChartsProps) {
  const populationData = useMemo(() => {
    return [...districts]
      .filter((d) => (d.total_population ?? 0) > 0)
      .sort((a, b) => (b.total_population ?? 0) - (a.total_population ?? 0))
      .slice(0, 12)
      .map((d) => ({
        district: d.district.length > 10 ? d.district.slice(0, 10) + '…' : d.district,
        population: d.total_population ?? 0,
        fullName: d.district,
      }));
  }, [districts]);

  const literacyData = useMemo(() => {
    return [...districts]
      .filter((d) => d.literacy_rate_overall != null)
      .sort((a, b) => (b.literacy_rate_overall ?? 0) - (a.literacy_rate_overall ?? 0))
      .slice(0, 10)
      .map((d) => ({
        district: d.district.length > 8 ? d.district.slice(0, 8) + '…' : d.district,
        fullName: d.district,
        literacy: d.literacy_rate_overall ?? 0,
        male: d.male_literacy_rate ?? 0,
        female: d.female_literacy_rate ?? 0,
      }));
  }, [districts]);

  const healthPieData = useMemo(() => {
    const totalBeds = districts.reduce((s, d) => s + (d.hospital_beds ?? 0), 0);
    const totalRHC = districts.reduce((s, d) => s + (d.rural_health_centers ?? 0), 0);
    const totalBHU = districts.reduce((s, d) => s + (d.basic_health_units ?? 0), 0);
    const totalDisp = districts.reduce((s, d) => s + (d.dispensaries ?? 0), 0);
    return [
      { name: 'Hospital beds', value: totalBeds, fill: '#8ab84a' },
      { name: 'RHCs', value: totalRHC, fill: '#10b981' },
      { name: 'BHUs', value: totalBHU, fill: '#8b5cf6' },
      { name: 'Dispensaries', value: totalDisp, fill: '#f59e0b' },
    ].filter((d) => d.value > 0);
  }, [districts]);

  const infrastructureData = useMemo(() => {
    const withWater = districts.filter((d) => d.improved_drinking_water != null && !Number.isNaN(d.improved_drinking_water));
    const withElec = districts.filter((d) => d.electricity_coverage != null && !Number.isNaN(d.electricity_coverage));
    const withGas = districts.filter((d) => d.natural_gas_coverage != null && !Number.isNaN(d.natural_gas_coverage));
    const avg = (arr: { length: number }[], getVal: (d: District) => number) =>
      arr.length ? arr.reduce((s, d) => s + getVal(d as District), 0) / arr.length : 0;
    return [
      { name: 'Improved water (%)', value: avg(withWater, (d) => d.improved_drinking_water ?? 0), fill: '#0ea5e9' },
      { name: 'Electricity (%)', value: avg(withElec, (d) => d.electricity_coverage ?? 0), fill: '#8ab84a' },
      { name: 'Natural gas (%)', value: avg(withGas, (d) => d.natural_gas_coverage ?? 0), fill: '#f59e0b' },
    ].filter((d) => d.value > 0);
  }, [districts]);

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className={chartWrapper}>
        <h3 className={chartTitle}>Population by district (top 12)</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={populationData} margin={{ top: 12, right: 16, left: 8, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeWidth={1.5} vertical={false} />
            <XAxis dataKey="district" tick={{ fontSize: 11 }} stroke="#475569" strokeWidth={1.5} axisLine={{ strokeWidth: 1.5 }} />
            <YAxis tick={{ fontSize: 11 }} stroke="#475569" strokeWidth={1.5} axisLine={{ strokeWidth: 1.5 }} tickFormatter={(v) => (v >= 1e6 ? `${v / 1e6}M` : v >= 1e3 ? `${v / 1e3}k` : v)} />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(value: number | undefined) => [((value ?? 0) as number).toLocaleString(), 'Population']}
              labelFormatter={(_, payload) => payload[0]?.payload?.fullName ?? ''}
            />
            <Bar dataKey="population" fill="#8ab84a" radius={[6, 6, 0, 0]} name="Population" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className={chartWrapper}>
        <h3 className={chartTitle}>Literacy rate by district (top 10)</h3>
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={literacyData} margin={{ top: 12, right: 16, left: 8, bottom: 24 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeWidth={1.5} vertical={false} />
            <XAxis dataKey="district" tick={{ fontSize: 11 }} stroke="#475569" strokeWidth={1.5} axisLine={{ strokeWidth: 1.5 }} angle={-35} textAnchor="end" height={56} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} stroke="#475569" strokeWidth={1.5} axisLine={{ strokeWidth: 1.5 }} tickFormatter={(v) => `${v}%`} />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(v: number | undefined) => [`${Number(v ?? 0).toFixed(1)}%`, '']}
              labelFormatter={(_, payload) => (payload[0]?.payload?.fullName ?? '') as string}
            />
            <Legend wrapperStyle={{ paddingTop: 8 }} iconType="circle" iconSize={8} formatter={(value) => <span className="text-slate-600">{value}</span>} />
            <Line type="monotone" dataKey="literacy" stroke="#8ab84a" strokeWidth={2.5} dot={{ r: 4 }} name="Overall" />
            <Line type="monotone" dataKey="male" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4 }} name="Male" />
            <Line type="monotone" dataKey="female" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 4 }} name="Female" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {healthPieData.length > 0 && (
        <div className={chartWrapper}>
          <h3 className={chartTitle}>Health facilities (count)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={healthPieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={78}
                innerRadius={24}
                paddingAngle={2}
                label={({ name, value }) => `${name}: ${value}`}
              >
                {healthPieData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number | undefined) => [v ?? 0, 'Count']} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {infrastructureData.length > 0 && (
        <div className={chartWrapper}>
          <h3 className={chartTitle}>Infrastructure (avg. coverage %)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={infrastructureData}
              layout="vertical"
              margin={{ top: 12, right: 24, left: 8, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeWidth={1.5} horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} stroke="#475569" strokeWidth={1.5} axisLine={{ strokeWidth: 1.5 }} tickFormatter={(v) => `${v}%`} />
              <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} stroke="#475569" strokeWidth={1.5} axisLine={{ strokeWidth: 1.5 }} />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                formatter={(v: number | undefined) => [`${Number(v ?? 0).toFixed(1)}%`, 'Avg. coverage']}
              />
              <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                {infrastructureData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
