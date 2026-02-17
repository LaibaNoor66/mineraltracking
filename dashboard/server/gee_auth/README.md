# GEE authentication (Python)

Authenticate and initialize Earth Engine with project **urban-growth-463811**: open a link, paste the code back (same flow as `ee.Authenticate()` in earthengine-api).

## Setup

```bash
cd dashboard/server/gee_auth
pip install -r requirements.txt
```

## Run (one time)

```bash
python authenticate_gee.py
```

1. A link will open (or be printed). Sign in with your Google account and complete the Earth Engine authorization.
2. When prompted, paste the authorization code back into the terminal and press Enter.
3. The script initializes Earth Engine with project `urban-growth-463811` and exits.

After this, Earth Engine credentials are stored on your machine and you can use `ee` and `geemap` in other Python scripts or notebooks with the same project.
