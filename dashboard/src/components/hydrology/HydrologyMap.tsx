import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, CircleMarker, Popup, useMap, Polygon } from 'react-leaflet';
import L from 'leaflet';
import type { GeoJsonObject } from 'geojson';
import type { HydrologyRecord } from '../../types/hydrology';
import type { MiningLeaseCoordinate, RekoDiqData } from '../../data/useRekoDiqData';
import { RekoDiqPopup } from '../home/RekoDiqPopup';

import { type BaseMapId, BASE_MAP_URL_RECORD } from '../../types/map';
import { BaseMapSelector } from '../map/BaseMapSelector';

const BALOCHISTAN_BOUNDS: L.LatLngBoundsLiteral = [
  [24.9, 60.8],
  [32.5, 70.2],
];

const CATEGORY_COLORS: Record<string, { color: string; fill: string }> = {
  Community: { color: '#16a34a', fill: '#22c55e' }, // Green
  Security: { color: '#ea580c', fill: '#f97316' },  // Orange
  Mining: { color: '#7e22ce', fill: '#9333ea' },    // Purple
  Other: { color: '#475569', fill: '#64748b' },     // Slate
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

/** Listens for popup open/close and notifies parent (so mobile can hide legend/layers when lease card is open). */
function PopupOpenListener({ onOpen, onClose }: { onOpen: () => void; onClose: () => void }) {
  const map = useMap();
  useEffect(() => {
    map.on('popupopen', onOpen);
    map.on('popupclose', onClose);
    return () => {
      map.off('popupopen', onOpen);
      map.off('popupclose', onClose);
    };
  }, [map, onOpen, onClose]);
  return null;
}

interface HydrologyMapProps {
  records: HydrologyRecord[];
  miningLeaseCoordinates?: MiningLeaseCoordinate[];
  rekoDiqData?: RekoDiqData | null;
}

export function HydrologyMap({ records, miningLeaseCoordinates = [], rekoDiqData }: HydrologyMapProps) {
  const [boundaryGeoJson, setBoundaryGeoJson] = useState<GeoJsonObject | null>(null);
  const [baseMap, setBaseMap] = useState<BaseMapId>('google-terrain');
  const [isPopupOpen, setIsPopupOpen] = useState(false);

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

  const rekoDiqPolygons = useMemo(() => {
    if (!miningLeaseCoordinates.length) return [];
    const grouped = new Map<string, [number, number][]>();
    miningLeaseCoordinates.forEach(c => {
      if (c.Latitude == null || c.Longitude == null) return;
      const permit = c['Permit No.'];
      if (!grouped.has(permit)) grouped.set(permit, []);
      grouped.get(permit)!.push([c.Latitude, c.Longitude]);
    });
    return Array.from(grouped.entries());
  }, [miningLeaseCoordinates]);

  return (
    <div className="flex h-full min-h-0 flex-col overflow-visible">
      <div className="mb-2 shrink-0">
        <h3 className="text-xl font-bold tracking-tight text-slate-900">
          Water points & lease boundary
        </h3>
      </div>
      <div className="relative min-h-[280px] min-w-0 max-w-full flex-1 overflow-hidden rounded-[14px] border border-slate-200/90 shadow-[0_2px_8px_rgba(0,0,0,0.04)] sm:min-h-[360px] lg:min-h-[70vh] w-[calc(100%-16px)] mx-auto sm:w-full sm:mx-0">
        <div className={isPopupOpen ? 'max-sm:hidden' : ''}>
          <BaseMapSelector current={baseMap} onChange={setBaseMap} />
        </div>
        <MapContainer
          center={[28.5, 65.5]}
          zoom={6}
          className="h-full w-full min-h-0 rounded-[14px]"
          scrollWheelZoom
          maxBounds={BALOCHISTAN_BOUNDS}
          maxBoundsViscosity={1}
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
          <FitMapToBalochistan />
          <PopupOpenListener onOpen={() => setIsPopupOpen(true)} onClose={() => setIsPopupOpen(false)} />

          {rekoDiqPolygons.map(([permit, positions]) => {
            const p = permit.toUpperCase().replace(/\s/g, '');
            let color = '#d97706'; // default gold
            if (p.includes('ML-19')) color = '#f59e0b';  // Orange/Amber (Reko Diq)
            if (p.includes('ML-20')) color = '#0d9488';  // Teal (Reko Diq H4)
            if (p.includes('SL-211')) color = '#2563eb'; // Blue (Large exploration)
            if (p.includes('EL-249')) color = '#dc2626'; // Red (Side block)
            if (p.includes('EL-250') || p.includes('ML-')) {
              if (!p.includes('19') && !p.includes('20')) color = '#9333ea'; // Purple/Maroon for others
            }

            return (
              <Polygon
                key={`lease-${permit}`}
                positions={positions}
                pathOptions={{
                  color: color,
                  weight: 2,
                  fillColor: color,
                  fillOpacity: 0.2,
                  dashArray: '5, 5'
                }}
              >
                <Popup minWidth={450} className="reko-diq-popup" offset={[180, 380]} closeButton={false}>
                  {rekoDiqData ? (
                    <RekoDiqPopup data={rekoDiqData} permit={permit} />
                  ) : (
                    <div className="p-4 text-slate-500 italic">No project data available.</div>
                  )}
                </Popup>
              </Polygon>
            );
          })}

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
                  <div className="min-w-[200px] max-w-[280px] max-h-[min(70vh,360px)] overflow-y-auto text-sm leading-snug pl-px">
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
          className={`absolute bottom-2 right-2 z-[1000] max-w-[calc(100%-1rem)] rounded-md border border-slate-200/90 bg-white/95 px-2 py-1.5 shadow-lg backdrop-blur-sm sm:bottom-4 sm:right-4 sm:rounded-lg sm:px-3 sm:py-2.5 ${isPopupOpen ? 'max-sm:hidden' : ''}`}
          aria-label="Map legend"
        >
          <div className="mb-1 text-[10px] font-bold uppercase tracking-wide text-slate-700 sm:mb-2 sm:text-sm">
            Water points & lease boundary
          </div>
          <ul className="space-y-0.5 text-[0.65rem] sm:space-y-1.5 sm:text-[0.8125rem]">
            <li className="flex items-center gap-1.5 font-semibold text-slate-800 sm:gap-2">
              <span
                className="h-2 w-2 shrink-0 rounded-full border border-green-700 sm:h-3 sm:w-3 sm:border-2"
                style={{ backgroundColor: CATEGORY_COLORS.Community.fill }}
              />
              Community
            </li>
            <li className="flex items-center gap-1.5 font-semibold text-slate-800 sm:gap-2">
              <span
                className="h-2 w-2 shrink-0 rounded-full border border-orange-700 sm:h-3 sm:w-3 sm:border-2"
                style={{ backgroundColor: CATEGORY_COLORS.Security.fill }}
              />
              Security
            </li>
            <li className="flex items-center gap-1.5 font-semibold text-slate-800 sm:gap-2">
              <span
                className="h-2 w-2 shrink-0 rounded-full border border-purple-700 sm:h-3 sm:w-3 sm:border-2"
                style={{ backgroundColor: CATEGORY_COLORS.Mining.fill }}
              />
              Mining
            </li>
            {rekoDiqPolygons.length > 0 && (
              <li className="flex items-center gap-1.5 font-semibold text-slate-800 sm:gap-2">
                <span
                  className="h-2 w-2 shrink-0 rounded-full border border-red-700 sm:h-3 sm:w-3 sm:border-2"
                  style={{ backgroundColor: MINING_LEASE_STYLE.fill }}
                />
                <span className="truncate">Reko Diq lease</span>
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
