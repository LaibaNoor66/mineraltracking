import type { BaseMapId, BaseLayerId, EnvLayerId } from '../../pages/HomePage';
import { LAYER_YEAR_MAX, LAYER_YEAR_MIN } from '../../pages/HomePage';
import { BaseLayerLegend } from './BaseLayerLegend';

import type { HydrologyRecord } from '../../types/hydrology';
import type { RekoDiqData } from '../../data/useRekoDiqData';

export type TabId = 'map' | 'layers' | 'environment';

interface MapSidebarProps {
  baseMap: BaseMapId;
  baseLayer: BaseLayerId;
  envLayer: EnvLayerId;
  layerYear: number;
  activeTab: TabId;
  showRoads: boolean;
  onShowRoadsChange: (val: boolean) => void;
  onTabChange: (tab: TabId) => void;
  onBaseMapChange: (id: BaseMapId) => void;
  onBaseLayerChange: (id: BaseLayerId) => void;
  onEnvLayerChange: (id: EnvLayerId) => void;
  onLayerYearChange: (year: number) => void;
  hydrologyData?: HydrologyRecord[];
  rekoDiqData?: RekoDiqData | null;
}

const BASE_MAPS: { id: BaseMapId; label: string }[] = [
  { id: 'google-terrain', label: 'Terrain (Google)' },
  { id: 'carto-dark', label: 'CartoDB Dark' },
  { id: 'esri-satellite', label: 'Satellite (Esri)' },
  { id: 'carto-positron', label: 'CartoDB Positron' },

];

const BASE_LAYERS: { id: NonNullable<BaseLayerId>; label: string }[] = [
  { id: 'lulc', label: 'Land Use Land Cover' },
  { id: 'lst', label: 'Land Surface Temperature' },
  { id: 'ndvi', label: 'Normalized Difference Vegetation Index' },
  { id: 'ndbi', label: 'Normalized Difference Built-up Index' },
  { id: 'elevation', label: 'Elevation' },
];

const ENV_LAYERS: { id: NonNullable<EnvLayerId>; label: string }[] = [
  { id: 'minerals', label: 'Water' },
  { id: 'districts', label: 'Demographics' },
  { id: 'events', label: 'Incidents' },
];

const TIME_AWARE_LAYERS: BaseLayerId[] = ['ndvi', 'lst', 'lulc', 'ndbi'];

export function MapSidebar({
  baseMap,
  baseLayer,
  envLayer,
  layerYear,
  activeTab,
  showRoads,
  onShowRoadsChange,
  onTabChange,
  onBaseMapChange,
  onBaseLayerChange,
  onEnvLayerChange,
  onLayerYearChange,
}: MapSidebarProps) {
  const showYearSlider = baseLayer != null && TIME_AWARE_LAYERS.includes(baseLayer);

  const tabBase =
    'flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-all cursor-pointer';
  const tabInactive =
    'border-slate-200 bg-white text-slate-500 hover:border-[#07406b]/50 hover:bg-[#07406b]/10 hover:text-slate-800';
  const tabActive =
    'border-transparent bg-[#07406b] text-white shadow-md shadow-[#07406b]/35';

  const optionBase =
    'block w-full rounded-lg border px-3 py-2.5 text-left text-sm cursor-pointer transition-all';
  const optionInactive =
    'border-slate-200 bg-white text-slate-700 hover:border-[#07406b]/50 hover:bg-[#07406b]/10';
  const optionActive =
    'border-[#07406b] bg-[#07406b]/10 text-[#052d4d] font-medium';

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-slate-200/90 bg-white p-4 shadow-[4px_0_24px_rgba(0,0,0,0.05)] overflow-y-auto md:w-[288px] md:border-b-0 md:border-r">
      <div className="mb-4 flex shrink-0 gap-1">
        <button
          type="button"
          className={`${tabBase} ${activeTab === 'map' ? tabActive : tabInactive}`}
          onClick={() => onTabChange('map')}
        >
          Map
        </button>
        <button
          type="button"
          className={`${tabBase} ${activeTab === 'layers' ? tabActive : tabInactive}`}
          onClick={() => onTabChange('layers')}
        >
          Layers
        </button>
        <button
          type="button"
          className={`${tabBase} ${activeTab === 'environment' ? tabActive : tabInactive}`}
          onClick={() => onTabChange('environment')}
        >
          Environment
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {activeTab === 'environment' && (
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Environmental Layers
            </span>
            <div className="flex flex-col gap-1">
              <button
                type="button"
                className={`${optionBase} ${envLayer === null ? optionActive : optionInactive}`}
                onClick={() => onEnvLayerChange(null)}
              >
                None
              </button>
              {ENV_LAYERS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  className={`${optionBase} ${envLayer === id ? optionActive : optionInactive}`}
                  onClick={() => onEnvLayerChange(envLayer === id ? null : id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="mt-4 text-[0.7rem] text-slate-400 italic leading-snug">
              Select a layer to view specialized environmental data on the map. Click features on the map to see detailed descriptions.
            </p>
          </div>
        )}

        {activeTab === 'map' && (
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Base maps
            </span>
            <div className="flex flex-col gap-1">
              {BASE_MAPS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  className={`${optionBase} ${baseMap === id ? optionActive : optionInactive}`}
                  onClick={() => onBaseMapChange(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'layers' && (
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Base layers
            </span>
            <div className="flex flex-col gap-1">
              <button
                type="button"
                className={`${optionBase} ${baseLayer === null ? optionActive : optionInactive}`}
                onClick={() => onBaseLayerChange(null)}
              >
                None
              </button>
              {BASE_LAYERS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  className={`${optionBase} ${baseLayer === id ? optionActive : optionInactive}`}
                  onClick={() => onBaseLayerChange(baseLayer === id ? null : id)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Infrastructure
              </span>
              <button
                type="button"
                className={`${optionBase} ${showRoads ? optionActive : optionInactive}`}
                onClick={() => onShowRoadsChange(!showRoads)}
              >
                Roads Network
              </button>
            </div>
            {showYearSlider && (
              <div className="mt-4 border-t border-slate-200 pt-4">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Compare by year
                </span>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-xs text-slate-500">{LAYER_YEAR_MIN}</span>
                  <input
                    type="range"
                    min={LAYER_YEAR_MIN}
                    max={LAYER_YEAR_MAX}
                    value={layerYear}
                    onChange={(e) => onLayerYearChange(Number(e.target.value))}
                    className="flex-1 accent-[#07406b]"
                  />
                  <span className="text-xs text-slate-500">{LAYER_YEAR_MAX}</span>
                </div>
                <div className="mt-1 text-sm font-semibold text-slate-900">Year: {layerYear}</div>
              </div>
            )}
            {baseLayer && (
              <div className="mt-4 border-t border-slate-200 pt-4">
                {showYearSlider && (
                  <p className="mb-2 text-xs text-slate-500">Showing data for year {layerYear}</p>
                )}
                <BaseLayerLegend layerId={baseLayer} />
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
