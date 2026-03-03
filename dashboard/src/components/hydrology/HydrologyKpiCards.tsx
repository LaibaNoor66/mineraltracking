import { useMemo, useState } from 'react';
import type { HydrologyRecord } from '../../types/hydrology';
import { Droplets, MapPin, CheckCircle, AlertCircle, Layers } from 'lucide-react';

const DETAILS: Record<string, string> = {
  'Water points': 'Total number of water points recorded in the HBP survey (2023) across Balochistan, including community, security, and mining sources.',
  'Settlements': 'Number of unique settlements or locations where water points are documented.',
  'Operational': 'Water points currently reported as functional and in use.',
  'Non-operational': 'Water points that are not functional or whose status is otherwise recorded as non-operational.',
  'Point types': 'Number of distinct types of water sources (e.g. wells, hand pumps, springs) in the dataset.',
};

const iconBg = [
  'bg-gradient-to-br from-indigo-500/20 to-violet-500/10 text-indigo-600',
  'bg-gradient-to-br from-violet-500/20 to-indigo-500/10 text-violet-600',
  'bg-gradient-to-br from-emerald-500/20 to-emerald-500/10 text-emerald-600',
  'bg-gradient-to-br from-amber-500/20 to-amber-500/10 text-amber-600',
  'bg-gradient-to-br from-violet-500/20 to-violet-500/10 text-violet-600',
];

interface HydrologyKpiCardsProps {
  records: HydrologyRecord[];
}

export function HydrologyKpiCards({ records }: HydrologyKpiCardsProps) {
  const [expanded, setExpanded] = useState<string | null>(null);

  const kpis = useMemo(() => {
    const functional = records.filter((r) => r.Status.toLowerCase() === 'functional').length;
    const nonFunctional = records.filter((r) => r.Status.toLowerCase() !== 'functional' && r.Status.trim() !== '').length;
    const settlements = new Set(records.map((r) => r['Settlement Name']).filter(Boolean)).size;
    const types = new Set(records.map((r) => r['Type of Water Source']).filter(Boolean)).size;

    return [
      { label: 'Water points', value: records.length, icon: Droplets },
      { label: 'Settlements', value: settlements, icon: MapPin },
      { label: 'Operational', value: functional, icon: CheckCircle },
      { label: 'Non-operational', value: nonFunctional, icon: AlertCircle },
      { label: 'Point types', value: types, icon: Layers },
    ];
  }, [records]);

  return (
    <div className="mb-4 grid grid-cols-2 gap-2 sm:mb-6 sm:gap-5 sm:grid-cols-2 lg:grid-cols-5">
      {kpis.map(({ label, value, icon: Icon }, i) => {
        const isExpanded = expanded === label;
        return (
          <button
            key={label}
            type="button"
            onMouseEnter={() => setExpanded(label)}
            onMouseLeave={() => setExpanded(null)}
            style={{
              animationDelay: `${i * 70}ms`,
              ...(isExpanded
                ? {
                    backgroundColor: '#eff6ff',
                    borderColor: '#07406b',
                    boxShadow: '0 24px 48px -12px rgba(7, 64, 107, 0.35)',
                  }
                : {}),
            }}
            className={`group animate-card-in relative overflow-visible rounded-[10px] border p-3 text-center opacity-0 shadow-sm transition-all duration-300 ease-out focus:outline focus:ring-2 focus:ring-[#07406b] focus:ring-offset-2 sm:rounded-xl sm:p-5 ${
              isExpanded
                ? 'z-10 scale-[1.02] -translate-y-0.5 sm:scale-[1.1] sm:-translate-y-4'
                : 'border-slate-200/90 bg-white hover:-translate-y-2 hover:scale-[1.03] hover:border-[#07406b]/50 hover:shadow-[0_24px_48px_-12px_rgba(7,64,107,0.2)] active:scale-[0.99]'
            }`}
          >
            <div
              className={`absolute left-0 top-0 h-full rounded-l-md bg-gradient-to-b from-[#07406b] to-[#0e5a8c] transition-all duration-300 ${
                isExpanded ? 'w-1.5' : 'w-1 group-hover:w-1.5'
              }`}
              aria-hidden
            />
            <div
              className={`mb-1.5 inline-flex h-9 w-9 items-center justify-center rounded-lg transition-transform duration-300 sm:mb-3 sm:h-12 sm:w-12 sm:rounded-xl ${iconBg[i]} ${isExpanded ? 'scale-110' : 'group-hover:scale-110'}`}
            >
              <Icon className="h-4 w-4 shrink-0 sm:h-[22px] sm:w-[22px]" aria-hidden />
            </div>
            <div className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-[1.85rem]">
              {value}
            </div>
            <div className="mt-0.5 text-[0.6rem] font-semibold uppercase tracking-wider text-slate-500 sm:mt-1.5 sm:text-[0.7rem]">
              {label}
            </div>
            {isExpanded ? (
              <div className="mt-2 rounded-lg bg-[#07406b]/15 p-2 text-left sm:mt-4 sm:p-3">
                <p className="text-xs font-medium leading-relaxed text-slate-700 sm:text-sm">
                  {DETAILS[label] ?? `Summary for ${label}.`}
                </p>
              </div>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
