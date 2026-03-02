import { useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { HomeMap } from '../components/home/HomeMap';
import { AppHeader } from '../components/layout/AppHeader';
import { TopNav } from '../components/layout/TopNav';
import { Footer } from '../components/layout/Footer';

import { useDistrictsData } from '../data/useDistrictsData';
import { useAcledData } from '../data/useAcledData';
import { useHydrologyData } from '../data/useHydrologyData';
import { useRekoDiqData } from '../data/useRekoDiqData';

export type BaseMapId = 'carto-positron' | 'carto-dark' | 'esri-satellite' | 'google-terrain';
export type BaseLayerId = 'lulc' | 'lst' | 'ndvi' | 'ndbi' | 'elevation' | null;
export type EnvLayerId = 'minerals' | 'districts' | 'events' | null;

/** Last 5 years for layer comparison */
export const LAYER_YEAR_MIN = 2021;
export const LAYER_YEAR_MAX = 2025;

import { MapSidebar, type TabId } from '../components/home/MapSidebar';

export function HomePage() {
  const [baseMap, setBaseMap] = useState<BaseMapId>('google-terrain');
  const [baseLayer, setBaseLayer] = useState<BaseLayerId>(null);
  const [envLayer, setEnvLayer] = useState<EnvLayerId>(null);
  const [layerYear, setLayerYear] = useState(2024);
  const [activeTab, setActiveTab] = useState<TabId>('map');
  const [showRoads, setShowRoads] = useState(false);

  const { records: hydrologyRecords } = useHydrologyData();
  const { data: rekoDiqData } = useRekoDiqData();
  const { districts: districtsData } = useDistrictsData();
  const { events: acledEvents } = useAcledData();

  return (
    <div className="flex  min-h-screen flex-col bg-slate-50">
      <AppHeader title="Minerals Tracking and Consulting" showLogo />
      <TopNav
        baseLayer={baseLayer}
        envLayer={envLayer}
        layerYear={layerYear}
        showRoads={showRoads}
        onShowRoadsChange={setShowRoads}
        onBaseLayerChange={setBaseLayer}
        onEnvLayerChange={setEnvLayer}
        onLayerYearChange={setLayerYear}
      />
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto md:flex-row">
        <MapSidebar
          baseMap={baseMap}
          baseLayer={baseLayer}
          envLayer={envLayer}
          layerYear={layerYear}
          activeTab={activeTab}
          showRoads={showRoads}
          onShowRoadsChange={setShowRoads}
          onTabChange={setActiveTab}
          onBaseMapChange={setBaseMap}
          onBaseLayerChange={setBaseLayer}
          onEnvLayerChange={setEnvLayer}
          onLayerYearChange={setLayerYear}
          hydrologyData={hydrologyRecords}
          rekoDiqData={rekoDiqData}
        />
        <div className="relative min-h-[420px] min-w-0 flex-1 p-2 md:min-h-[70vh] md:p-3">
          <HomeMap
            baseMap={baseMap}
            baseLayer={baseLayer}
            envLayer={envLayer}
            layerYear={layerYear}
            activeTab={activeTab}
            showRoads={showRoads}
            hydrologyData={hydrologyRecords}
            rekoDiqData={rekoDiqData}
            districtsData={districtsData}
            acledEvents={acledEvents}
          />
        </div>
      </div>
      <Footer />
    </div>
  );
}
