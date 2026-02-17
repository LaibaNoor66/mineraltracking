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
    <div className="mb-6 grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
                transform: 'scale(1.1) translateY(-1rem)',
                boxShadow: '0 24px 48px -12px rgba(7, 64, 107, 0.35)',
              }
                : {}),
            }}
            className={`group animate-card-in relative overflow-visible rounded-[14px] border p-5 text-center opacity-0 shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 ease-out focus:outline focus:ring-2 focus:ring-[#07406b] focus:ring-offset-2 ${
              isExpanded
                ? 'z-10'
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
              className={`mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-300 ${iconBg[i]} ${isExpanded ? 'scale-110' : 'group-hover:scale-110'}`}
            >
              <Icon className="shrink-0" size={22} />
            </div>
            <div className="text-[1.85rem] font-extrabold tracking-tight text-slate-900">
              {value}
            </div>
            <div className="mt-1.5 text-[0.7rem] font-semibold uppercase tracking-wider text-slate-500">
              {label}
            </div>
            {isExpanded ? (
              <div className="mt-4 rounded-lg bg-[#07406b]/15 p-3 text-left">
                <p className="text-sm font-medium leading-relaxed text-slate-700">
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
