import { useState, useMemo } from 'react';
import type { HydrologyRecord } from '../../types/hydrology';

const PAGE_SIZE = 10;
const thBtn =
  'w-full cursor-pointer border-none bg-transparent p-0 text-left text-[0.7rem] font-semibold uppercase tracking-wider text-slate-500 hover:text-indigo-600';

type SortKey = 'category' | 'HBP Census Location ID' | 'Settlement Name' | 'Type of Water Source' | 'Status' | 'DateCaptured' | 'Latitude' | 'Longitude';

interface HydrologyTableProps {
  records: HydrologyRecord[];
}

function fmtNum(n: number | null): string {
  if (n == null) return 'none';
  return n.toLocaleString(undefined, { maximumFractionDigits: 4 });
}

export function HydrologyTable({ records }: HydrologyTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('Settlement Name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [showData, setShowData] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = records;
    if (q) {
      list = list.filter(
        (r) =>
          (r['Settlement Name'] && r['Settlement Name'].toLowerCase().includes(q)) ||
          (r['Type of Water Source'] && r['Type of Water Source'].toLowerCase().includes(q)) ||
          (r['HBP Census Location ID'] && r['HBP Census Location ID'].toLowerCase().includes(q)) ||
          (r.Status && r.Status.toLowerCase().includes(q)) ||
          (r.DateCaptured && r.DateCaptured.toLowerCase().includes(q))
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
  }, [records, search, sortKey, sortDir]);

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

  const shortLabels: Record<SortKey, string> = {
    category: 'Category',
    'HBP Census Location ID': 'Location ID',
    'Settlement Name': 'Settlement',
    'Type of Water Source': 'Type',
    'Status': 'Status',
    'DateCaptured': 'Date',
    'Latitude': 'Lat',
    'Longitude': 'Lon',
  };

  return (
    <div className="mt-6 rounded-xl border border-slate-200/90 bg-white p-5 shadow-sm transition-all duration-300">
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div>
          <h3 className="text-xl font-bold tracking-tight text-slate-900">
            Water Points Inventory
          </h3>
          {!showData && (
            <p className="mt-1 text-sm text-slate-500">
              Review detailed settlement information, water source types, and status.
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
          {showData ? 'Hide Water Points' : 'View Water Points'}
        </button>
      </div>

      {showData && (
        <div className="mt-6 animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="search"
                placeholder="Search by settlement, type or status…"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(0);
                }}
                className="w-56 rounded-lg border border-slate-200 bg-slate-50/80 px-3 py-2 text-sm outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500/30"
              />
              <span className="text-xs text-slate-500 font-medium">
                {filtered.length} result{filtered.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-200/90">
            <table className="w-full border-collapse text-[0.8125rem]">
              <thead>
                <tr className="bg-slate-50/80">
                  <th className="px-4 py-2.5">
                    <button type="button" onClick={() => toggleSort('category')} className={thBtn}>
                      {shortLabels.category} {sortKey === 'category' && (sortDir === 'asc' ? '↑' : '↓')}
                    </button>
                  </th>
                  <th className="px-4 py-2.5">
                    <button type="button" onClick={() => toggleSort('HBP Census Location ID')} className={thBtn}>
                      {shortLabels['HBP Census Location ID']} {sortKey === 'HBP Census Location ID' && (sortDir === 'asc' ? '↑' : '↓')}
                    </button>
                  </th>
                  <th className="px-4 py-2.5">
                    <button type="button" onClick={() => toggleSort('Settlement Name')} className={thBtn}>
                      {shortLabels['Settlement Name']} {sortKey === 'Settlement Name' && (sortDir === 'asc' ? '↑' : '↓')}
                    </button>
                  </th>
                  <th className="px-4 py-2.5">
                    <button type="button" onClick={() => toggleSort('Type of Water Source')} className={thBtn}>
                      {shortLabels['Type of Water Source']} {sortKey === 'Type of Water Source' && (sortDir === 'asc' ? '↑' : '↓')}
                    </button>
                  </th>
                  <th className="px-4 py-2.5">
                    <button type="button" onClick={() => toggleSort('Status')} className={thBtn}>
                      {shortLabels['Status']} {sortKey === 'Status' && (sortDir === 'asc' ? '↑' : '↓')}
                    </button>
                  </th>
                  <th className="px-4 py-2.5">
                    <button type="button" onClick={() => toggleSort('DateCaptured')} className={thBtn}>
                      {shortLabels['DateCaptured']} {sortKey === 'DateCaptured' && (sortDir === 'asc' ? '↑' : '↓')}
                    </button>
                  </th>
                  <th className="px-4 py-2.5">
                    <button type="button" onClick={() => toggleSort('Latitude')} className={thBtn}>
                      {shortLabels['Latitude']} {sortKey === 'Latitude' && (sortDir === 'asc' ? '↑' : '↓')}
                    </button>
                  </th>
                  <th className="px-4 py-2.5">
                    <button type="button" onClick={() => toggleSort('Longitude')} className={thBtn}>
                      {shortLabels['Longitude']} {sortKey === 'Longitude' && (sortDir === 'asc' ? '↑' : '↓')}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {pageData.map((r, i) => (
                  <tr key={`${r.category}-${r['Settlement Name']}-${r['HBP Census Location ID']}-${i}`} className="border-t border-slate-100 hover:bg-slate-50/80">
                    <td className="px-4 py-2.5">
                      <span className={
                        r.category === 'Community' ? 'rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700' :
                        r.category === 'Security' ? 'rounded-full bg-orange-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-orange-700' :
                        r.category === 'Mining' ? 'rounded-full bg-purple-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-purple-700' :
                        'rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600'
                      }>
                        {r.category}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 font-medium text-slate-900">{r['HBP Census Location ID'] || 'none'}</td>
                    <td className="px-4 py-2.5 text-slate-700">{r['Settlement Name'] || 'none'}</td>
                    <td className="px-4 py-2.5 text-slate-700">{r['Type of Water Source'] || 'none'}</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={
                          r.Status === 'Functional'
                            ? 'rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700'
                            : r.Status === 'Non Functional'
                            ? 'rounded-full bg-rose-100 px-2 py-0.5 text-xs font-medium text-rose-700'
                            : 'rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600'
                        }
                      >
                        {r.Status}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-700">{r.DateCaptured || 'none'}</td>
                    <td className="px-4 py-2.5 text-slate-700 tabular-nums">{fmtNum(r.Latitude)}</td>
                    <td className="px-4 py-2.5 text-slate-700 tabular-nums">{fmtNum(r.Longitude)}</td>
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
