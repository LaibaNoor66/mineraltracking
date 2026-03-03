import { useMemo, useState } from 'react';
import { useFilters } from '../../context/FilterContext';
import { Activity, AlertTriangle, MapPin, Target } from 'lucide-react';

const DETAILS: Record<string, string> = {
  'Total events': 'Number of conflict or disorder events in the selected filters (ACLED data).',
  'Total fatalities': 'Sum of reported fatalities across all displayed events.',
  'Civilian targeting': 'Count of events where civilian targeting was reported.',
  'Unique locations': 'Number of distinct locations (admin3 or location name) where events occurred.',
};

const iconBg = [
  'bg-gradient-to-br from-[#07406b]/20 to-[#07406b]/10 text-[#07406b]',
  'bg-gradient-to-br from-red-500/20 to-red-500/10 text-red-500',
  'bg-gradient-to-br from-amber-500/20 to-amber-500/10 text-amber-500',
  'bg-gradient-to-br from-[#07406b]/20 to-[#07406b]/10 text-[#052d4d]',
];

export function KpiCards() {
  const { displayEvents } = useFilters();
  const [expanded, setExpanded] = useState<string | null>(null);

  const kpis = useMemo(() => {
    const totalEvents = displayEvents.length;
    const totalFatalities = displayEvents.reduce((s, e) => s + (e.fatalities || 0), 0);
    const civilianTargeting = displayEvents.filter((e) => e.civilian_targeting?.trim()).length;
    const uniqueLocations = new Set(
      displayEvents.map((e) => (e.location || e.admin3 || '').trim()).filter(Boolean)
    ).size;

    return [
      { label: 'Total events', value: totalEvents, icon: Activity },
      { label: 'Total fatalities', value: totalFatalities, icon: AlertTriangle },
      { label: 'Civilian targeting', value: civilianTargeting, icon: Target },
      { label: 'Unique locations', value: uniqueLocations, icon: MapPin },
    ];
  }, [displayEvents]);

  return (
    <div className="mb-4 grid grid-cols-2 gap-2 sm:mb-6 sm:gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
            className={`group animate-card-in relative overflow-visible rounded-[10px] border p-3 text-center opacity-0 shadow-[0_2px_6px_rgba(0,0,0,0.04)] transition-all duration-300 ease-out focus:outline focus:ring-2 focus:ring-[#07406b] focus:ring-offset-2 sm:rounded-[14px] sm:p-5 sm:shadow-[0_2px_8px_rgba(0,0,0,0.04)] ${
              isExpanded
                ? 'z-10 scale-[1.02] -translate-y-0.5 sm:scale-[1.1] sm:-translate-y-4'
                : 'border-slate-200/90 bg-white hover:-translate-y-2 hover:scale-[1.03] hover:border-[#07406b]/50 hover:shadow-[0_24px_48px_-12px_rgba(7,64,107,0.25)] active:scale-[0.99]'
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
