import type { AcledEvent } from '../types/acled';

export function eventsByYear(events: AcledEvent[]): { year: number; count: number }[] {
  const byYear = new Map<number, number>();
  events.forEach((e) => {
    const n = byYear.get(e.year) ?? 0;
    byYear.set(e.year, n + 1);
  });
  return Array.from(byYear.entries())
    .map(([year, count]) => ({ year, count }))
    .sort((a, b) => a.year - b.year);
}

export function eventsByMonth(events: AcledEvent[]): { monthKey: string; count: number }[] {
  const byMonth = new Map<string, number>();
  events.forEach((e) => {
    const d = e.event_date.split('/');
    const monthKey = d.length >= 2 ? `${e.year}-${d[0].padStart(2, '0')}` : `${e.year}-01`;
    byMonth.set(monthKey, (byMonth.get(monthKey) ?? 0) + 1);
  });
  return Array.from(byMonth.entries())
    .map(([monthKey, count]) => ({ monthKey, count }))
    .sort((a, b) => a.monthKey.localeCompare(b.monthKey));
}

export function fatalitiesByYear(events: AcledEvent[]): { year: number; fatalities: number }[] {
  const byYear = new Map<number, number>();
  events.forEach((e) => {
    const f = Number.isFinite(e.fatalities) ? e.fatalities : 0;
    byYear.set(e.year, (byYear.get(e.year) ?? 0) + f);
  });
  return Array.from(byYear.entries())
    .map(([year, fatalities]) => ({ year, fatalities }))
    .sort((a, b) => a.year - b.year);
}

export function countByDisorderType(events: AcledEvent[]): { type: string; count: number }[] {
  const map = new Map<string, number>();
  events.forEach((e) => {
    const t = e.disorder_type || 'Unknown';
    map.set(t, (map.get(t) ?? 0) + 1);
  });
  return Array.from(map.entries()).map(([type, count]) => ({ type, count }));
}

export function countByEventType(events: AcledEvent[]): { type: string; count: number }[] {
  const map = new Map<string, number>();
  events.forEach((e) => {
    const t = e.event_type || 'Unknown';
    map.set(t, (map.get(t) ?? 0) + 1);
  });
  return Array.from(map.entries())
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count);
}

export function countBySubEventType(events: AcledEvent[], topN = 12): { type: string; count: number }[] {
  const map = new Map<string, number>();
  events.forEach((e) => {
    const t = e.sub_event_type || 'Unknown';
    map.set(t, (map.get(t) ?? 0) + 1);
  });
  const arr = Array.from(map.entries())
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count);
  if (arr.length <= topN) return arr;
  const top = arr.slice(0, topN);
  const otherCount = arr.slice(topN).reduce((s, x) => s + x.count, 0);
  if (otherCount > 0) top.push({ type: 'Other', count: otherCount });
  return top;
}

export function countByActor1(events: AcledEvent[], topN = 12): { actor: string; count: number }[] {
  const map = new Map<string, number>();
  events.forEach((e) => {
    const a = e.actor1?.trim() || 'Unidentified';
    map.set(a, (map.get(a) ?? 0) + 1);
  });
  const arr = Array.from(map.entries())
    .map(([actor, count]) => ({ actor, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, topN);
  return arr;
}

export function countByLocation(events: AcledEvent[]): { location: string; count: number }[] {
  const map = new Map<string, number>();
  events.forEach((e) => {
    const loc = e.admin3?.trim() || e.location?.trim() || 'Unknown';
    map.set(loc, (map.get(loc) ?? 0) + 1);
  });
  return Array.from(map.entries())
    .map(([location, count]) => ({ location, count }))
    .sort((a, b) => b.count - a.count);
}
