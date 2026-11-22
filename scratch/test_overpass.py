import urllib.request
import urllib.parse
import json
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from PIL import Image
import io

lat, lon = 23.0225, 72.5714
min_lat, max_lat = lat - 0.15, lat + 0.15
min_lon, max_lon = lon - 0.15, lon + 0.15
bbox_str = f"{min_lon},{min_lat},{max_lon},{max_lat}"

# 1. Fetch Real Satellite Imagery
sat_url = f"https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox={bbox_str}&bboxSR=4326&imageSR=4326&size=1024,1024&f=image"
req_sat = urllib.request.Request(sat_url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req_sat) as resp:
    sat_img = Image.open(io.BytesIO(resp.read()))

# 2. Fetch Real Boundaries and Labels overlay
ref_url = f"https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/export?bbox={bbox_str}&bboxSR=4326&imageSR=4326&size=1024,1024&f=image&transparent=true"
req_ref = urllib.request.Request(ref_url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req_ref) as resp:
    ref_img = Image.open(io.BytesIO(resp.read()))

# 3. Query Overpass API for real river channels & district boundary geometries
q = f"""
[out:json][timeout:15];
(
  way["waterway"="river"]({min_lat},{min_lon},{max_lat},{max_lon});
  way["waterway"="stream"]({min_lat},{min_lon},{max_lat},{max_lon});
  relation["boundary"="administrative"]({min_lat},{min_lon},{max_lat},{max_lon});
);
out geom;
"""
url_overpass = "https://overpass-api.de/api/interpreter?data=" + urllib.parse.quote(q)
req_op = urllib.request.Request(url_overpass, headers={'User-Agent': 'HIGDSS-GIS-Engine/1.0'})

river_paths = []
bound_paths = []

try:
    with urllib.request.urlopen(req_op, timeout=12) as resp:
        data = json.loads(resp.read().decode('utf-8'))
        for el in data.get('elements', []):
            tags = el.get('tags', {})
            geom = el.get('geometry', [])
            if not geom:
                continue
            lons = [pt['lon'] for pt in geom]
            lats = [pt['lat'] for pt in geom]
            if 'waterway' in tags:
                river_paths.append((lons, lats, tags.get('name', 'River')))
            elif 'boundary' in tags:
                bound_paths.append((lons, lats, tags.get('name', 'District Boundary')))
except Exception as e:
    print("Overpass error:", e)

print(f"Retrieved {len(river_paths)} real river segments and {len(bound_paths)} boundary segments!")

fig, ax = plt.subplots(figsize=(8, 7), dpi=200)

# Render Satellite Imagery
ax.imshow(sat_img, extent=[min_lon, max_lon, min_lat, max_lat], aspect='auto')

# Render Real River Channels
for lons, lats, name in river_paths:
    ax.plot(lons, lats, color='#0284c7', linewidth=2.5, alpha=0.95, zorder=8)

# Render Real Boundaries
for lons, lats, name in bound_paths:
    ax.plot(lons, lats, color='#f59e0b', linewidth=2.0, linestyle='--', alpha=0.9, zorder=7)

# Render Esri Reference Places / Roads overlay
ax.imshow(ref_img, extent=[min_lon, max_lon, min_lat, max_lat], aspect='auto', zorder=9)

# Location Star Marker
ax.scatter([lon], [lat], color='red', marker='*', s=320, edgecolors='white', linewidth=2, zorder=12, label=f"Search Target ({lat:.4f}°N, {lon:.4f}°E)")

ax.set_xlim(min_lon, max_lon)
ax.set_ylim(min_lat, max_lat)
ax.set_title("Publication GIS Map - Ahmedabad (Real Satellite + OSM Vector Hydrography)", fontsize=11, weight='bold', color='#1e3a8a')
ax.set_xlabel("Longitude (°E)", fontsize=9)
ax.set_ylabel("Latitude (°N)", fontsize=9)
ax.grid(True, linestyle=':', alpha=0.5, color='white')
ax.legend(loc='lower right', fontsize=8)

plt.savefig("test_publication_gis.png", bbox_inches='tight')
print("Saved test_publication_gis.png!")
