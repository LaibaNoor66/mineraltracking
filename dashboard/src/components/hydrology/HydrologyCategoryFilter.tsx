import type { HydrologyCategory } from '../../types/hydrology';

export type CategoryFilterValue = HydrologyCategory | 'All';

const OPTIONS: { value: CategoryFilterValue; label: string }[] = [
  { value: 'All', label: 'All' },
  { value: 'Community', label: 'Community' },
  { value: 'Security', label: 'Security' },
  { value: 'Mining', label: 'Mining' },
];

interface HydrologyCategoryFilterProps {
  value: CategoryFilterValue;
  onChange: (value: CategoryFilterValue) => void;
}

export function HydrologyCategoryFilter({ value, onChange }: HydrologyCategoryFilterProps) {
  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      <span className="text-[0.75rem] font-semibold uppercase tracking-wider text-slate-500">
        Category
      </span>
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
        {OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              value === opt.value
                ? 'bg-indigo-500 text-white shadow'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
