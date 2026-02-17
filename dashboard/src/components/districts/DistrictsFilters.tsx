import { Search, X } from 'lucide-react';

export type LiteracyFilter = 'all' | 'below50' | '50to70' | 'above70';
export type WaterFilter = 'all' | 'below50' | '50to80' | 'above80';

export interface DistrictsFiltersState {
  search: string;
  literacy: LiteracyFilter;
  water: WaterFilter;
}

const LITERACY_OPTIONS: { value: LiteracyFilter; label: string }[] = [
  { value: 'all', label: 'All literacy' },
  { value: 'below50', label: 'Literacy < 50%' },
  { value: '50to70', label: 'Literacy 50–70%' },
  { value: 'above70', label: 'Literacy > 70%' },
];

const WATER_OPTIONS: { value: WaterFilter; label: string }[] = [
  { value: 'all', label: 'All water access' },
  { value: 'below50', label: 'Water < 50%' },
  { value: '50to80', label: 'Water 50–80%' },
  { value: 'above80', label: 'Water > 80%' },
];

interface DistrictsFiltersProps {
  filters: DistrictsFiltersState;
  onFiltersChange: (f: DistrictsFiltersState) => void;
  resultCount?: number;
  totalCount?: number;
}

export function DistrictsFilters({
  filters,
  onFiltersChange,
  resultCount,
  totalCount,
}: DistrictsFiltersProps) {
  const hasActiveFilters =
    filters.search.trim() !== '' || filters.literacy !== 'all' || filters.water !== 'all';

  const setSearch = (search: string) =>
    onFiltersChange({ ...filters, search });
  const setLiteracy = (literacy: LiteracyFilter) =>
    onFiltersChange({ ...filters, literacy });
  const setWater = (water: WaterFilter) =>
    onFiltersChange({ ...filters, water });

  const clearAll = () =>
    onFiltersChange({
      search: '',
      literacy: 'all',
      water: 'all',
    });

  return (
    <section
      className="mb-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
      aria-label="Filter districts"
    >
      <div className="flex flex-wrap items-center gap-3 gap-y-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden
          />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by district name..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#07406b] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#07406b]/20"
            aria-label="Search by district name"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="district-filter-literacy" className="sr-only">
            Filter by literacy rate
          </label>
          <select
            id="district-filter-literacy"
            value={filters.literacy}
            onChange={(e) => setLiteracy(e.target.value as LiteracyFilter)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#07406b] focus:outline-none focus:ring-2 focus:ring-[#07406b]/20"
          >
            {LITERACY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <label htmlFor="district-filter-water" className="sr-only">
            Filter by improved water access
          </label>
          <select
            id="district-filter-water"
            value={filters.water}
            onChange={(e) => setWater(e.target.value as WaterFilter)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#07406b] focus:outline-none focus:ring-2 focus:ring-[#07406b]/20"
          >
            {WATER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#07406b]/20"
          >
            <X className="h-4 w-4" aria-hidden />
            Clear filters
          </button>
        )}
        {resultCount !== undefined && totalCount !== undefined && (
          <span className="ml-auto text-[0.8125rem] text-slate-500">
            Showing {resultCount} of {totalCount} districts
          </span>
        )}
      </div>
    </section>
  );
}
