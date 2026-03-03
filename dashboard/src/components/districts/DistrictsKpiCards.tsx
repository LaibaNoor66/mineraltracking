import { useMemo, useState } from 'react';
import type { District } from '../../types/district';
import { MapPin, Users, BookOpen, Building2, Droplets } from 'lucide-react';

const DETAILS: Record<string, string> = {
  'Districts': 'Number of districts in Balochistan with profile data (population, literacy, health, water access).',
  'Total population': 'Sum of total population across all districts in the dataset.',
  'Avg. literacy (%)': 'Average literacy rate (overall) across districts with available data.',
  'Hospital beds': 'Total count of hospital beds reported across districts.',
  'Improved water (avg %)': 'Average percentage of population with access to improved drinking water sources.',
};

const iconBg = [
  'bg-gradient-to-br from-[#07406b]/20 to-[#07406b]/10 text-[#052d4d]',
  'bg-gradient-to-br from-emerald-500/20 to-emerald-500/10 text-emerald-500',
  'bg-gradient-to-br from-amber-500/20 to-amber-500/10 text-amber-500',
  'bg-gradient-to-br from-violet-500/20 to-violet-500/10 text-violet-500',
  'bg-gradient-to-br from-[#07406b]/20 to-[#07406b]/10 text-[#052d4d]',
];

function formatNum(n: number): string {
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(0)}k`;
  return String(n);
}

interface DistrictsKpiCardsProps {
  districts: District[];
}

export function DistrictsKpiCards({ districts }: DistrictsKpiCardsProps) {
  const [expanded, setExpanded] = useState<string | null>(null);

  const kpis = useMemo(() => {
    const withPop = districts.filter((d) => d.total_population != null && d.total_population > 0);
    const totalPopulation = withPop.reduce((s, d) => s + (d.total_population ?? 0), 0);
    const literacyRates = withPop
      .map((d) => d.literacy_rate_overall)
      .filter((v): v is number => v != null);
    const avgLiteracy =
      literacyRates.length > 0
        ? literacyRates.reduce((a, b) => a + b, 0) / literacyRates.length
        : null;
    const totalBeds = districts.reduce((s, d) => s + (d.hospital_beds ?? 0), 0);
    const withWater = districts
      .filter((d) => d.improved_drinking_water != null)
      .map((d) => d.improved_drinking_water!);
    const avgWater =
      withWater.length > 0 ? withWater.reduce((a, b) => a + b, 0) / withWater.length : null;

    return [
      { label: 'Districts', value: districts.length, icon: MapPin },
      { label: 'Total population', value: formatNum(totalPopulation), icon: Users },
      {
        label: 'Avg. literacy (%)',
        value: avgLiteracy != null ? avgLiteracy.toFixed(1) + '%' : '—',
        icon: BookOpen,
      },
      {
        label: 'Hospital beds',
        value: totalBeds,
        icon: Building2,
      },
      {
        label: 'Improved water (avg %)',
        value: avgWater != null ? avgWater.toFixed(1) + '%' : '—',
        icon: Droplets,
      },
    ];
  }, [districts]);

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
