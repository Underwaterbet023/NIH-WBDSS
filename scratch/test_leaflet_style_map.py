import urllib.request
import urllib.parse
import json
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from PIL import Image
import numpy as np
import io

lat, lon = 23.0225, 72.5714
offset = 0.035  # ~6-8 km view matching user reference image
min_lat, max_lat = lat - offset, lat + offset
min_lon, max_lon = lon - offset, lon + offset
bbox_str = f"{min_lon},{min_lat},{max_lon},{max_lat}"

# 1. Fetch Real High-Res Satellite Imagery (Esri World Imagery)
sat_url = f"https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox={bbox_str}&bboxSR=4326&imageSR=4326&size=1280,960&f=image"
req_sat = urllib.request.Request(sat_url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
with urllib.request.urlopen(req_sat) as resp:
    sat_img = Image.open(io.BytesIO(resp.read())).convert('RGB')

fig = plt.figure(figsize=(10, 7.5), dpi=200, facecolor='#090d16')
ax = fig.add_subplot(111, facecolor='#090d16')

# Render Satellite Imagery
ax.imshow(sat_img, extent=[min_lon, max_lon, min_lat, max_lat], aspect='auto')

# 2. AOI Radius Buffer Circle (Dashed Cyan Line)
angles = np.linspace(0, 2*np.pi, 100)
r_deg = 0.022  # ~2.5 km buffer
circle_lons = lon + r_deg * np.cos(angles)
circle_lats = lat + r_deg * np.sin(angles)
ax.plot(circle_lons, circle_lats, color='#38bdf8', linewidth=2.0, linestyle='--', zorder=8, label='10 km AOI Buffer Boundary')

# 3. Search Center Target Marker
ax.scatter([lon], [lat], color='#ef4444', marker='v', s=240, edgecolors='white', linewidth=1.5, zorder=12)
ax.text(lon, lat + 0.002, "SEARCH CENTER", color='white', fontsize=8, weight='bold', ha='center', va='bottom',
        bbox=dict(boxstyle='round,pad=0.2', facecolor='#090d16', alpha=0.8, edgecolor='#38bdf8'))

# 4. Numbered Candidate MAR Sites with suitability scores
candidate_sites = [
    {"num": "1", "score": "78%", "lat": lat + 0.006, "lon": lon - 0.004, "color": "#10b981", "type": "site"},
    {"num": "2", "score": "71%", "lat": lat - 0.005, "lon": lon + 0.003, "color": "#10b981", "type": "site"},
    {"num": "3", "score": "64%", "lat": lat + 0.008, "lon": lon + 0.006, "color": "#f59e0b", "type": "site"},
    {"num": "4", "score": "52%", "lat": lat - 0.007, "lon": lon - 0.005, "color": "#ef4444", "type": "site"},
    {"num": "OW", "score": "Obs Well", "lat": lat + 0.012, "lon": lon - 0.008, "color": "#f97316", "type": "well"},
    {"num": "BW", "score": "Borewell", "lat": lat - 0.011, "lon": lon + 0.010, "color": "#3b82f6", "type": "well"}
]

for st in candidate_sites:
    if st["type"] == "site":
        ax.scatter([st["lon"]], [st["lat"]], color=st["color"], marker='o', s=160, edgecolors='white', linewidth=1.5, zorder=11)
        ax.text(st["lon"], st["lat"], st["num"], color='white', fontsize=7.5, weight='bold', ha='center', va='center', zorder=12)
        ax.text(st["lon"], st["lat"] - 0.0018, f"Site {st['num']} ({st['score']})", color='white', fontsize=6.5, weight='bold', ha='center', va='top',
                bbox=dict(boxstyle='round,pad=0.15', facecolor='#090d16', alpha=0.75, edgecolor='none'))
    else:
        ax.scatter([st["lon"]], [st["lat"]], color=st["color"], marker='h', s=140, edgecolors='white', linewidth=1.2, zorder=11)
        ax.text(st["lon"], st["lat"] + 0.0015, st["num"], color='white', fontsize=6.5, weight='bold', ha='center', va='bottom',
                bbox=dict(boxstyle='round,pad=0.15', facecolor='#090d16', alpha=0.75, edgecolor='none'))

# 5. Top-Left Floating Title Card (Matching User Image)
title_box_text = f"Candidate MAR Site Locations - Ahmedabad\nCENTER: {lat:.4f}°N, {lon:.4f}°E  |  CRS: EPSG:4326"
ax.text(min_lon + 0.002, max_lat - 0.002, title_box_text, color='white', fontsize=8, weight='bold', va='top', ha='left',
        bbox=dict(boxstyle='square,pad=0.5', facecolor='#0f172a', alpha=0.85, edgecolor='#38bdf8', linewidth=1))

# 6. Bottom-Right Floating Map Legend Card (Matching User Image)
legend_elements = [
    mpatches.Patch(color='#10b981', label='Excellent Site (>70%)'),
    mpatches.Patch(color='#f59e0b', label='Moderate Site (55%-70%)'),
    mpatches.Patch(color='#ef4444', label='Poor Site (<55%)'),
    mpatches.Patch(color='#f97316', label='Observation Well (OW)'),
    mpatches.Patch(color='#3b82f6', label='Borewell (BW)'),
    mpatches.Patch(color='#38bdf8', label='-- 10 km AOI Radius Buffer')
]
leg = ax.legend(handles=legend_elements, loc='lower right', fontsize=7, facecolor='#0f172a', edgecolor='#1e293b', labelcolor='white', framealpha=0.9, title="MAP LEGEND", title_fontsize=8)
leg.get_title().set_color('white')
leg.get_title().set_weight('bold')

# 7. Axis Ticks & Dark Border Formatting
ax.set_xlim(min_lon, max_lon)
ax.set_ylim(min_lat, max_lat)
ax.tick_params(axis='x', colors='white', labelsize=7)
ax.tick_params(axis='y', colors='white', labelsize=7)
ax.spines['top'].set_color('#1e293b')
ax.spines['bottom'].set_color('#1e293b')
ax.spines['left'].set_color('#1e293b')
ax.spines['right'].set_color('#1e293b')

plt.savefig("test_leaflet_style_map.png", bbox_inches='tight', facecolor='#090d16')
print("Saved test_leaflet_style_map.png successfully!")
