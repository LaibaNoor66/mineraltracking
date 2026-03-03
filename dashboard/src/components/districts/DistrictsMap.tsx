import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet';
import L from 'leaflet';
import type { GeoJsonObject, Feature, Geometry } from 'geojson';

import { type BaseMapId, BASE_MAP_URL_RECORD } from '../../types/map';
import { BaseMapSelector } from '../map/BaseMapSelector';

const DISTRICTS_GEOJSON_URL = '/Districts.geojson';
const BALOCHISTAN_BOUNDS: L.LatLngBoundsLiteral = [
  [24.9, 60.8],
  [32.5, 70.2],
];

export type DistrictProperties = Record<string, unknown> & {
  district?: string;
  total_popu?: number | null;
  male_popul?: number | null;
  female_pop?: number | null;
  population?: number | null;
  households?: number | null;
  avg_househ?: number | null;
  growth_rat?: number | null;
  literacy_r?: number | null;
  male_liter?: number | null;
  female_lit?: number | null;
  primary_sc?: number | null;
  secondary_?: number | null;
  higher_ed_?: number | null;
  hospitals?: number | null;
  rural_heal?: number | null;
  basic_heal?: number | null;
  dispensari?: number | null;
  total_doct?: number | null;
  hospital_b?: number | null;
  improved_d?: number | null;
  electricit?: number | null;
  natural_ga?: number | null;
};

function fmt(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return '—';
  if (Number.isInteger(n)) return n.toLocaleString();
  return n.toFixed(1);
}

function FitBounds({ geojson }: { geojson: GeoJsonObject | null }) {
  const map = useMap();
  useEffect(() => {
    if (!geojson || geojson.type !== 'FeatureCollection') {
      map.fitBounds(BALOCHISTAN_BOUNDS, { padding: [24, 24], maxZoom: 7 });
      return;
    }
    try {
      const layer = L.geoJSON(geojson as never);
      const bounds = layer.getBounds();
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [24, 24], maxZoom: 7 });
      }
    } catch {
      map.fitBounds(BALOCHISTAN_BOUNDS, { padding: [24, 24], maxZoom: 7 });
    }
  }, [map, geojson]);
  return null;
}

/** Force Leaflet to recalc size after container gets dimensions (fixes mobile/flex layout). */
function MapSizeSync() {
  const map = useMap();
  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 100);
    const onResize = () => map.invalidateSize();
    window.addEventListener('resize', onResize);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', onResize);
    };
  }, [map]);
  return null;
}

