"""
GEE tile server: serves mapid/token for layers clipped to Balochistan only.
Run: python -m server.gee_tiles.app  (from dashboard/) or python app.py (from server/gee_tiles/)
Requires: ee authenticated (run server/gee_auth/authenticate_gee.py first).
"""
import json
import os
from pathlib import Path

from flask import Flask, jsonify, request
from flask_cors import CORS

# Resolve Balochistan boundary path (public folder in dashboard)
SCRIPT_DIR = Path(__file__).resolve().parent
DASHBOARD_ROOT = SCRIPT_DIR.parent.parent
BOUNDARY_PATH = DASHBOARD_ROOT / "public" / "balochistan_boundary.geojson"
if not BOUNDARY_PATH.exists():
    BOUNDARY_PATH = SCRIPT_DIR / "balochistan_boundary.geojson"

app = Flask(__name__)
CORS(app)

# Lazy init GEE to avoid import-time auth
_ee_initialized = False
_roi = None


def get_roi():
    import ee
    global _roi
    if _roi is not None:
        return _roi
    init_ee()
    with open(BOUNDARY_PATH, encoding="utf-8") as f:
        feat = json.load(f)
    geom = feat.get("geometry")
    if not geom:
        raise ValueError("No geometry in boundary GeoJSON")
    _roi = ee.Geometry(geom)
    return _roi


def init_ee():
    global _ee_initialized
    if _ee_initialized:
        return
    import ee
    import tempfile
    project = os.environ.get("GEE_PROJECT", "urban-growth-463811")
    # Production: service account from file path or from JSON in env (Render/Railway)
    creds_path = os.environ.get("GOOGLE_APPLICATION_CREDENTIALS")
    json_str = os.environ.get("GEE_SERVICE_ACCOUNT_JSON")
    if json_str and not (creds_path and os.path.isfile(creds_path)):
        with tempfile.NamedTemporaryFile(mode="w", suffix=".json", delete=False) as f:
            f.write(json_str)
            creds_path = f.name
    if creds_path and os.path.isfile(creds_path):
        with open(creds_path, encoding="utf-8") as f:
            key_data = json.load(f)
        email = key_data.get("client_email") or key_data.get("client_id")
        if not email:
            raise ValueError("GEE key JSON must contain client_email or client_id")
        credentials = ee.ServiceAccountCredentials(email=email, key_file=creds_path)
        ee.Initialize(credentials, project=project)
    else:
        try:
            ee.Initialize(project=project)
        except Exception:
            ee.Authenticate()
            ee.Initialize(project=project)
    _ee_initialized = True


def get_ndvi_image(year):
    import ee
    roi = get_roi()
    start = f"{year}-01-01"
    end = f"{year}-12-31"
    col = (
        ee.ImageCollection("MODIS/061/MOD13A2")
        .filterDate(start, end)
        .filterBounds(roi)
        .select("NDVI")
    )
    img = col.mean().clip(roi)
    return img.visualize(
        min=0,
        max=9000,
        palette=["ffffff", "ce7e45", "df923d", "f1b555", "fcd163", "99b718", "74a901", "66a000", "529400", "3e8601", "207401", "056201", "004c00", "023b01", "012e01", "011d01", "011301"],
    )


def get_lst_image(year):
    import ee
    roi = get_roi()
    start = f"{year}-01-01"
    end = f"{year}-12-31"
    col = (
        ee.ImageCollection("MODIS/061/MOD11A2")
        .filterDate(start, end)
        .filterBounds(roi)
        .select("LST_Day_1km")
    )
    img = col.mean().multiply(0.02).subtract(273.15).clip(roi)
    return img.visualize(
        min=-20,
        max=45,
        palette=["040274", "040281", "0502a3", "0502b8", "0502ce", "0502e6", "0602ff", "235cb1", "307ef3", "269db1", "30c8e2", "32d3ef", "3be285", "3ff38f", "86e26f", "3ae237", "b5e22e", "d6e21f", "fff705", "ffd611", "ffb613", "ff8b13", "ff6e08", "ff500d", "ff0000", "de0101", "c21301", "a71001", "911003"],
    )


def get_lulc_image(year):
    import ee
    roi = get_roi()
    # ESA WorldCover: v200 = 2021 (ImageCollection), v100 = 2020 (ImageCollection)
    if year >= 2021:
        lc = ee.ImageCollection("ESA/WorldCover/v200").first().select("Map").clip(roi)
    else:
        lc = ee.ImageCollection("ESA/WorldCover/v100").first().select("Map").clip(roi)
    # Class values 10–100; use EE's built-in palette for discrete LULC
    return lc.visualize(
        min=10,
        max=100,
        palette=["006400", "ffbb22", "ffff4c", "f096ff", "fa0000", "b4b4b4", "f0f0f0", "0064c8", "0096a0", "00cf75", "fae6a0"],
    )


def get_ndbi_image(year):
    import ee
    roi = get_roi()
    start = f"{year}-01-01"
    end = f"{year}-12-31"
    col = (
        ee.ImageCollection("MODIS/061/MOD09A1")
        .filterDate(start, end)
        .filterBounds(roi)
    )
    img = col.mean().clip(roi)
    nir = img.select("sur_refl_b02")
    swir = img.select("sur_refl_b06")
    # NDBI = (SWIR - NIR) / (SWIR + NIR)
    ndbi = swir.subtract(nir).divide(swir.add(nir))
    return ndbi.visualize(min=-0.2, max=0.5, palette=["blue", "white", "red"])


def get_elevation_image(_year):
    import ee
    roi = get_roi()
    dem = ee.Image("USGS/SRTMGL1_003").clip(roi)
    return dem.visualize(
        min=0,
        max=4000,
        palette=["006633", "33ff66", "ffff00", "ff9933", "cc0000", "ffffff"],
    )


LAYER_FUNCS = {
    "ndvi": get_ndvi_image,
    "lst": get_lst_image,
    "lulc": get_lulc_image,
    "ndbi": get_ndbi_image,
    "elevation": get_elevation_image,
}


@app.route("/api/gee/tiles", methods=["GET"])
def get_tiles():
    layer = request.args.get("layer", "").lower()
    try:
        year = int(request.args.get("year", "2024"))
    except ValueError:
        year = 2024
    if layer not in LAYER_FUNCS:
        return jsonify({"error": f"Unknown layer: {layer}"}), 400
    try:
        import ee
        init_ee()
        img = LAYER_FUNCS[layer](year)
        result = img.getMapId()

        # getMapId can return dict or object; support both
        def get_val(obj, *keys):
            for k in keys:
                if isinstance(obj, dict) and k in obj:
                    return obj[k]
                if hasattr(obj, k):
                    return getattr(obj, k)
            return None

        mapid = get_val(result, "mapid", "mapId")
        token = get_val(result, "token") or ""
        tile_fetcher = get_val(result, "tile_fetcher")
        url_format = None
        if tile_fetcher is not None:
            url_format = get_val(tile_fetcher, "url_format")

        if url_format:
            return jsonify({"tileUrl": url_format})
        if not mapid:
            return jsonify({"error": "No mapid or url_format in getMapId response"}), 500

        # Build tile URL template for Leaflet: {z}, {x}, {y} (zoom, x, y)
        token_part = f"?token={token}" if token else ""
        tile_url = f"https://earthengine.googleapis.com/map/{mapid}/{{z}}/{{x}}/{{y}}{token_part}"
        return jsonify({
            "mapid": mapid,
            "token": token,
            "tileUrl": tile_url,
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)
