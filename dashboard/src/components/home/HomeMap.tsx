import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet';
import L from 'leaflet';
import type { BaseMapId, BaseLayerId } from '../../pages/HomePage';
import type { GeoJsonObject } from 'geojson';

const GEE_TILE_BASE = 'https://earthengine.googleapis.com/map';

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

const BASE_MAP_URLS: Record<BaseMapId, { url: string; attribution: string }> = {
  osm: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  },
  'carto-positron': {
    url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
  },
  'carto-dark': {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
  },
  'esri-satellite': {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; <a href="https://www.esri.com/">Esri</a>, Maxar, Earthstar Geographics, & the GIS User Community',
  },
};

interface HomeMapProps {
  baseMap: BaseMapId;
  baseLayer: BaseLayerId;
  layerYear: number;
}

// Edge-by-edge Balochistan only: boundary line, no fill (GADM = same as GEE admin data)
const boundaryStyle: L.PathOptions = {
  color: '#8ab84a',
  weight: 2.5,
  fillColor: 'transparent',
  fillOpacity: 0,
};

type GeeTileConfig = { mapid: string; token: string; tileUrl?: string } | null;

export function HomeMap({ baseMap, baseLayer, layerYear }: HomeMapProps) {
  const base = BASE_MAP_URLS[baseMap];
  const [boundaryGeoJson, setBoundaryGeoJson] = useState<GeoJsonObject | null>(null);
  const [geeTiles, setGeeTiles] = useState<GeeTileConfig>(null);
  const [geeError, setGeeError] = useState<string | null>(null);

  // Load boundary from local file only (GADM URL blocks CORS from browser)
  useEffect(() => {
    fetch('/balochistan_boundary.geojson')
      .then((r) => r.json())
      .then((data: GeoJsonObject) => setBoundaryGeoJson(data))
      .catch(() => setBoundaryGeoJson(null));
  }, []);

  // Fetch GEE tile config for selected layer + year (data clipped to Balochistan on server)
  // On Vercel the GEE server is not deployed, so /api/gee/tiles returns HTML (SPA fallback); we detect that and show a clear message.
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
          throw new Error('Layer server unavailable. LST/LULC/NDVI/NDBI layers run on a separate GEE tile server (e.g. locally). Use base map only on production, or deploy the tile server.');
        }
        return JSON.parse(text) as { mapid?: string; token?: string; tileUrl?: string; error?: string };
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

  return (
    <div className="relative h-full w-full min-h-[300px]">
      <MapContainer
        center={[28.7, 65.5]}
        zoom={6}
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
            eventHandlers={{
              add: (e) => {
                e.target.setZIndex(600);
                e.target.bringToFront();
              },
              mouseover: (e) => {
                const layer = e.target;
                layer.setStyle({ color: '#8ab84a', weight: 3, fillOpacity: 0 });
                layer.bringToFront();
              },
              mouseout: (e) => {
                e.target.setStyle(boundaryStyle);
              },
            }}
          />
        )}
        {baseLayer && geeTiles && (
          <TileLayer
            key={`gee-${baseLayer}-${layerYear}`}
            url={geeTiles.tileUrl ?? `${GEE_TILE_BASE}/${geeTiles.mapid}/{z}/{x}/{y}?token=${geeTiles.token}`}
            attribution="&copy; Google Earth Engine"
            opacity={baseLayer === 'elevation' ? 0.65 : 0.85}
            zIndex={400}
          />
        )}
        {baseLayer && geeError && (
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 rounded-lg bg-red-600/90 px-3 py-2 text-sm text-white">
            {geeError}
          </div>
        )}
      </MapContainer>
    </div>
  );
}
