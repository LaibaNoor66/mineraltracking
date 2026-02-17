# Minerals Tracking & Consulting — Features

This document describes what each part of the application does and what the user sees or can do.

---

## 1. Main navigation

- Links: **Home**, **Water & Reko Diq**, **District profiles**, **Events**, **Mineral news**.
- Current page is indicated as the active tab.
- Space and a line separate the nav from the main content.

---

## 2. Home page

- **Interactive map**
  - Map centered on Balochistan (Pakistan).
  - Balochistan boundary outline from local GeoJSON.
  - Zoom controls (+ / −) in the corner.
  - Attribution shows OSM; when a base layer is active, Google Earth Engine is also shown.

- **Map sidebar (left)**
  - **Map tab**
    - Choose base map: OpenStreetMap, CartoDB Positron, CartoDB Dark, Satellite (Esri). Map updates to the selected base.
  - **Layers tab**
    - Choose base layer: None, LULC, LST, NDVI, NDBI, Elevation. Map shows the selected layer over the base map.
    - **Compare by year:** Slider (2021–2025) for time-aware layers (NDVI, LST, LULC, NDBI). Layer data updates to the selected year.
    - **Legend:** When a base layer is selected, a legend shows category labels and source (Google Earth Engine).
  - Sidebar height matches the map panel on desktop; content scrolls when long.

- **Base layers (Google Earth Engine)**
  - **LULC** — Land Use / Land Cover; legend shows category names.
  - **LST** — Land Surface Temperature; legend from coolest to hottest.
  - **NDVI** — Normalized Difference Vegetation Index; legend shows vegetation categories.
  - **NDBI** — Normalized Difference Built-up Index; legend shows built-up categories.
  - **Elevation** — Elevation overlay over the base map.

---

## 3. Water & Reko Diq (Hydrology)

- **Dashboard**
  - Title “Hydrology”.
  - Filters, KPI cards, map, charts, table, and Reko Diq section.

- **Filters**
  - Category filter: All, Community, Security, Mining, Reko Diq (or similar).
  - Changing the filter updates which water points and data are shown on the map, charts, and table.

- **KPI cards**
  - Show summary metrics for water points and related indicators.

- **Map**
  - Displays water points by category (Community, Security, Mining); each category is visually distinct.
  - Reko Diq / mining lease area is shown when “All” or “Reko Diq” is selected.
  - Base map: OpenStreetMap.

- **Charts**
  - Water points by category (pie or bar).
  - Water points by type of water source.
  - Other hydrology visualizations as configured.

- **Table**
  - List of water/hydrology records; supports sort and search.
  - Data comes from Excel (e.g. `Hydrology_data.xlsx`) in the public folder.

- **Reko Diq section**
  - Dedicated block showing Reko Diq project–related data and context.

- **Mineral news sidebar**
  - Shows “Mineral resources news” with latest headlines (from GNews).
  - Each item links to the full article; “See all” goes to the news page.
  - If an article has no image or the image fails to load, a “News” placeholder is shown.

---

## 4. District profiles

- **Data**
  - Balochistan district-level data (e.g. from `balochistan_districts_cleaned.csv`): population, literacy, health, infrastructure, education, crops, etc.

- **Filters**
  - Search by district name or crops; list and charts update.
  - Literacy filter (e.g. below 50%, 50–70%, above 70%).
  - Improved water filter (e.g. below 50%, 50–80%, above 80%).
  - Displays result count (e.g. “Showing X of Y districts”).

- **KPI cards**
  - Show districts count, total population, average literacy (%), hospital beds, etc.
  - Tooltips explain what each metric means.

- **Charts**
  - **Population by district (top 12)** — Bar chart of population by district.
  - **Literacy rate by district (top 10)** — Line chart with Overall, Male, and Female literacy.
  - **Health facilities (count)** — Donut: Hospital beds, RHCs, BHUs, Dispensaries.
  - **Infrastructure (avg. coverage %)** — Horizontal bars: Improved water %, Electricity %, Natural gas %.

