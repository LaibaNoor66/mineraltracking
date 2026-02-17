"""
Authenticate and initialize Earth Engine with project urban-growth-463811.
Opens a link, you sign in and paste the code back, then GEE is initialized.

Run once:
  pip install -r requirements.txt
  py authenticate_gee.py
"""
import ee

# Project ID for Water Resources
PROJECT_ID = "urban-growth-463811"

# Step 1: Opens a link — sign in with your Google account and paste the code back
print("Authenticating Earth Engine (a link will open; paste the code when prompted)...")
ee.Authenticate()

# Step 2: Initialize Earth Engine with the project (recommended)
print("Initializing Earth Engine with project:", PROJECT_ID)
ee.Initialize(project=PROJECT_ID)

# Verify
print("Success. Earth Engine is initialized with project:", PROJECT_ID)
