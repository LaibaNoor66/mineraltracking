import { useMemo, useState, useRef, useEffect } from 'react';
import { useFilters } from '../../context/FilterContext';
import { ChevronDown, Filter, X } from 'lucide-react';

const triggerBase =
  'flex w-full flex-col items-start gap-1 border-none bg-white px-3 py-3 text-left cursor-pointer transition-colors hover:bg-indigo-500/10 sm:px-5 sm:py-4';
const triggerOpen = 'bg-indigo-500/10';
const dropdownClass =
  'absolute left-0 right-0 top-full z-[100] mt-1 max-h-[280px] flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white p-4 shadow-xl';
const optionBase =
  'w-full border-b border-slate-100 px-3 py-2.5 text-left text-sm font-medium text-slate-800 cursor-pointer transition-colors hover:bg-slate-50 last:border-0';
const optionSelected = 'bg-slate-100 hover:bg-slate-200';

export function FilterBar() {
  const { allEvents, filters, setFilters } = useFilters();
  const [yearOpen, setYearOpen] = useState(false);
  const [disorderOpen, setDisorderOpen] = useState(false);
  const [eventTypeOpen, setEventTypeOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const yearRef = useRef<HTMLDivElement>(null);
  const disorderRef = useRef<HTMLDivElement>(null);
  const eventTypeRef = useRef<HTMLDivElement>(null);
  const locationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (yearRef.current?.contains(target)) return;
      if (disorderRef.current?.contains(target)) return;
      if (eventTypeRef.current?.contains(target)) return;
      if (locationRef.current?.contains(target)) return;
      setYearOpen(false);
      setDisorderOpen(false);
      setEventTypeOpen(false);
      setLocationOpen(false);
    }
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const options = useMemo(() => {
    const years = [...new Set(allEvents.map((e) => e.year))].sort((a, b) => a - b);
    const disorderTypes = [...new Set(allEvents.map((e) => e.disorder_type).filter(Boolean))].sort();
    const eventTypes = [...new Set(allEvents.map((e) => e.event_type).filter(Boolean))].sort();
    const locations = [...new Set(allEvents.map((e) => e.location?.trim()).filter(Boolean))].sort();
    return { years, disorderTypes, eventTypes, locations };
  }, [allEvents]);

  const handleYearSelect = (y: number) => {
    setFilters((prev) => {
      // If no start year, or already have a full range, start a new single-year selection
      if (prev.startYear === null || (prev.startYear !== null && prev.endYear !== null && prev.startYear !== prev.endYear)) {
        return { ...prev, startYear: y, endYear: y };
      }
      
      // If we have a single year selected, make this the second point of the range
      const start = Math.min(prev.startYear, y);
      const end = Math.max(prev.startYear, y);
      return { ...prev, startYear: start, endYear: end };
    });
  };

  const setQuickRange = (start: number | null, end: number | null) => {
    setFilters(prev => ({ ...prev, startYear: start, endYear: end }));
  };

  const toggleDisorder = (t: string) => {
    setFilters((prev) => ({
      ...prev,
      disorderTypes: prev.disorderTypes.includes(t)
        ? prev.disorderTypes.filter((x) => x !== t)
        : [...prev.disorderTypes, t],
    }));
  };
  const toggleEventType = (t: string) => {
    setFilters((prev) => ({
      ...prev,
      eventTypes: prev.eventTypes.includes(t)
        ? prev.eventTypes.filter((x) => x !== t)
        : [...prev.eventTypes, t],
    }));
  };
  const toggleLocation = (loc: string) => {
    setFilters((prev) => ({
      ...prev,
      locations: prev.locations.includes(loc)
        ? prev.locations.filter((x) => x !== loc)
        : [...prev.locations, loc],
    }));
  };

  const clearAll = () => {
    setFilters({
      startYear: null,
      endYear: null,
      disorderTypes: [],
      eventTypes: [],
      locations: [],
    });
    setYearOpen(false);
    setDisorderOpen(false);
    setEventTypeOpen(false);
    setLocationOpen(false);
  };

  const hasActiveFilters =
    filters.startYear !== null ||
    filters.endYear !== null ||
    filters.disorderTypes.length > 0 ||
    filters.eventTypes.length > 0 ||
    filters.locations.length > 0;

  const yearLabel = useMemo(() => {
    const minYear = options.years[0];
    const maxYear = options.years[options.years.length - 1];
    
    if (filters.startYear === null && filters.endYear === null) return 'All Time';
    
    const start = filters.startYear ?? minYear;
    const end = filters.endYear ?? maxYear;
    
    if (start === end) return `${start}`;
    if (start === minYear && end === maxYear) return 'All Time';
    return `${start} — ${end}`;
  }, [filters.startYear, filters.endYear, options.years]);

  const disorderLabel =
    filters.disorderTypes.length === 0
      ? 'All types'
      : filters.disorderTypes.length === options.disorderTypes.length
        ? 'All types'
        : filters.disorderTypes.length === 1
          ? filters.disorderTypes[0]
          : `${filters.disorderTypes.length} selected`;

  const eventTypeLabel =
    filters.eventTypes.length === 0
      ? 'All events'
      : filters.eventTypes.length === options.eventTypes.length
        ? 'All events'
        : filters.eventTypes.length === 1
          ? filters.eventTypes[0]
          : `${filters.eventTypes.length} selected`;

  const locationLabel =
    filters.locations.length === 0
      ? 'All locations'
      : filters.locations.length === options.locations.length
        ? 'All locations'
        : filters.locations.length === 1
          ? filters.locations[0]
          : `${filters.locations.length} selected`;

  const Group = ({
    refEl,
    open,
    setOpen,
    label,
    value,
    children,
  }: {
    refEl: React.RefObject<HTMLDivElement | null>;
    open: boolean;
    setOpen: (v: boolean) => void;
    label: string;
    value: string;
    children: React.ReactNode;
  }) => (
    <div className="relative border-b border-slate-200 last:border-b-0 lg:border-b-0 lg:border-r lg:last:border-r-0" ref={refEl}>
      <button
        type="button"
        className={`${triggerBase} ${open ? triggerOpen : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          setOpen(!open);
        }}
        aria-expanded={open}
      >
        <span className="text-[0.7rem] font-bold uppercase tracking-wider text-slate-500">
          {label}
        </span>
        <span className="flex w-full min-w-0 items-center gap-2">
          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-900">
            {value}
          </span>
          <ChevronDown
            className={`shrink-0 transition-transform ${open ? 'rotate-180 text-indigo-500' : ''}`}
            size={16}
          />
        </span>
      </button>
      {open && <div className={dropdownClass}>{children}</div>}
    </div>
  );

  return (
    <div className="mb-6 overflow-visible rounded-[14px] border border-slate-200/90 bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-shadow hover:border-indigo-200 hover:shadow-[0_20px_50px_-15px_rgba(99,102,241,0.2)]">
      <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-b from-slate-50 to-slate-100/80 px-3 py-2.5 sm:px-5 sm:py-3">
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-500">
          <Filter size={18} className="text-indigo-500" />
          Filters
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold text-slate-500 transition-colors hover:bg-red-500/10 hover:text-red-500"
            onClick={clearAll}
          >
            <X size={14} />
            Clear all
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Group
          refEl={yearRef}
          open={yearOpen}
          setOpen={setYearOpen}
          label="Time Period"
          value={yearLabel}
        >
          <div className="flex w-[320px] flex-col gap-5 p-1 animate-in fade-in slide-in-from-top-2 duration-200">
            {/* Quick Select Buttons */}
            <div>
              <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-400">Quick Ranges</span>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'All Time', range: [null, null] },
                  { label: 'Last 10Y', range: [2015, 2024] },
                  { label: '2020s', range: [2020, 2024] },
                  { label: '2010s', range: [2010, 2019] },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setQuickRange(preset.range[0] as any, preset.range[1] as any)}
                    className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-600 transition-all hover:bg-indigo-600 hover:text-white"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Range Grid */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Select Range</span>
                <span className="text-[10px] italic text-indigo-500 font-medium">Click start, then end year</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {options.years.map((y) => {
                  const isStart = filters.startYear === y;
                  const isEnd = filters.endYear === y;
                  const isInRange = filters.startYear !== null && filters.endYear !== null && y > filters.startYear && y < filters.endYear;
                  
                  return (
                    <button
                      key={y}
                      type="button"
                      onClick={() => handleYearSelect(y)}
                      className={`relative flex h-10 items-center justify-center rounded-lg text-xs font-bold transition-all
                        ${isStart || isEnd 
                          ? 'z-10 bg-indigo-600 text-white shadow-lg scale-105' 
                          : isInRange 
                            ? 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100' 
                            : 'bg-white text-slate-600 border border-slate-100 hover:border-indigo-200 hover:bg-slate-50'
                        }`}
                    >
                      {y}
                      {isStart && filters.startYear !== filters.endYear && (
                        <div className="absolute -right-1 z-[-1] h-10 w-4 bg-indigo-50" />
                      )}
                      {isEnd && filters.startYear !== filters.endYear && (
                        <div className="absolute -left-1 z-[-1] h-10 w-4 bg-indigo-50" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
            
            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
              <div className="text-[11px] text-slate-400">
                Selected: <span className="font-bold text-indigo-600">{yearLabel}</span>
              </div>
              <button 
                onClick={() => setQuickRange(null, null)}
                className="text-[11px] font-bold text-slate-400 hover:text-red-500"
              >
                Reset
              </button>
            </div>
          </div>
        </Group>
        <Group
          refEl={disorderRef}
          open={disorderOpen}
          setOpen={setDisorderOpen}
          label="Disorder Type"
          value={disorderLabel}
        >
          <div className="flex flex-col max-h-60 overflow-y-auto">
            {options.disorderTypes.map((t) => (
              <button
                key={t}
                type="button"
                className={`${optionBase} ${filters.disorderTypes.length === 0 || filters.disorderTypes.includes(t) ? optionSelected : ''}`}
                onClick={() => toggleDisorder(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </Group>
        <Group
          refEl={eventTypeRef}
          open={eventTypeOpen}
          setOpen={setEventTypeOpen}
          label="Event type"
          value={eventTypeLabel}
        >
          <div className="flex max-h-60 flex-col overflow-y-auto pr-1">
            {options.eventTypes.map((t) => (
              <button
                key={t}
                type="button"
                className={`${optionBase} ${filters.eventTypes.length === 0 || filters.eventTypes.includes(t) ? optionSelected : ''}`}
                onClick={() => toggleEventType(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </Group>
        <Group
          refEl={locationRef}
          open={locationOpen}
          setOpen={setLocationOpen}
          label="Location"
          value={locationLabel}
        >
          <div className="flex max-h-60 flex-col overflow-y-auto pr-1">
            {options.locations.map((loc) => (
              <button
                key={loc}
                type="button"
                className={`${optionBase} ${filters.locations.length === 0 || filters.locations.includes(loc) ? optionSelected : ''}`}
                onClick={() => toggleLocation(loc)}
              >
                {loc}
              </button>
            ))}
          </div>
        </Group>
      </div>
    </div>
  );
}
