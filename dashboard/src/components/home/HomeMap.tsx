import { useEffect, useState, useMemo } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap, CircleMarker, Popup, Polygon } from 'react-leaflet';
import L from 'leaflet';
import { type BaseMapId, BASE_MAP_URL_RECORD } from '../../types/map';
import type { BaseLayerId, EnvLayerId } from '../../pages/HomePage';
import type { TabId } from '../home/MapSidebar';
import type { HydrologyRecord } from '../../types/hydrology';
import type { RekoDiqData } from '../../data/useRekoDiqData';
import { RekoDiqPopup } from './RekoDiqPopup';
import type { District } from '../../types/district';
import type { AcledEvent } from '../../types/acled';
import type { GeoJsonObject, Feature, Geometry } from 'geojson';

const GEE_TILE_BASE = 'https://earthengine.googleapis.com/map';
const DISTRICTS_GEOJSON_URL = '/Districts.geojson';

// Balochistan approximate bounds (fallback before GeoJSON loads)
const BALOCHISTAN_BOUNDS: L.LatLngBoundsLiteral = [
  [24.9, 60.8],
  [32.5, 70.2],
];

function FitMapToBoundary({ data }: { data: GeoJsonObject | null }) {
  const map = useMap();
  useEffect(() => {
    if (!data) return;
    try {
      const layer = L.geoJSON(data as never);
      const bounds = layer.getBounds();
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 10, duration: 0.5 });
      }
    } catch {
      map.fitBounds(BALOCHISTAN_BOUNDS, { padding: [40, 40], maxZoom: 10 });
    }
  }, [map, data]);
  return null;
}

const boundaryStyle: L.PathOptions = {
  color: '#8ab84a',
  weight: 2.5,
  fillColor: 'transparent',
  fillOpacity: 0,
};

type GeeTileConfig = { mapid: string; token: string; tileUrl?: string } | null;

interface HomeMapProps {
  baseMap: BaseMapId;
  baseLayer: BaseLayerId;
  envLayer: EnvLayerId;
  layerYear: number;
  activeTab?: TabId;
  showRoads?: boolean;
  hydrologyData?: HydrologyRecord[];
  rekoDiqData?: RekoDiqData | null;
  districtsData?: District[];
  acledEvents?: AcledEvent[];
}


