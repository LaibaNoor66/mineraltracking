import { useState, useMemo } from 'react';
import type { District } from '../../types/district';

const PAGE_SIZE = 15;
const thBtn =
  'w-full border-none bg-transparent cursor-pointer text-left font-bold text-[0.7rem] uppercase tracking-wider text-slate-500 hover:text-[#07406b] p-0';

type SortKey =
  | 'district'
  | 'total_population'
  | 'literacy_rate_overall'
  | 'population_density'
  | 'hospital_beds'
  | 'total_doctors'
  | 'improved_drinking_water';

interface DistrictsTableProps {
  districts: District[];
}

function fmt(n: number | null, decimals = 0): string {
  if (n == null) return '—';
  if (decimals > 0) return n.toFixed(decimals);
  return n.toLocaleString();
}

export function DistrictsTable({ districts }: DistrictsTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('total_population');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [showData, setShowData] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = districts;
    if (q) {
      list = list.filter(
        (d) =>
          d.district.toLowerCase().includes(q) ||
          (d.major_crops && d.major_crops.toLowerCase().includes(q))
      );
    }
    list = [...list].sort((a, b) => {
      const va = a[sortKey];
      const vb = b[sortKey];
      if (va == null && vb == null) return 0;
      if (va == null) return sortDir === 'asc' ? -1 : 1;
      if (vb == null) return sortDir === 'asc' ? 1 : -1;
      if (typeof va === 'string' && typeof vb === 'string') {
        const cmp = va.localeCompare(vb);
        return sortDir === 'asc' ? cmp : -cmp;
      }
      const na = Number(va);
      const nb = Number(vb);
      return sortDir === 'asc' ? na - nb : nb - na;
    });
    return list;
  }, [districts, search, sortKey, sortDir]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageData = useMemo(
    () => filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE),
    [filtered, page]
  );

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else setSortKey(key);
    setPage(0);
  };

  return (
    <div className="mt-6 rounded-[14px] border border-slate-200/90 bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300">
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div>
          <h3 className="text-xl font-bold tracking-tight text-slate-900">
            Districts Demographics
          </h3>
          {!showData && (
            <p className="mt-1 text-sm text-slate-500">
              Access census data, literacy rates, and health infrastructure per district.
            </p>
          )}
        </div>
        
        <button
          type="button"
          onClick={() => setShowData(!showData)}
          className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all
            ${showData 
              ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' 
              : 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:scale-[1.02] active:scale-95'
            }`}
        >
          {showData ? 'Hide Districts List' : 'View Districts List'}
        </button>
      </div>

      {showData && (
        <div className="mt-6 animate-in fade-in slide-in-from-top-4 duration-500">
          <input
            type="search"
            placeholder="Search district or crops..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            className="mb-4 max-w-[340px] rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium outline-none placeholder:text-slate-400 focus:border-[#07406b] focus:ring-2 focus:ring-[#07406b]/20 shadow-sm"
          />
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full border-collapse text-[0.85rem]">
              <thead>
                <tr className="bg-slate-50">
                  <th className="px-4 py-2.5">
                    <button type="button" onClick={() => toggleSort('district')} className={thBtn}>
                      District {sortKey === 'district' && (sortDir === 'asc' ? '↑' : '↓')}
                    </button>
                  </th>
                  <th className="px-4 py-2.5">
                    <button type="button" onClick={() => toggleSort('total_population')} className={thBtn}>
                      Population {sortKey === 'total_population' && (sortDir === 'asc' ? '↑' : '↓')}
                    </button>
                  </th>
                  <th className="px-4 py-2.5">
                    <button type="button" onClick={() => toggleSort('literacy_rate_overall')} className={thBtn}>
                      Literacy % {sortKey === 'literacy_rate_overall' && (sortDir === 'asc' ? '↑' : '↓')}
                    </button>
                  </th>
                  <th className="px-4 py-2.5">
                    <button type="button" onClick={() => toggleSort('population_density')} className={thBtn}>
                      Density {sortKey === 'population_density' && (sortDir === 'asc' ? '↑' : '↓')}
                    </button>
                  </th>
                  <th className="px-4 py-2.5 text-left font-bold text-slate-500">Beds</th>
                  <th className="px-4 py-2.5 text-left font-bold text-slate-500">Doctors</th>
                  <th className="px-4 py-2.5">
                    <button type="button" onClick={() => toggleSort('improved_drinking_water')} className={thBtn}>
                      Water % {sortKey === 'improved_drinking_water' && (sortDir === 'asc' ? '↑' : '↓')}
                    </button>
                  </th>
                  <th className="px-4 py-2.5 font-bold text-slate-500 text-left">Major crops</th>
                </tr>
              </thead>
              <tbody>
                {pageData.map((d) => (
                  <tr key={d.district} className="border-t border-slate-100 hover:bg-slate-50/80 last:border-0">
                    <td className="px-4 py-2.5 font-medium text-slate-900">{d.district}</td>
                    <td className="px-4 py-2.5 text-slate-700">{fmt(d.total_population)}</td>
                    <td className="px-4 py-2.5 text-slate-700">{d.literacy_rate_overall != null ? `${d.literacy_rate_overall}%` : '—'}</td>
                    <td className="px-4 py-2.5 text-slate-700">{fmt(d.population_density, 1)}</td>
                    <td className="px-4 py-2.5 text-slate-700">{fmt(d.hospital_beds)}</td>
                    <td className="px-4 py-2.5 text-slate-700">{fmt(d.total_doctors)}</td>
                    <td className="px-4 py-2.5 text-slate-700">{d.improved_drinking_water != null ? `${d.improved_drinking_water}%` : '—'}</td>
                    <td className="max-w-[180px] truncate px-4 py-2.5 text-slate-600" title={d.major_crops || ''}>
                      {d.major_crops || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[0.8rem] text-slate-500 font-medium">
                Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, filtered.length)} of {filtered.length}
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={page === 0}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50 disabled:pointer-events-none"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  disabled={page >= totalPages - 1}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50 disabled:pointer-events-none"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
