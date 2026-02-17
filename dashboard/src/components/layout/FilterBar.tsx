import { useMemo, useState, useRef, useEffect } from 'react';
import { useFilters } from '../../context/FilterContext';
import { ChevronDown, Filter, X } from 'lucide-react';

const triggerBase =
  'flex w-full flex-col items-start gap-1 border-none bg-white px-5 py-4 text-left cursor-pointer transition-colors hover:bg-indigo-500/10';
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

  const toggleYear = (y: number) => {
    setFilters((prev) => ({
      ...prev,
      years: prev.years.includes(y) ? prev.years.filter((x) => x !== y) : [...prev.years, y],
    }));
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
      years: [],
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
    filters.years.length > 0 ||
    filters.disorderTypes.length > 0 ||
    filters.eventTypes.length > 0 ||
    filters.locations.length > 0;

  const yearLabel =
    filters.years.length === 0
      ? 'All years'
      : filters.years.length === options.years.length
        ? 'All years'
        : `${filters.years.sort((a, b) => a - b).join(', ')}`;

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
      <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-b from-slate-50 to-slate-100/80 px-3 py-3 sm:px-5">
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
          label="Year"
          value={yearLabel}
        >
          <div className="flex flex-col overflow-y-auto max-h-60">
            {options.years.map((y) => (
              <button
                key={y}
                type="button"
                className={`${optionBase} ${filters.years.length === 0 || filters.years.includes(y) ? optionSelected : ''}`}
                onClick={() => toggleYear(y)}
              >
                {y}
              </button>
            ))}
          </div>
        </Group>
        <Group
          refEl={disorderRef}
          open={disorderOpen}
          setOpen={setDisorderOpen}
          label="Disorder type"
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
