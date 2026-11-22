# HIGDSS: Hydrological Intelligence & Groundwater Decision Support System

HIGDSS is a production-grade, enterprise web platform built for scientists, water resource authorities, hydrologists, and policy makers. Fusing visual themes from NASA Mission Control, Palantir Foundry, and ArcGIS, the platform serves as a "billion-dollar government intelligence system" for monitoring, predicting, and replenishing groundwater reserves.

---

## Technical Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS, Recharts, React Three Fiber (Three.js), Zustand.
- **Backend**: FastAPI (Python), SQLAlchemy ORM, SQLite (convertible to PostgreSQL/TimescaleDB), WebSockets.
- **IoT & AI Stack**: ESP32 simulation, NASA POWER API (Precipitation, Temperature, Humidity, Wind, Solar), NASA SMAP (Soil Moisture), NASA GRACE (Subsurface Groundwater Anomalies), LSTM & XGBoost models.

---

## Directory Structure

```text
HIGDSS/
├── frontend/               # Next.js 15 React application
│   ├── src/
│   │   ├── app/            # App Router (layout.tsx, globals.css, page.tsx)
│   │   ├── components/
│   │   │   └── pages/      # 10 modular groups housing the 21 interactive tabs
│   │   └── store/          # Zustand global state manager (mock data, websocket feeds)
│   └── public/             # Serves static assets
│       ├── Images/         # Layout mocks 1 to 20
│       ├── Video/          # Scientific simulation feeds 1.mp4 to 5.mp4
│       ├── model/          # 3D textured mesh files (output.obj/output.mtl)
│       └── project.png     # Core 3D Groundwater Well visualization
│
├── backend/                # FastAPI Python server
│   ├── main.py             # Server endpoints, WS server, DB seeding
│   ├── database.py         # SQLAlchemy engine manager
│   ├── models.py           # DB tables (Station, Readings, Alerts, Predictions)
│   ├── schemas.py          # Pydantic validation schemas
│   ├── simulate_iot.py     # Simulated ESP32 node feeding telemetry to the API
│   └── requirements.txt    # Python dependencies list
```

---

## How to Run the Application

### 1. Launching the Frontend (Next.js)
Initialize the development server in simulation mode (runs out-of-the-box using simulated satellite feeds and local computations):
```bash
cd frontend
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the interactive dashboard.

### 2. Launching the Backend (FastAPI)
To transition from **Simulation Mode** to **Live Mode**, run the FastAPI server:
```bash
cd backend
python -m venv venv
venv\Scripts\activate      # On Windows
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```
This automatically initializes `higdss.db` and seeds 12 Indian telemetry stations (Ahmedabad, Delhi, Hamirpur, Mumbai, Jaipur, Bhopal, Lucknow, Patna, Guwahati, Jaisalmer, Raipur, and Chennai) with 24 hours of historical readings, active alerts, and pre-computed LSTM 90-day predictions.

### 3. Launching the ESP32 IoT Simulator
To simulate live ESP32 telemetry nodes sending pH, TDS, flow rates, solar voltage, and drawdown depths via WebSockets to the dashboard:
```bash
cd backend
python simulate_iot.py
```
On the frontend sidebar, toggle **Simulation Mode** to **Live** to connect to the active WebSocket stream on `ws://localhost:8000/ws/telemetry`.

---

## NASA & Climate API Integration

### 1. NASA POWER API Integration
We utilize the following point query parameters to gather meteorological indicators:
```text
https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M,PRECTOTCORR,RH2M,WS2M,ALLSKY_SFC_SW_DWN&community=RE&longitude=77.4126&latitude=28.6692&start=20240101&end=20241231&format=JSON
```
*   `T2M`: Temperature at 2 Meters (°C)
*   `PRECTOTCORR`: Precipitation (Rainfall mm)
*   `RH2M`: Relative Humidity at 2 Meters (%)
*   `WS2M`: Wind Speed at 2 Meters (m/s)
*   `ALLSKY_SFC_SW_DWN`: Solar Radiation (W/m²)

### 2. Geocoding Search Architecture
*   When a user searches for a city on the **Climate Intelligence** tab:
    1.  The query coordinates (Lat/Lon) are resolved using geocoding.
    2.  The backend queries the NASA API.
    3.  Data is parsed and returned to the dashboard.
    4.  The platform processes values to render **NIH-level Decision Support Impacts** (evaporation stress, aquifer drawdowns, soil infiltration limits, SPI drought risk rating).
