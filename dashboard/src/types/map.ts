export type BaseMapId = 'carto-positron' | 'carto-dark' | 'esri-satellite' | 'google-terrain';

export const BASE_MAP_URL_RECORD: Record<BaseMapId, { url: string; attribution: string }> = {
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
    'google-terrain': {
        url: 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
        attribution: '&copy; <a href="https://www.google.com/maps">Google Maps</a>',
    },
};

export const BASE_MAPS: { id: BaseMapId; label: string }[] = [
    { id: 'carto-positron', label: 'CartoDB Positron' },
    { id: 'carto-dark', label: 'CartoDB Dark' },
    { id: 'esri-satellite', label: 'Satellite (Esri)' },
    { id: 'google-terrain', label: 'Terrain (Google)' },
];