function DistrictSidePanel({ district }: { district: DistrictProperties | null }) {
  if (!district) {
    return (
      <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/80 p-6 text-center">
        <p className="text-sm font-medium text-slate-500">Click any district on the map</p>
        <p className="mt-1 text-[0.8125rem] text-slate-400">to view population, literacy, health & more</p>
      </div>
    );
  }

  const name = (district.district ?? district.admin2Name ?? 'District') as string;
  const Section = ({ title, rows }: { title: string; rows: [string, string][] }) => (
    <div className="mb-4">
      <h4 className="mb-2 border-b border-[#8ab84a]/30 pb-1 text-sm font-bold uppercase tracking-wider text-[#4a6518]">
        {title}
      </h4>
      <table className="w-full border-collapse text-[0.8125rem]">
        <tbody>
          {rows.map(([label, value], i) => (
            <tr key={label} className={i % 2 === 0 ? 'bg-slate-50/80' : 'bg-white'}>
              <td className="py-1.5 pr-2 font-medium text-slate-600">{label}</td>
              <td className="py-1.5 text-right font-semibold tabular-nums text-slate-900">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
      <div
        className="shrink-0 px-4 py-3 text-lg font-bold text-white"
        style={{
          background: '#8ab84a',
          boxShadow: '0 2px 8px rgba(138,255,138,0.4)',
        }}
      >
        {name}
      </div>
      <div className="district-sidepanel-content min-h-0 flex-1 overflow-y-scroll overflow-x-hidden p-4">
        <Section
          title="Population & households"
          rows={[
            ['Total population', fmt(district.total_popu as number)],
            ['Male', fmt(district.male_popul as number)],
            ['Female', fmt(district.female_pop as number)],
            ['Density (/km²)', fmt(district.population as number)],
            ['Households', fmt(district.households as number)],
            ['Avg household size', fmt(district.avg_househ as number)],
            ['Growth rate (%)', fmt(district.growth_rat as number)],
          ]}
        />
        <Section
          title="Education & literacy"
          rows={[
            ['Literacy (%)', fmt(district.literacy_r as number)],
            ['Male literacy (%)', fmt(district.male_liter as number)],
            ['Female literacy (%)', fmt(district.female_lit as number)],
            ['Primary schools', fmt(district.primary_sc as number)],
            ['Secondary schools', fmt(district.secondary_ as number)],
            ['Higher education', fmt(district.higher_ed_ as number)],
          ]}
        />
        <Section
          title="Health"
          rows={[
            ['Hospitals', fmt(district.hospitals as number)],
            ['Rural health centers', fmt(district.rural_heal as number)],
            ['Basic health units', fmt(district.basic_heal as number)],
            ['Dispensaries', fmt(district.dispensari as number)],
            ['Doctors', fmt(district.total_doct as number)],
            ['Hospital beds', fmt(district.hospital_b as number)],
          ]}
        />
        <Section
          title="Infrastructure"
          rows={[
            ['Improved water (%)', fmt(district.improved_d as number)],
            ['Electricity (%)', fmt(district.electricit as number)],
            ['Natural gas (%)', fmt(district.natural_ga as number)],
          ]}
        />
      </div>
    </div>
  );
}

export function DistrictsMap() {
  const [geojson, setGeojson] = useState<GeoJsonObject | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictProperties | null>(null);
  const [baseMap, setBaseMap] = useState<BaseMapId>('google-terrain');

  useEffect(() => {
    setError(null);
    fetch(DISTRICTS_GEOJSON_URL)
      .then((r) => {
        if (!r.ok) throw new Error(`Failed to load: ${r.status}`);
        return r.json();
      })
      .then(setGeojson)
      .catch((err) => setError(err?.message ?? 'Failed to load districts map'));
  }, []);

  // Default: show first district in the sidebar when map loads
  useEffect(() => {
    if (!geojson || geojson.type !== 'FeatureCollection') return;
    const fc = geojson as unknown as { features: Feature<Geometry, DistrictProperties>[] };
    if (!fc.features?.length) return;
    setSelectedDistrict((prev) => {
      if (prev != null) return prev;
      const first = fc.features[0];
      return (first.properties ?? null) as DistrictProperties;
    });
  }, [geojson]);

  if (error) {
    return (
      <div className="flex h-full min-h-[320px] items-center justify-center rounded-[14px] border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
        {error}
      </div>
    );
  }

  if (!geojson) {
    return (
      <div className="flex h-full min-h-[320px] items-center justify-center rounded-[14px] border border-slate-200 bg-slate-50 text-slate-500">
        Loading districts map…
      </div>
    );
  }

  const defaultStyle = {
    color: '#4f46e5',
    weight: 1.5,
    fillColor: '#6366f1',
    fillOpacity: 0.25,
  };
  const hoverStyle = {
    ...defaultStyle,
    weight: 2.5,
    fillOpacity: 0.45,
  };
  const selectedStyle = {
    ...defaultStyle,
    weight: 3,
    fillOpacity: 0.5,
    fillColor: '#4f46e5',
  };

  return (
    <div className="flex min-h-[520px] flex-col overflow-visible sm:min-h-0 sm:h-full">
      <div className="mb-2 shrink-0">
        <h3 className="text-xl font-bold tracking-tight text-slate-900">Districts</h3>
        <p className="mt-1 flex items-center gap-2 text-[0.8125rem] text-slate-600">
          <span
            className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#8ab84a]/20 text-[#4a6518]"
            aria-hidden
          >
            ?
          </span>
          Click any district to view details in the panel →
        </p>
      </div>
      <div className="flex min-h-[480px] shrink-0 flex-col gap-3 overflow-visible sm:min-h-[400px] sm:gap-4 lg:h-[520px] lg:min-h-[440px] lg:max-h-[80vh] lg:flex-row">
        <div className="relative flex min-h-[240px] min-w-0 flex-1 flex-col overflow-hidden rounded-[12px] border border-slate-200/90 shadow-[0_2px_8px_rgba(0,0,0,0.04)] [&_.leaflet-interactive]:cursor-pointer sm:min-h-[360px] sm:rounded-[14px]">
          <BaseMapSelector current={baseMap} onChange={setBaseMap} />
          {/* Explicit height on mobile so Leaflet map container has a definite size and renders */}
          <div className="h-[280px] min-h-0 flex-1 sm:h-full">
            <MapContainer
              center={[28.5, 65.5]}
              zoom={6}
              className="h-full w-full rounded-[14px]"
              style={{ minHeight: 280 }}
              scrollWheelZoom
              maxBounds={BALOCHISTAN_BOUNDS}
              maxBoundsViscosity={1}
            >
            <FitBounds geojson={geojson} />
            <MapSizeSync />
            <TileLayer
              attribution={BASE_MAP_URL_RECORD[baseMap].attribution}
              url={BASE_MAP_URL_RECORD[baseMap].url}
            />
            <GeoJSON
              key="districts"
              data={geojson}
              style={(feature) => {
                const props = feature?.properties as DistrictProperties | undefined;
                const isSelected =
                  selectedDistrict && props?.district === selectedDistrict.district;
                return isSelected ? selectedStyle : defaultStyle;
              }}
              onEachFeature={(feature: Feature<Geometry, DistrictProperties>, layer) => {
                const props = feature.properties ?? {};
                layer.on('click', () => setSelectedDistrict(props));
                layer.on('mouseover', () => {
                  (layer as L.Path).setStyle(hoverStyle);
                  (layer as L.Path).bringToFront();
                });
                layer.on('mouseout', () => {
                  const isSelected =
                    selectedDistrict && (props as DistrictProperties).district === selectedDistrict.district;
                  (layer as L.Path).setStyle(isSelected ? selectedStyle : defaultStyle);
                });
              }}
            />
            </MapContainer>
          </div>
          <div className="absolute bottom-4 left-4 z-[1000] rounded-lg border border-slate-200/90 bg-white/95 px-3 py-2.5 shadow-lg backdrop-blur-sm sm:left-auto sm:right-4">
            <ul className="space-y-1.5 text-[0.8125rem]">
              <li className="flex items-center gap-2 font-bold text-slate-800">
                <span className="h-3 w-3 shrink-0 rounded-sm border-2 border-indigo-700 bg-indigo-500/30" />
                District Boundary
              </li>
            </ul>
          </div>
        </div>
        <aside className="flex min-h-[220px] w-full shrink-0 flex-col overflow-hidden sm:min-h-[280px] lg:h-full lg:min-h-0 lg:w-[340px] xl:w-[380px]">
          <DistrictSidePanel district={selectedDistrict} />
        </aside>
      </div>
    </div>
  );
}
