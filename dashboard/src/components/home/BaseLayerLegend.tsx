import type { BaseLayerId } from '../../pages/HomePage';

interface BaseLayerLegendProps {
  layerId: NonNullable<BaseLayerId>;
}

const LEGENDS: Record<NonNullable<BaseLayerId>, { title: string; type: 'gradient' | 'discrete'; items: { color: string; label: string }[] }> = {
  lulc: {
    title: 'Land Use Land Cover (ESA WorldCover)',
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
    title: 'Land Surface Temperature',
    type: 'gradient',
    items: [
      { color: '#040274', label: 'Cool' },
      { color: '#0602ff', label: '' },
      { color: '#32d3ef', label: '' },
      { color: '#3ff38f', label: '' },
      { color: '#fff705', label: '' },
      { color: '#ff6e08', label: '' },
      { color: '#ff0000', label: '' },
      { color: '#911003', label: 'Warm' },
    ],
  },
  ndvi: {
    title: 'Normalized Difference Vegetation Index',
    type: 'gradient',
    items: [
      { color: '#ffffff', label: 'Low (Sparse)' },
      { color: '#fcd163', label: '' },
      { color: '#74a901', label: '' },
      { color: '#004c00', label: '' },
      { color: '#011301', label: 'High (Dense)' },
    ],
  },
  ndbi: {
    title: 'Normalized Difference Built-up Index',
    type: 'gradient',
    items: [
      { color: '#0000ff', label: 'Non Built-up' },
      { color: '#ffffff', label: '' },
      { color: '#ff0000', label: 'Built-up' },
    ],
  },
  elevation: {
    title: 'Elevation (shaded relief)',
    type: 'gradient',
    items: [
      { color: '#006633', label: 'Low' },
      { color: '#33ff66', label: '' },
      { color: '#ffff00', label: '' },
      { color: '#ff9933', label: '' },
      { color: '#cc0000', label: '' },
      { color: '#ffffff', label: 'High' },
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
