import { useState, useMemo } from 'react';
import { useFilters } from '../../context/FilterContext';

const PAGE_SIZE = 10;

const thBtn =
  'w-full border-none bg-transparent cursor-pointer text-left font-bold text-[0.7rem] uppercase tracking-wider text-slate-500 hover:text-indigo-500 p-0';

export function EventsTable() {
  const { displayEvents, search, setSearch } = useFilters();
  const [sortKey, setSortKey] = useState<'event_date' | 'fatalities' | 'event_type'>('event_date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(0);
  const [showData, setShowData] = useState(false);

  const filtered = useMemo(() => {
    const list = [...displayEvents];
    list.sort((a, b) => {
      let va: string | number = a[sortKey];
      let vb: string | number = b[sortKey];
      if (sortKey === 'fatalities') {
        va = Number(va) || 0;
        vb = Number(vb) || 0;
        return sortDir === 'asc' ? (va as number) - (vb as number) : (vb as number) - (va as number);
      }
      const cmp = String(va).localeCompare(String(vb));
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return list;
  }, [displayEvents, sortKey, sortDir]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageData = useMemo(
    () => filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE),
    [filtered, page]
  );

  const toggleSort = (key: 'event_date' | 'fatalities' | 'event_type') => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else setSortKey(key);
    setPage(0);
  };

  return (
    <div className="mt-6 rounded-[14px] border border-slate-200/90 bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300">
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div>
          <h3 className="text-xl font-bold tracking-tight text-slate-900">
            Event List
          </h3>
          {!showData && (
            <p className="mt-1 text-sm text-slate-500">
              Access the complete detailed list of conflict events and fatalities.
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
          {showData ? 'Hide Event List' : 'View Event List'}
        </button>
      </div>

      {showData && (
        <div className="mt-6 animate-in fade-in slide-in-from-top-4 duration-500">
          <input
            type="search"
            placeholder="Search notes, actors, location..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            className="mb-4 w-full max-w-[340px] rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          />
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full border-collapse text-[0.85rem]">
              <thead>
                <tr className="bg-slate-50">
                  <th className="px-4 py-2.5">
                    <button type="button" onClick={() => toggleSort('event_date')} className={thBtn}>
                      Date {sortKey === 'event_date' && (sortDir === 'asc' ? '↑' : '↓')}
                    </button>
                  </th>
                  <th className="px-4 py-2.5">
                    <button type="button" onClick={() => toggleSort('event_type')} className={thBtn}>
                      Event type {sortKey === 'event_type' && (sortDir === 'asc' ? '↑' : '↓')}
                    </button>
                  </th>
                  <th className="px-4 py-2.5 font-bold text-slate-500 text-left">Location</th>
                  <th className="px-4 py-2.5">
                    <button type="button" onClick={() => toggleSort('fatalities')} className={thBtn}>
                      Fatalities {sortKey === 'fatalities' && (sortDir === 'asc' ? '↑' : '↓')}
                    </button>
                  </th>
                  <th className="px-4 py-2.5 font-bold text-slate-500 text-left">Actor</th>
                  <th className="px-4 py-2.5 font-bold text-slate-500 text-left">Notes</th>
                </tr>
              </thead>
              <tbody>
                {pageData.map((e) => (
                  <tr key={e.event_id_cnty} className="border-b border-slate-100 hover:bg-indigo-500/5 last:border-0">
                    <td className="px-4 py-2.5">{e.event_date}</td>
                    <td className="px-4 py-2.5">{e.event_type}</td>
                    <td className="px-4 py-2.5">{e.location || e.admin3 || '—'}</td>
                    <td className="px-4 py-2.5 text-center">{e.fatalities || 0}</td>
                    <td className="max-w-[200px] truncate px-4 py-2.5" title={e.actor1}>
                      {e.actor1 ? e.actor1.slice(0, 30) + (e.actor1.length > 30 ? '…' : '') : '—'}
                    </td>
                    <td className="max-w-[280px] truncate px-4 py-2.5" title={e.notes}>
                      {e.notes ? e.notes.slice(0, 60) + (e.notes.length > 60 ? '…' : '') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm font-medium text-slate-500">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-50 hover:bg-indigo-500/10 hover:border-indigo-300 hover:text-indigo-600 shadow-sm"
              >
                Previous
              </button>
              <span>
                Page {page + 1} of {totalPages} ({filtered.length} rows)
              </span>
              <button
                type="button"
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-50 hover:bg-indigo-500/10 hover:border-indigo-300 hover:text-indigo-600 shadow-sm"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
