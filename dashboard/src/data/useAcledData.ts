import { useState, useEffect } from 'react';
import Papa from 'papaparse';
import type { AcledEvent } from '../types/acled';

const CSV_URL = '/ACLED_Chaghai_District.csv';

function parseRow(row: Record<string, string>): AcledEvent {
  const num = (s: string) => {
    const n = parseFloat(s);
    return Number.isFinite(n) ? n : 0;
  };
  return {
    event_id_cnty: row.event_id_cnty ?? '',
    event_date: row.event_date ?? '',
    year: num(row.year) || new Date().getFullYear(),
    time_precision: row.time_precision ?? '',
    disorder_type: row.disorder_type ?? '',
    event_type: row.event_type ?? '',
    sub_event_type: row.sub_event_type ?? '',
    actor1: row.actor1 ?? '',
    assoc_actor_1: row.assoc_actor_1 ?? '',
    inter1: row.inter1 ?? '',
    actor2: row.actor2 ?? '',
    assoc_actor_2: row.assoc_actor_2 ?? '',
    inter2: row.inter2 ?? '',
    interaction: row.interaction ?? '',
    civilian_targeting: row.civilian_targeting ?? '',
    iso: row.iso ?? '',
    region: row.region ?? '',
    country: row.country ?? '',
    admin1: row.admin1 ?? '',
    admin2: row.admin2 ?? '',
    admin3: row.admin3 ?? '',
    location: row.location ?? '',
    latitude: num(row.latitude),
    longitude: num(row.longitude),
    geo_precision: row.geo_precision ?? '',
    source: row.source ?? '',
    source_scale: row.source_scale ?? '',
    notes: row.notes ?? '',
    fatalities: num(row.fatalities),
    tags: row.tags ?? '',
    timestamp: row.timestamp ?? '',
    population_best: row.population_best ?? '',
  };
}

export function useAcledData() {
  const [events, setEvents] = useState<AcledEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(CSV_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load data: ${res.status}`);
        return res.text();
      })
      .then((text) => {
        const parsed = Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true });
        const data = (parsed.data ?? []).map(parseRow).filter((e) => e.event_id_cnty);
        setEvents(data);
      })
      .catch((err) => setError(err instanceof Error ? err : new Error(String(err))))
      .finally(() => setLoading(false));
  }, []);

  return { events, loading, error };
}
