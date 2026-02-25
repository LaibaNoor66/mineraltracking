import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { AcledEvent } from '../types/acled';

export interface Filters {
  startYear: number | null;
  endYear: number | null;
  disorderTypes: string[];
  eventTypes: string[];
  locations: string[];
}

interface FilterContextValue {
  filters: Filters;
  setFilters: (f: Filters | ((prev: Filters) => Filters)) => void;
  search: string;
  setSearch: (s: string) => void;
  filteredEvents: AcledEvent[];
  displayEvents: AcledEvent[];
  allEvents: AcledEvent[];
}

const FilterContext = createContext<FilterContextValue | null>(null);

function applyFilters(events: AcledEvent[], filters: Filters): AcledEvent[] {
  return events.filter((e) => {
    if (filters.startYear !== null && e.year < filters.startYear) return false;
    if (filters.endYear !== null && e.year > filters.endYear) return false;
    if (filters.disorderTypes.length && !filters.disorderTypes.includes(e.disorder_type)) return false;
    if (filters.eventTypes.length && !filters.eventTypes.includes(e.event_type)) return false;
    const loc = e.location?.trim() || '';
    if (filters.locations.length && !filters.locations.includes(loc)) return false;
    return true;
  });
}

export function FilterProvider({
  children,
  events,
}: {
  children: ReactNode;
  events: AcledEvent[];
}) {
  const [filters, setFilters] = useState<Filters>({
    startYear: null,
    endYear: null,
    disorderTypes: [],
    eventTypes: [],
    locations: [],
  });
  const [search, setSearch] = useState('');

  const filteredEvents = useMemo(() => applyFilters(events, filters), [events, filters]);

  const displayEvents = useMemo(() => {
    if (!search.trim()) return filteredEvents;
    const q = search.toLowerCase();
    return filteredEvents.filter(
      (e) =>
        e.notes?.toLowerCase().includes(q) ||
        e.actor1?.toLowerCase().includes(q) ||
        e.location?.toLowerCase().includes(q) ||
        e.admin3?.toLowerCase().includes(q) ||
        e.event_type?.toLowerCase().includes(q)
    );
  }, [filteredEvents, search]);

  const value = useMemo<FilterContextValue>(
    () => ({
      filters,
      setFilters,
      search,
      setSearch,
      filteredEvents,
      displayEvents,
      allEvents: events,
    }),
    [filters, search, filteredEvents, displayEvents, events]
  );

  return <FilterContext.Provider value={value}>{children}</FilterContext.Provider>;
}

export function useFilters() {
  const ctx = useContext(FilterContext);
  if (!ctx) throw new Error('useFilters must be used within FilterProvider');
  return ctx;
}
