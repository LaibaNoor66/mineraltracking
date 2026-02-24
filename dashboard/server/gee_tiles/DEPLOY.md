# Deploying the GEE tile server (LST, LULC, NDVI, NDBI, elevation)

The Flask app in this folder serves Google Earth Engine map tiles for the dashboard. To have layers work in **production** (e.g. with the frontend on Vercel), deploy this app to **PythonAnywhere**, **Render**, or **Railway** and point the frontend at it.

## 1. Google Earth Engine service account (required for production)

Locally you can use `ee.Authenticate()` (interactive). On a server you must use a **service account**.

1. **Google Cloud Console** → your project (e.g. `gee-flood-service`) → IAM & Admin → Service Accounts → Create. Download the JSON key.
2. **Earth Engine** → Register the service account email in your project (Settings → Service accounts) and grant it access to the Earth Engine API. That is enough for public datasets (MODIS, ESA WorldCover, USGS SRTM); you only need extra asset grants for private or project-specific assets.
3. Keep the JSON key secret (never commit it). You will pass it to your host via env.

4. **Grant the service account permission to use the project (fixes "Caller does not have required permission")**  
   The **caller** is the **service account** (the email in your JSON key, e.g. `gee-service-account@gee-flood-service.iam.gserviceaccount.com`), not your user. In **Google Cloud Console** → select project (e.g. `gee-flood-service`) → **IAM & Admin** → **IAM**. Find (or add) the **service account** as a principal and grant it the role **Service Usage Consumer** (`roles/serviceusage.serviceUsageConsumer`). If you only added the role to your user, the app (which runs as the service account) will still get the error. After changing IAM, wait 5–10 minutes for propagation, then retry.

## 2. Deploy to PythonAnywhere (free, no card required)

1. **Sign up** at [pythonanywhere.com](https://www.pythonanywhere.com) (free account).
2. **Get your code on the server**
   - **Consoles** → **Bash** → clone or upload so the **dashboard** folder is available (e.g. `/home/yourusername/waterresources/dashboard` with `server/` and `public/` inside it).
   - Ensure `dashboard/public/balochistan_boundary.geojson` exists.
3. **Create virtualenv and install dependencies** (in Bash, from the dashboard directory):
   ```bash
   cd /home/laibanoorr/mineraltracking/dashboard
   python3 -m venv venv
   source venv/bin/activate
   pip install --upgrade pip
   pip install -r server/gee_tiles/requirements.txt
   ```
4. **Set environment variables**  
   In the **Web** tab → your web app → **Environment variables** (or in the WSGI file if not available), add:
   - `GEE_PROJECT` = your GCP project ID
   - `GEE_SERVICE_ACCOUNT_JSON` = **full contents** of your service account JSON (paste as one value)
5. **Create the web app**
   - **Web** → **Add a new web app** → **Manual configuration** → **Python 3.x**.
   - **Source code / Working directory:** path to `dashboard` (e.g. `/home/yourusername/waterresources/dashboard`).
   - **Virtualenv:** `/home/yourusername/waterresources/dashboard/venv` (your actual path).
6. **Edit the WSGI file** (link under “WSGI configuration file”). Replace its contents with (fix the path for your username/repo):
   ```python
   import sys
   project_home = '/home/yourusername/waterresources/dashboard'
   if project_home not in sys.path:
       sys.path.insert(0, project_home)
   from server.gee_tiles.app import app
   application = app
   ```
   Save, then **Reload** your web app.
7. **Test:** open `https://yourusername.pythonanywhere.com/api/gee/tiles?layer=ndvi&year=2024` in a browser; you should get JSON.

Your tile server URL is **`https://yourusername.pythonanywhere.com`** (no trailing slash). Use it for `VITE_GEE_TILES_URL` in step 5 below.

## 3. Deploy to Render

1. **Render** → New → Web Service → Connect your repo.
2. **Root Directory:** `dashboard` (so `server/` and `public/` are available).
3. **Build Command:**  
   `pip install -r server/gee_tiles/requirements.txt`
4. **Start Command:**  
   `gunicorn -w 1 -b 0.0.0.0:$PORT --timeout 120 server.gee_tiles.app:app`
5. **Environment variables** (in Render dashboard):
   - `GEE_PROJECT` = your GCP project ID (e.g. `gee-flood-service`)
   - `GEE_SERVICE_ACCOUNT_JSON` = **paste the full contents** of your service account JSON key (one line or pretty-printed both work)
6. Ensure `dashboard/public/balochistan_boundary.geojson` exists in the repo.

After deploy, note the service URL (e.g. `https://gee-tiles-xxxx.onrender.com`).

## 4. Deploy to Railway (alternative)

1. **Railway** → New Project → Deploy from GitHub → select repo.
2. Set **Root Directory** to `dashboard`.
3. **Build:** `pip install -r server/gee_tiles/requirements.txt`
4. **Start:** `gunicorn -w 1 -b 0.0.0.0:$PORT --timeout 120 server.gee_tiles.app:app`
5. **Variables:** `GEE_PROJECT`, `GEE_SERVICE_ACCOUNT_JSON` (full JSON string).

Note the public URL (e.g. `https://your-app.up.railway.app`).

## 5. Point the frontend (Vercel) at the tile server

In **Vercel** → your dashboard project → Settings → Environment Variables, add:

- **Name:** `VITE_GEE_TILES_URL`  
- **Value:** your GEE tile service URL **with no trailing slash** (e.g. `https://yourusername.pythonanywhere.com` or `https://gee-tiles-xxxx.onrender.com`)

Redeploy the Vercel frontend so the new env is baked in. The home map will then request LST/LULC/NDVI/NDBI from your deployed Flask app and layers will work in production.

## 6. Local development

- Run the tile server from the **dashboard** directory:  
  `python -m server.gee_tiles.app`  
  (or `cd server/gee_tiles && python app.py` and ensure `public/balochistan_boundary.geojson` is reachable).
- For local frontend + Flask: use a Vite proxy to forward `/api/gee` to Flask, or set `VITE_GEE_TILES_URL=http://localhost:5000` when running the frontend in dev.
