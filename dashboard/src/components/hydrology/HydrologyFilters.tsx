import type { HydrologyCategory } from '../../types/hydrology';

export type CategoryFilterValue = HydrologyCategory | 'All' | 'Reko Diq';

const CATEGORY_OPTIONS: { value: CategoryFilterValue; label: string }[] = [
  { value: 'All', label: 'All' },
  { value: 'Community', label: 'Community water' },
  { value: 'Security', label: 'Security / government' },
  { value: 'Mining', label: 'Mining / industrial' },
  { value: 'Reko Diq', label: 'Reko Diq lease boundary' },
];

interface HydrologyFiltersProps {
  category: CategoryFilterValue;
  onCategoryChange: (value: CategoryFilterValue) => void;
  resultCount?: number;
}

function FilterPills<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</span>
      <div className="flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-slate-50/50 p-1">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
              value === opt.value
                ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200'
                : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function HydrologyFilters({
  category,
  onCategoryChange,
  resultCount,
}: HydrologyFiltersProps) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2.5 rounded-lg border border-slate-200/90 bg-white px-3 py-3 shadow-sm sm:mb-6 sm:gap-x-8 sm:gap-y-3 sm:rounded-xl sm:px-5 sm:py-4">
      <FilterPills
        label="Category"
        options={CATEGORY_OPTIONS}
        value={category}
        onChange={onCategoryChange}
      />
      {resultCount !== undefined && (
        <span className="ml-auto text-sm text-slate-500">
          <strong className="font-semibold text-slate-700">{resultCount}</strong> water point{resultCount !== 1 ? 's' : ''}
        </span>
      )}
    </div>
  );
}
