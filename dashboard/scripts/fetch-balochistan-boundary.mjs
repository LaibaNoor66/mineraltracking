#!/usr/bin/env node
/**
 * Fetches GADM Pakistan Admin 1 and writes the Balochistan feature (edge-by-edge)
 * to public/balochistan_boundary.geojson. Run once: node scripts/fetch-balochistan-boundary.mjs
 * Same administrative boundary data used in GEE (FAO/GADM).
 */
const GADM_URL = 'https://geodata.ucdavis.edu/gadm/gadm4.1/json/gadm41_PAK_1.json';
const OUT_PATH = new URL('../public/balochistan_boundary.geojson', import.meta.url);

const res = await fetch(GADM_URL);
if (!res.ok) throw new Error(`GADM fetch failed: ${res.status}`);
const data = await res.json();
const balochistan = data.features?.find((f) => f.properties?.NAME_1 === 'Balochistan');
if (!balochistan) throw new Error('Balochistan feature not found in GADM');
await import('fs').then((fs) => fs.promises.writeFile(OUT_PATH, JSON.stringify(balochistan), 'utf8'));
console.log('Wrote edge-by-edge Balochistan boundary to public/balochistan_boundary.geojson');
