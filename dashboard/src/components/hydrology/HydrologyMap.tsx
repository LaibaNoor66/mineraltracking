import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, CircleMarker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import type { GeoJsonObject } from 'geojson';
import type { HydrologyRecord } from '../../types/hydrology';
import type { MiningLeaseCoordinate } from '../../data/useRekoDiqData';

const BALOCHISTAN_BOUNDS: L.LatLngBoundsLiteral = [
  [24.9, 60.8],
  [32.5, 70.2],
];

const CATEGORY_COLORS: Record<string, { color: string; fill: string }> = {
  Community: { color: '#0891b2', fill: '#22d3ee' },
  Security: { color: '#0284c7', fill: '#38bdf8' },
  Mining: { color: '#d97706', fill: '#fbbf24' },
  Other: { color: '#64748b', fill: '#94a3b8' },
};

const MINING_LEASE_STYLE = { color: '#b91c1c', fill: '#ef4444', fillOpacity: 0.9 };

/** Fits the map so the whole Balochistan boundary is visible. */
function FitMapToBalochistan() {
  const map = useMap();
  useEffect(() => {
    map.fitBounds(BALOCHISTAN_BOUNDS, { padding: [24, 24], maxZoom: 10, duration: 0.5 });
  }, [map]);
  return null;
}

interface HydrologyMapProps {
  records: HydrologyRecord[];
  miningLeaseCoordinates?: MiningLeaseCoordinate[];
}

export function HydrologyMap({ records, miningLeaseCoordinates = [] }: HydrologyMapProps) {
  const [boundaryGeoJson, setBoundaryGeoJson] = useState<GeoJsonObject | null>(null);

  useEffect(() => {
    fetch('/balochistan_boundary.geojson')
      .then((r) => r.json())
      .then(setBoundaryGeoJson)
      .catch(() => setBoundaryGeoJson(null));
  }, []);

  const pointsWithCoords = useMemo(
    () =>
      records.filter(
        (r) =>
          r.Latitude != null &&
          r.Longitude != null &&
          Number.isFinite(r.Latitude) &&
          Number.isFinite(r.Longitude)
      ),
    [records]
  );

  const leasePointsWithCoords = useMemo(
    () =>
      miningLeaseCoordinates.filter(
        (c) =>
          c.Latitude != null &&
          c.Longitude != null &&
          Number.isFinite(c.Latitude) &&
          Number.isFinite(c.Longitude)
      ),
    [miningLeaseCoordinates]
  );

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="mb-2 shrink-0">
        <h3 className="text-xl font-bold tracking-tight text-slate-900">
          Water points & lease boundary
        </h3>
      </div>
      <div className="relative min-h-[280px] min-w-0 flex-1 overflow-hidden rounded-[14px] border border-slate-200/90 shadow-[0_2px_8px_rgba(0,0,0,0.04)] sm:min-h-[360px]">
        <MapContainer
          center={[28.5, 65.5]}
          zoom={6}
          className="h-full w-full min-h-0 rounded-[14px]"
          scrollWheelZoom
          maxBounds={BALOCHISTAN_BOUNDS}
          maxBoundsViscosity={1}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {boundaryGeoJson && (
            <GeoJSON
              data={boundaryGeoJson}
              style={{ color: '#8ab84a', weight: 2.5, fill: false }}
            />
          )}
          <FitMapToBalochistan />
          {leasePointsWithCoords.map((c, i) => (
            <CircleMarker
              key={`lease-${c['Permit No.']}-${c['Point No.']}-${i}`}
              center={[c.Latitude!, c.Longitude!]}
              radius={6}
              pathOptions={{
                color: MINING_LEASE_STYLE.color,
                weight: 2,
                fillColor: MINING_LEASE_STYLE.fill,
                fillOpacity: MINING_LEASE_STYLE.fillOpacity,
              }}
            >
              <Popup>
                <div className="min-w-[180px] text-sm">
                  <span className="inline-block rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">
                    Reko Diq lease boundary
                  </span>
                  <div className="mt-2 font-semibold text-slate-900">{c['Permit No.']}</div>
                  {c['Point No.'] != null && <div className="mt-0.5 text-slate-600">Point {c['Point No.']}</div>}
                  <div className="mt-1 text-[0.75rem] text-slate-500">
                    {c.Latitude?.toFixed(5)}, {c.Longitude?.toFixed(5)}
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          ))}
          {pointsWithCoords.map((r, i) => {
            const style = CATEGORY_COLORS[r.category] ?? CATEGORY_COLORS.Other;
            return (
              <CircleMarker
                key={`${r.Latitude}-${r.Longitude}-${r['HBP Census Location ID']}-${i}`}
                center={[r.Latitude!, r.Longitude!]}
                radius={8}
                pathOptions={{
                  color: style.color,
                  weight: 2,
                  fillColor: style.fill,
                  fillOpacity: 0.85,
                }}
              >
                <Popup>
                  <div className="min-w-[200px] max-w-[280px] max-h-[min(70vh,360px)] overflow-y-auto text-sm leading-snug">
                    <span className="inline-block rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {r.category}
                    </span>
                    <div className="mt-2 font-semibold text-slate-900">
                      {r['Settlement Name'] || r['HBP Census Location ID'] || '—'}
                    </div>
                    {r['Type of Water Source'] && (
                      <div className="mt-1 text-slate-600">
                        {r['Type of Water Source']}
                      </div>
                    )}
                    {r.Status && (
                      <div className="mt-0.5 text-[0.8125rem] text-slate-500">
                        {r.Status}
                      </div>
                    )}
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>
        <div
          className="absolute bottom-4 right-4 z-[1000] rounded-lg border border-slate-200/90 bg-white/95 px-3 py-2.5 shadow-lg backdrop-blur-sm"
          aria-label="Map legend"
        >
          <div className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-700">
            Water points & lease boundary
          </div>
          <ul className="space-y-1.5 text-[0.8125rem]">
            <li className="flex items-center gap-2 font-semibold text-slate-800">
              <span
                className="h-3 w-3 shrink-0 rounded-full border-2 border-cyan-700"
                style={{ backgroundColor: CATEGORY_COLORS.Community.fill }}
              />
              Community
            </li>
            <li className="flex items-center gap-2 font-semibold text-slate-800">
              <span
                className="h-3 w-3 shrink-0 rounded-full border-2 border-blue-700"
                style={{ backgroundColor: CATEGORY_COLORS.Security.fill }}
              />
              Security
            </li>
            <li className="flex items-center gap-2 font-semibold text-slate-800">
              <span
                className="h-3 w-3 shrink-0 rounded-full border-2 border-amber-700"
                style={{ backgroundColor: CATEGORY_COLORS.Mining.fill }}
              />
              Mining
            </li>
            {leasePointsWithCoords.length > 0 && (
              <li className="flex items-center gap-2 font-semibold text-slate-800">
                <span
                  className="h-3 w-3 shrink-0 rounded-full border-2 border-red-700"
                  style={{ backgroundColor: MINING_LEASE_STYLE.fill }}
                />
                Reko Diq lease boundary
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
