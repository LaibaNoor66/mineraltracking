import type { BaseLayerId } from '../../pages/HomePage';

interface BaseLayerLegendProps {
  layerId: NonNullable<BaseLayerId>;
}

const LEGENDS: Record<NonNullable<BaseLayerId>, { title: string; type: 'gradient' | 'discrete'; items: { color: string; label: string }[] }> = {
  lulc: {
    title: 'Land Use / Land Cover (ESA WorldCover)',
    type: 'discrete',
    items: [
      { color: '#006400', label: 'Tree cover' },
      { color: '#ffbb22', label: 'Shrubland' },
      { color: '#ffff4c', label: 'Grassland' },
      { color: '#f096ff', label: 'Cropland' },
      { color: '#fa0000', label: 'Built-up' },
      { color: '#b4b4b4', label: 'Bare / sparse' },
      { color: '#f0f0f0', label: 'Snow and ice' },
      { color: '#0064c8', label: 'Water' },
      { color: '#0096a0', label: 'Wetland' },
      { color: '#00cf75', label: 'Mangroves' },
      { color: '#fae6a0', label: 'Moss / lichen' },
    ],
  },
  lst: {
    title: 'Land Surface Temperature (LST)',
    type: 'discrete',
    items: [
      { color: '#2b83ba', label: 'Coolest (low LST)' },
      { color: '#abdda4', label: 'Cool' },
      { color: '#ffffbf', label: 'Moderate' },
      { color: '#fdae61', label: 'Warm' },
      { color: '#d7191c', label: 'Hottest (high LST)' },
    ],
  },
  ndvi: {
    title: 'NDVI (Normalized Difference Vegetation Index)',
    type: 'discrete',
    items: [
      { color: '#8b4513', label: 'Water / No vegetation (-1 to 0)' },
      { color: '#d2b48c', label: 'Bare soil / Sparse (0 to 0.2)' },
      { color: '#f5deb3', label: 'Low vegetation (0.2 to 0.4)' },
      { color: '#c6e48b', label: 'Moderate vegetation (0.4 to 0.6)' },
      { color: '#5a9e3a', label: 'High vegetation (0.6 to 0.8)' },
      { color: '#196e39', label: 'Dense vegetation (0.8 to 1)' },
    ],
  },
  ndbi: {
    title: 'NDBI (Normalized Difference Built-up Index)',
    type: 'discrete',
    items: [
      { color: '#2b83ba', label: 'Water / Vegetation (-1 to -0.2)' },
      { color: '#80b8d8', label: 'Low built-up (-0.2 to 0)' },
      { color: '#ffffbf', label: 'Mixed (0 to 0.2)' },
      { color: '#f4a582', label: 'Moderate built-up (0.2 to 0.4)' },
      { color: '#d7191c', label: 'High built-up (0.4 to 1)' },
    ],
  },
  elevation: {
    title: 'Elevation (shaded relief)',
    type: 'gradient',
    items: [
      { color: '#4dac26', label: 'Low' },
      { color: '#b8e186', label: '' },
      { color: '#f7f7f7', label: '' },
      { color: '#f1b6da', label: '' },
      { color: '#d01c8b', label: 'High' },
    ],
  },
};

export function BaseLayerLegend({ layerId }: BaseLayerLegendProps) {
  const legend = LEGENDS[layerId];
  if (!legend) return null;

  return (
    <div className="text-[0.8125rem] text-slate-500">
      <div className="mb-2 text-base font-bold text-slate-900">{legend.title}</div>
      {legend.type === 'gradient' ? (
        <div className="flex flex-col gap-1.5">
          <div
            className="h-3 w-full min-w-[120px] rounded-md"
            style={{
              background: `linear-gradient(to right, ${legend.items.map((i) => i.color).join(', ')})`,
            }}
          />
          <div className="flex justify-between text-xs">
            <span>{legend.items[0]?.label ?? ''}</span>
            <span>{legend.items[legend.items.length - 1]?.label ?? ''}</span>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-1">
          {legend.items.map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <span
                className="h-3.5 w-3.5 shrink-0 rounded border border-black/10"
                style={{ background: item.color }}
              />
              <span className="text-[0.75rem]">{item.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