export function HomeMap({ 
  baseMap, 
  baseLayer, 
  envLayer,
  layerYear,
  activeTab,
  showRoads = false,
  hydrologyData = [],
  rekoDiqData,
  districtsData = [],
  acledEvents = [],
}: HomeMapProps) {
  const base = BASE_MAP_URL_RECORD[baseMap];
  const [boundaryGeoJson, setBoundaryGeoJson] = useState<GeoJsonObject | null>(null);
  const [districtsGeoJson, setDistrictsGeoJson] = useState<GeoJsonObject | null>(null);
  const [geeTiles, setGeeTiles] = useState<GeeTileConfig>(null);
  const [geeError, setGeeError] = useState<string | null>(null);
  const [roadsGeoJson, setRoadsGeoJson] = useState<GeoJsonObject | null>(null);
  const [roadsLoading, setRoadsLoading] = useState(false);

  // Load boundary from local file only (GADM URL blocks CORS from browser)
  useEffect(() => {
    fetch('/balochistan_boundary.geojson')
      .then((r) => r.json())
      .then((data: GeoJsonObject) => setBoundaryGeoJson(data))
      .catch(() => setBoundaryGeoJson(null));
  }, []);

  // Load districts GeoJSON
  useEffect(() => {
    fetch(DISTRICTS_GEOJSON_URL)
      .then((r) => r.json())
      .then((data: GeoJsonObject) => setDistrictsGeoJson(data))
      .catch(() => setDistrictsGeoJson(null));
  }, []);

  // Load Roads GeoJSON when enabled
  useEffect(() => {
    if (showRoads && !roadsGeoJson && !roadsLoading) {
      setRoadsLoading(true);
      fetch('/roads.geojson')
        .then((r) => r.json())
        .then((data: GeoJsonObject) => {
          setRoadsGeoJson(data);
          setRoadsLoading(false);
        })
        .catch((err) => {
          console.error('Failed to load roads:', err);
          setRoadsLoading(false);
        });
    }
  }, [showRoads, roadsGeoJson, roadsLoading]);

  // Fetch GEE tile config for selected layer + year
  useEffect(() => {
    if (!baseLayer) {
      setGeeTiles(null);
      setGeeError(null);
      return;
    }
    setGeeError(null);
    const params = new URLSearchParams({ layer: baseLayer, year: String(layerYear) });
    const geeBase = (import.meta.env.VITE_GEE_TILES_URL as string)?.trim().replace(/\/$/, '');
    const tilesUrl = geeBase ? `${geeBase}/api/gee/tiles?${params}` : `/api/gee/tiles?${params}`;
    fetch(tilesUrl)
      .then(async (r) => {
        const contentType = r.headers.get('content-type') ?? '';
        const text = await r.text();
        if (!r.ok) throw new Error(r.statusText);
        if (!contentType.includes('application/json') || text.trimStart().startsWith('<')) {
          throw new Error('Layer server unavailable.');
        }
        return JSON.parse(text);
      })
      .then((data) => {
        if (data.error) throw new Error(data.error);
        if (data.tileUrl) {
          setGeeTiles({ mapid: data.mapid ?? '', token: data.token ?? '', tileUrl: data.tileUrl });
        } else if (data.mapid && data.token) {
          setGeeTiles({ mapid: data.mapid, token: data.token });
        } else {
          setGeeTiles(null);
        }
      })
      .catch((err) => {
        setGeeTiles(null);
        setGeeError(err instanceof Error ? err.message : 'Failed to load layer');
      });
  }, [baseLayer, layerYear]);

  // Group events by location
  const groupedEvents = useMemo(() => {
    const map = new Map<string, AcledEvent[]>();
    for (const e of acledEvents) {
      if (!Number.isFinite(e.latitude) || !Number.isFinite(e.longitude)) continue;
      const key = `${e.latitude},${e.longitude}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(e);
    }
    return Array.from(map.entries()).map(([key, events]) => {
      const [lat, lng] = key.split(',').map(Number);
      return { lat, lng, events };
    });
  }, [acledEvents]);

  const fmt = (n: number | null | undefined): string => {
    if (n == null || Number.isNaN(n)) return '—';
    if (Number.isInteger(n)) return n.toLocaleString();
    return n.toFixed(1);
  };

  return (
    <div className="relative h-full w-full min-h-[300px]">
      <MapContainer
        center={[28.7, 63.8]}
        zoom={9}
        className="h-full w-full min-h-[300px]"
        scrollWheelZoom
        minZoom={2}
      >
        <FitMapToBoundary data={boundaryGeoJson} />
        <TileLayer url={base.url} attribution={base.attribution} />
        
        {boundaryGeoJson && (
          <GeoJSON
            key="balochistan"
            data={boundaryGeoJson}
            style={boundaryStyle}
          />
        )}

        {baseLayer && geeTiles && (
          <TileLayer
            key={`gee-${baseLayer}-${layerYear}`}
            url={geeTiles.tileUrl ?? `${GEE_TILE_BASE}/${geeTiles.mapid}/{z}/{x}/{y}?token=${geeTiles.token}`}
            attribution="&copy; Google Earth Engine"
            opacity={0.85}
            zIndex={400}
          />
        )}

        {showRoads && roadsGeoJson && (
          <GeoJSON
            key="roads-layer"
            data={roadsGeoJson}
            style={{
              color: '#475569',
              weight: 1,
              opacity: 0.6,
            }}
          />
        )}

        {/* Environment Data Overlays */}
        {(activeTab === 'environment' || activeTab === 'map') && envLayer === 'minerals' && (
          <>
            {/* Water Resources Section */}
            {hydrologyData.map((r, i) => {
              if (r.Latitude == null || r.Longitude == null) return null;
              
              // Color mapping from reference image
              let fillColor = '#94a3b8'; // default grey
              if (r.category === 'Mining') fillColor = '#9333ea';    // Purple
              if (r.category === 'Security') fillColor = '#f97316';  // Orange
              if (r.category === 'Community') fillColor = '#22c55e'; // Green
              
              const isFunctional = (r.Status || '').toLowerCase() === 'functional';

              return (
                <CircleMarker
                  key={`hydro-${i}`}
                  center={[r.Latitude, r.Longitude]}
                  radius={5}
                  pathOptions={{
                    fillColor: fillColor,
                    color: '#fff',
                    weight: 1.2,
                    fillOpacity: 0.9,
                  }}
                >
                  <Popup>
                    <div className="min-w-[200px] text-xs pl-px">
                      <div className="mb-1 border-b pb-1 font-bold text-slate-800 flex justify-between items-center">
                        <span>{r['Settlement Name'] || 'Unnamed Settlement'}</span>
                        <span className={`px-1.5 py-0.5 rounded-full text-[9px] text-white`} style={{ backgroundColor: fillColor }}>
                          {r.category}
                        </span>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Source:</span>
                          <span className="font-medium">{r['Type of Water Source']}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Status:</span>
                          <span className={isFunctional ? 'font-bold text-emerald-600' : 'font-bold text-amber-600'}>
                            {r.Status}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}

            {/* Reko Diq / Mining Leases Section */}
            {(() => {
              if (!rekoDiqData?.miningLeaseCoordinates) return null;
              
              const grouped = new Map<string, [number, number][]>();
              
              // Sort by permit then point number to ensure correct polygon drawing order
              const sorted = [...rekoDiqData.miningLeaseCoordinates].sort((a, b) => {
                const pA = String(a['Permit No.'] || '');
                const pB = String(b['Permit No.'] || '');
                if (pA !== pB) return pA.localeCompare(pB);
                return (a['Point No.'] || 0) - (b['Point No.'] || 0);
              });

              sorted.forEach(c => {
                if (c.Latitude == null || c.Longitude == null) return;
                const permit = c['Permit No.'];
                if (!grouped.has(permit)) grouped.set(permit, []);
                grouped.get(permit)!.push([c.Latitude, c.Longitude]);
              });

              return Array.from(grouped.entries()).map(([permit, positions]) => {
                const p = permit.toUpperCase().replace(/\s/g, '');
                
                // Color mapping from reference image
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
                      <RekoDiqPopup data={rekoDiqData} permit={permit} />
                    </Popup>
                  </Polygon>
                );
              });
            })()}
          </>
        )}

        {(activeTab === 'environment' || activeTab === 'map') && envLayer === 'districts' && districtsGeoJson && (
          <GeoJSON
            key="districts-layer"
            data={districtsGeoJson}
            style={{
              color: '#4f46e5', // Indigo for Demographics to distinguish from Mining Purple
              weight: 2,
              fillColor: '#6366f1',
              fillOpacity: 0.1,
            }}
            onEachFeature={(feature: Feature<Geometry, any>, layer) => {
              const props = feature.properties || {};
              const name = props.district || props.admin2Name || 'District';
              const districtMeta = districtsData.find(d => d.district.toLowerCase() === name.toLowerCase());
              
              const popupContent = `
                <div class="min-w-[240px] p-1 leading-snug">
                  <div class="mb-2 border-b border-purple-100 pb-1 text-sm font-bold text-purple-900 uppercase">
                    ${name}
                  </div>
                  <div class="space-y-1.5 text-[11px]">
                    <div class="flex justify-between">
                      <span class="text-slate-500">Population:</span>
                      <span class="font-bold text-slate-800">${fmt(districtMeta?.total_population)}</span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-slate-500">Literacy Rate:</span>
                      <span class="font-bold text-slate-800">${fmt(districtMeta?.literacy_rate_overall)}%</span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-slate-500">Electricity:</span>
                      <span class="font-bold text-slate-800">${fmt(districtMeta?.electricity_coverage)}%</span>
                    </div>
                  </div>
                </div>
              `;
              layer.bindPopup(popupContent, { minWidth: 240 });
              
              layer.on({
                mouseover: (e) => {
                  const target = e.target;
                  target.setStyle({ fillOpacity: 0.3, weight: 3 });
                },
                mouseout: (e) => {
                  const target = e.target;
                  target.setStyle({ fillOpacity: 0.1, weight: 2 });
                }
              });
            }}
          />
        )}

        {(activeTab === 'environment' || activeTab === 'map') && envLayer === 'events' && (
          <>
            {groupedEvents.map(({ lat, lng, events }, i) => (
              <CircleMarker
                key={`acled-${i}`}
                center={[lat, lng]}
                radius={events.length > 1 ? 9 : 6}
                pathOptions={{
                  color: '#ca8a04', // Dark Yellow/Gold
                  weight: 1.5,
                  fillColor: '#facc15', // Bright Yellow from "Conflict" in image
                  fillOpacity: 0.85,
                }}
              >
                <Popup>
                  <div className="min-w-[240px] max-w-[320px] text-xs leading-normal">
                    <div className="mb-2 border-b border-yellow-100 pb-1 text-[13px] font-bold text-yellow-900">
                      {events[0].location || 'Location'} · {events.length} event{events.length > 1 ? 's' : ''}
                    </div>
                    <div className="max-h-[220px] overflow-y-auto custom-scrollbar space-y-3 pr-1">
                      {events.map((e, idx) => (
                        <div key={idx} className="border-l-2 border-yellow-400 pl-2">
                          <div className="flex justify-between font-bold text-slate-800">
                            <span>{e.event_type}</span>
                            <span className="text-[10px] text-slate-400 font-normal">{e.event_date}</span>
                          </div>
                          <div className="mt-1 text-slate-600 line-clamp-2">
                            {e.notes}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            ))}
          </>
        )}

        {baseLayer && geeError && (
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 rounded-lg bg-red-600/90 px-3 py-2 text-sm text-white">
            {geeError}
          </div>
        )}

        {roadsLoading && (
          <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-white/20 backdrop-blur-[1px]">
            <div className="flex flex-col items-center gap-3 rounded-2xl bg-white/90 p-6 shadow-xl ring-1 ring-slate-200">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600"></div>
              <span className="text-sm font-bold text-slate-700 uppercase tracking-widest">Loading infrastructure...</span>
            </div>
          </div>
        )}

        {/* Dynamic Legend */}
        {envLayer && (
          <div className="absolute bottom-4 right-4 z-[1000] rounded-lg border border-slate-200/90 bg-white/95 px-3 py-2.5 shadow-lg backdrop-blur-sm transition-all animate-in fade-in slide-in-from-bottom-2">
            <div className="mb-2 text-xs font-black uppercase tracking-[0.1em] text-slate-500">
              {envLayer === 'minerals' ? 'Water Points' : envLayer === 'districts' ? 'Demographics' : 'Incidents'}
            </div>
            <ul className="space-y-1.5 text-[0.8125rem]">
              {envLayer === 'minerals' && (
                <>
                  <li className="flex items-center gap-2 font-bold text-slate-800">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#22c55e]" />
                    Community
                  </li>
                  <li className="flex items-center gap-2 font-bold text-slate-800">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#f97316]" />
                    Security
                  </li>
                  <li className="flex items-center gap-2 font-bold text-slate-800">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#9333ea]" />
                    Mining
                  </li>
                </>
              )}
              {envLayer === 'districts' && (
                <li className="flex items-center gap-2 font-bold text-slate-800">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#6366f1]" />
                  District Boundary
                </li>
              )}
              {envLayer === 'events' && (
                <li className="flex items-center gap-2 font-bold text-slate-800">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#facc15] ring-1 ring-[#ca8a04]" />
                  Conflict Event
                </li>
              )}
            </ul>
          </div>
        )}
      </MapContainer>
    </div>
  );
}
