# GEE Tiles Server (Balochistan only)

Serves Google Earth Engine map tiles for NDVI, LST, LULC, NDBI, and Elevation **clipped to the Balochistan boundary**. The frontend requests tile credentials from this server and displays only data inside Balochistan.

## Prerequisites

1. **Authenticate GEE** (once):
   ```bash
   cd server/gee_auth
   pip install -r requirements.txt
   python authenticate_gee.py
   ```

2. **Install tile server deps**:
   ```bash
   cd server/gee_tiles
   pip install -r requirements.txt
   ```

## Run

From the **dashboard** directory:

```bash
python server/gee_tiles/app.py
```

Server listens on `http://localhost:5000`. The Vite dev server proxies `/api` to this port.

## API

- **GET /api/gee/tiles?layer={ndvi|lst|lulc|ndbi|elevation}&year=2024**  
  Returns `{ "mapid": "...", "token": "..." }` for use with `https://earthengine.googleapis.com/map/{mapid}/{z}/{x}/{y}?token={token}`.

## Layers (GEE datasets, clipped to Balochistan)

| Layer     | Source | Notes |
|----------|--------|--------|
| NDVI     | MODIS/061/MOD13A2 | Year mean |
| LST      | MODIS/061/MOD11A2 | Year mean, °C |
| LULC     | ESA WorldCover v200 2021 / v100 2020 | By year |
| NDBI     | MODIS/061/MOD09A1 | (SWIR−NIR)/(SWIR+NIR), year mean |
| Elevation| USGS/SRTMGL1_003 | Static DEM |
