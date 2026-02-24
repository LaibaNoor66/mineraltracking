import { useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { HomeMap } from '../components/home/HomeMap';
import { MapSidebar } from '../components/home/MapSidebar';
import { AppHeader } from '../components/layout/AppHeader';
import { TopNav } from '../components/layout/TopNav';
import { Footer } from '../components/layout/Footer';

export type BaseMapId = 'osm' | 'carto-positron' | 'carto-dark' | 'esri-satellite';
export type BaseLayerId = 'lulc' | 'lst' | 'ndvi' | 'ndbi' | 'elevation' | null;

/** Last 5 years for layer comparison */
export const LAYER_YEAR_MIN = 2021;
export const LAYER_YEAR_MAX = 2025;

export function HomePage() {
  const [baseMap, setBaseMap] = useState<BaseMapId>('osm');
  const [baseLayer, setBaseLayer] = useState<BaseLayerId>(null);
  const [layerYear, setLayerYear] = useState(2024);

  return (
    <div className="flex  min-h-screen flex-col bg-slate-50">
      <AppHeader title="Minerals Tracking and Consulting" showLogo />
      <TopNav />
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto md:flex-row">
        <MapSidebar
          baseMap={baseMap}
          baseLayer={baseLayer}
          layerYear={layerYear}
          onBaseMapChange={setBaseMap}
          onBaseLayerChange={setBaseLayer}
          onLayerYearChange={setLayerYear}
        />
        <div className="relative min-h-[420px] min-w-0 flex-1 p-2 md:min-h-[70vh] md:p-3">
          <HomeMap baseMap={baseMap} baseLayer={baseLayer} layerYear={layerYear} />
        </div>
      </div>
      <Footer />
    </div>
  );
}