- **Interactive map**
  - Districts from GeoJSON (e.g. `Districts.geojson`).
  - **Click a district** → side panel shows:
    - Population & households
    - Education & literacy
    - Health (hospitals, RHCs, BHUs, dispensaries, doctors, beds)
    - Infrastructure (improved water %, electricity %, natural gas %)
  - On load, the first district in the data is selected and its details are shown in the panel.
  - Instruction text: “Click any district to view details in the panel →”.

- **Table**
  - Sortable table of districts with search (district name, crops).
  - Columns show key indicators.

---

## 5. Events (ACLED-style dashboard)

- **Data**
  - Events data (e.g. ACLED or similar) from API or static JSON.

- **Filter bar**
  - Date range, region, event type, or other filters as configured. Results update when filters change.

- **KPI cards**
  - Show total events, fatalities, or other summary metrics.

- **Map**
  - Events displayed by location on a map. Base map: OpenStreetMap.

- **Charts**
  - **Events over time** — Time series (e.g. by year).
  - **Fatalities over time**
  - **Disorder type** — Pie or similar breakdown.
  - Map and “events over time” chart are given more space; chart has fixed height for readability.

- **Events table**
  - Sortable, filterable table of events.

---

## 6. Mineral news

- **Data**
  - GNews API (query: “mining mineral resources”). Requires optional `VITE_GNEWS_API_KEY` in `.env`.
  - Results are ordered so Balochistan-related articles (Balochistan, Reko Diq, Quetta, Gwadar, Chagai) appear first.
  - Same-day results are cached in `localStorage`; cache is only used if it has at least 2 articles and is only updated when a fetch returns at least 2 articles.

- **Filtering and ordering**
  - Articles from a list of reliable domains are preferred (to improve link reliability).
  - Redirect/tracking URL patterns are excluded.
  - Articles without images are included; a “News” placeholder is shown when the image is missing or fails to load.

- **News page**
  - Grid of article cards (e.g. 3 columns on large screens).
  - Each card shows: image (or placeholder), title, description, source, date, “Read more”.
  - **Click a card** → modal opens with full description and “Read full article →” (opens in new tab).
  - **Refresh** button refetches and clears cache.
  - If there are no articles (e.g. missing API key or no results), an empty-state message is shown.

- **Mineral news sidebar (e.g. on Hydrology)**
  - Compact list of latest mineral news; “See all” links to the full news page.
  - Same data and link behavior as the news page.

---

## 7. Accessibility and responsive behavior

- **Accessibility**
  - Focus is visible on interactive elements.
  - ARIA is used where relevant (e.g. nav labels, modal title).
  - Links and buttons are keyboard-usable.

- **Responsive**
  - Layout adapts for mobile and desktop (e.g. map and sidebar stack on small screens; grid columns and chart sizes adjust).

---

## 8. Technical stack

- **Frontend:** React, TypeScript, Vite
- **Styling:** Tailwind CSS, custom CSS (e.g. for Leaflet)
- **Maps:** Leaflet, react-leaflet
- **Charts:** Recharts
- **Data:** Local CSV/Excel/GeoJSON, optional GNews API and ACLED (or similar) API
- **Routing:** React Router (/, /news, /dashboard, /districts, /hydrology)

---

## 9. Environment and setup

- **GNews (optional)**  
  - Set `VITE_GNEWS_API_KEY` in `.env` for live mineral news.  
  - Without it, the news page and sidebar show placeholders or an empty state.

- **Data files (examples)**  
  - `public/balochistan_boundary.geojson` — Home map boundary  
  - `public/Districts.geojson` — District profiles map  
  - `public/Hydrology_data.xlsx` (or similar) — Water & Reko Diq  
  - District CSV for district profiles (path as used in `useDistrictsData`)

- **APIs (if used)**  
  - GNews: `https://gnews.io/api/v4/search?...`  
  - Google Earth Engine tile API for home base layers  
  - ACLED or similar for Events (as configured in `useAcledData`)

---

This list describes what the application does and displays. For implementation details, see the source files under `src/`.
