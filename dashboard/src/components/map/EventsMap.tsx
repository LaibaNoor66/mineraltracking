import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, CircleMarker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import type { GeoJsonObject } from 'geojson';
import { useFilters } from '../../context/FilterContext';

import type { BaseMapId } from '../../types/map';
import { BASE_MAP_URL_RECORD } from '../../types/map';
import { BaseMapSelector } from './BaseMapSelector';

const BALOCHISTAN_BOUNDS: L.LatLngBoundsLiteral = [
  [24.9, 60.8],
  [32.5, 70.2],
];

function FitMapToPoints({ points }: { points: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 0) {
      map.fitBounds(BALOCHISTAN_BOUNDS, { padding: [24, 24], maxZoom: 6 });
      return;
    }
    const bounds = L.latLngBounds(points);
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 6, duration: 0.5 });
    }
  }, [map, points]);
  return null;
}

export function EventsMap() {
  const { displayEvents } = useFilters();
  const [boundaryGeoJson, setBoundaryGeoJson] = useState<GeoJsonObject | null>(null);
  const [baseMap, setBaseMap] = useState<BaseMapId>('google-terrain');

  useEffect(() => {
    fetch('/balochistan_boundary.geojson')
      .then((r) => r.json())
      .then(setBoundaryGeoJson)
      .catch(() => setBoundaryGeoJson(null));
  }, []);

  const eventsWithCoords = useMemo(
    () =>
      displayEvents.filter(
        (e) => Number.isFinite(e.latitude) && Number.isFinite(e.longitude)
      ),
    [displayEvents]
  );

  const groupedByPoint = useMemo(() => {
    const map = new Map<string, typeof eventsWithCoords>();
    for (const e of eventsWithCoords) {
      const key = `${e.latitude},${e.longitude}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(e);
    }
    return Array.from(map.entries()).map(([key, events]) => {
      const [lat, lng] = key.split(',').map(Number);
      return { lat, lng, events };
    });
  }, [eventsWithCoords]);

  const pointCoords = useMemo(
    () => groupedByPoint.map(({ lat, lng }) => [lat, lng] as [number, number]),
    [groupedByPoint]
  );

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <h3 className="mb-2 shrink-0 text-xl font-bold tracking-tight text-slate-900">
        Event Locations
      </h3>
      <div className="relative h-full min-h-0 w-full overflow-hidden rounded-[14px]">
        <BaseMapSelector current={baseMap} onChange={setBaseMap} />
        <MapContainer
          center={[28.5, 65.5]}
          zoom={6}
          className="h-full w-full border border-slate-200/90 shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-shadow hover:border-indigo-200 hover:shadow-[0_20px_50px_-15px_rgba(99,102,241,0.2)]"
          scrollWheelZoom
        >
          <TileLayer
            attribution={BASE_MAP_URL_RECORD[baseMap].attribution}
            url={BASE_MAP_URL_RECORD[baseMap].url}
          />
          {boundaryGeoJson && (
            <GeoJSON
              data={boundaryGeoJson}
              style={{ color: '#8ab84a', weight: 2.5, fill: false }}
            />
          )}
          <FitMapToPoints points={pointCoords} />
          {groupedByPoint.map(({ lat, lng, events }) => (
            <CircleMarker
              key={`${lat},${lng}`}
              center={[lat, lng]}
              radius={events.length > 1 ? 10 : 8}
              pathOptions={{
                color: '#ca8a04', // Dark Yellow/Gold
                weight: 2,
                fillColor: '#facc15', // Bright Yellow
                fillOpacity: 0.85,
                fill: true,
              }}
            >
              <Popup>
                <div className="min-w-[200px] max-w-[320px] max-h-[320px] overflow-y-auto text-sm leading-snug">
                  <strong className="sticky top-0 z-10 block bg-white pb-1">
                    {events[0].location || events[0].admin3 || '—'}
                  </strong>
                  {events.length > 1 && (
                    <span className="font-normal text-slate-500 text-[0.8125rem]">
                      {' '}({events.length} events)
                    </span>
                  )}
                  <ul className="mt-2 list-disc pl-5 space-y-1.5">
                    {events.map((e) => (
                      <li key={e.event_id_cnty}>
                        <strong>{e.event_type}</strong> · {e.event_date}
                        {e.fatalities > 0 && ` · ${e.fatalities} fatalities`}
                      </li>
                    ))}
                  </ul>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
        <div className="absolute bottom-4 right-4 z-[1000] rounded-lg border border-slate-200/90 bg-white/95 px-3 py-2.5 shadow-lg backdrop-blur-sm">
          <ul className="space-y-1.5 text-[0.8125rem]">
            <li className="flex items-center gap-2 font-bold text-slate-800">
              <span className="h-3 w-3 shrink-0 rounded-full border-2 border-yellow-700 bg-yellow-400" />
              Conflict Event
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
