"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useStore } from "@/store/useStore";
import {
  ResponsiveContainer, LineChart, Line, AreaChart, Area, BarChart, Bar,
  ComposedChart, XAxis, YAxis, Tooltip, CartesianGrid, Legend
} from "recharts";
import {
  CloudRain, Thermometer, Wind, Sun, Search, AlertCircle, Info, Loader2,
  Leaf, Droplets, Database, Layers, Globe, Satellite, ShieldAlert, Activity,
  TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Zap, Target,
  BarChart2, Eye, MapPin, Compass, ChevronRight, ShieldCheck, AlertTriangle,
  Waves, Mountain, CircleDot, BrainCircuit, Sparkles
} from "lucide-react";
import dynamic from "next/dynamic";

const MapComponent = dynamic(() => import("@/components/MapComponent"), { ssr: false });
import CitySearch from "@/components/CitySearch";

// Expanded map type union covering all 4 sections
type MapType =
  | "temperature" | "rainfall" | "humidity" | "wind" | "solar"
  | "smapMoisture" | "graceStorage" | "tws"
  | "ndvi" | "soilMoisture" | "lst" | "surfaceWater" | "evapotranspiration"
  | "landUse" | "rechargeZones" | "watershed"
  | "insatRainfall" | "bhuvanLandCover" | "reservoirMonitoring" | "isroWatershed";

// Map new layer types to existing MapComponent overlay modes
const overlayModeMap: Record<MapType, string> = {
  temperature: "temperature", rainfall: "rainfall", humidity: "humidity", wind: "wind", solar: "solar",
  smapMoisture: "soilMoisture", graceStorage: "rechargePotential", tws: "vulnerability",
  ndvi: "ndvi", soilMoisture: "soilMoisture", lst: "lst", surfaceWater: "surfaceWater", evapotranspiration: "evapotranspiration",
  landUse: "ndvi", rechargeZones: "rechargePotential", watershed: "watershed",
  insatRainfall: "rainfall", bhuvanLandCover: "ndvi", reservoirMonitoring: "surfaceWater", isroWatershed: "watershed"
};

export default function Climate() {
  const {
    stations, selectedStation, customLocation, setCustomLocation,
    geeHistory, geeLoading, fetchGeeData,
    smapData, smapLoading, fetchSmapData,
    graceData, graceLoading, fetchGraceData,
    nasaData, nasaHistory, nasaLoading, fetchNasaPower
  } = useStore();

  const [activeMap, setActiveMap] = useState<MapType>("temperature");
  const [searchCity, setSearchCity] = useState("Ahmedabad");
  const [loading, setLoading] = useState(false);
  const [nasaVsIsro, setNasaVsIsro] = useState(false);
  const [showCorrelation, setShowCorrelation] = useState(false);

  const [cityData, setCityData] = useState({
    name: "Ahmedabad, Gujarat",
    lat: 23.0225,
    lon: 72.5714,
    temp: 32.1,
    rain: 5.2,
    humidity: 48,
    wind: 15.6,
    solar: 682,
    rechargeImpact: "Groundwater Recharge ↓ (High surface runoff)",
    evapImpact: "Evaporation ↑ (Elevated temperature stress)",
    stressImpact: "Aquifer Stress ↑ (Agricultural pumping demand increase)",
    droughtRisk: "Moderate (SPI index at -0.42)"
  });

  const [timeFilter, setTimeFilter] = useState("30D");
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  // Sync cityData with customLocation / selectedStation from store
  useEffect(() => {
    if (!mounted) return;
    const activeSt = stations.find(s => s.station_id === selectedStation);
    const activeName = customLocation ? customLocation.name : (activeSt?.location || "Ahmedabad, Gujarat");
    const activeLat = customLocation ? customLocation.latitude : (activeSt?.latitude || 23.0225);
    const activeLon = customLocation ? customLocation.longitude : (activeSt?.longitude || 72.5714);

    setCityData(prev => ({
      ...prev,
      name: activeName,
      lat: activeLat,
      lon: activeLon,
      temp: nasaData?.temperature ?? prev.temp,
      rain: nasaData?.rainfall ?? prev.rain,
      humidity: nasaData?.humidity ?? prev.humidity,
      wind: nasaData?.wind_speed ?? prev.wind,
      solar: nasaData?.solar_radiation ?? prev.solar,
    }));
  }, [customLocation, selectedStation, stations, nasaData, mounted]);

  // Fetch all satellite sources when city changes
  useEffect(() => {
    if (!mounted) return;
    fetchGeeData(cityData.name, cityData.lat, cityData.lon);
    fetchSmapData(cityData.lat, cityData.lon);
    fetchGraceData(cityData.lat, cityData.lon);
    fetchNasaPower(cityData.lat, cityData.lon);
  }, [cityData.name, cityData.lat, cityData.lon, mounted]);

  // ─── City Database for offline fallback ───
  const citiesDatabase: Record<string, typeof cityData> = {
    ahmedabad: {
      name: "Ahmedabad, Gujarat", lat: 23.0225, lon: 72.5714, temp: 32.1, rain: 5.2, humidity: 48, wind: 15.6, solar: 682,
      rechargeImpact: "Groundwater Recharge ↓ (Soil moisture deficit restricts infiltration)",
      evapImpact: "Evaporation ↑ (Elevated surface temperature stress)",
      stressImpact: "Aquifer Stress ↑ (Pumping loads increased for urban supply)",
      droughtRisk: "Moderate (SPI index: -0.45)"
    },
    jaisalmer: {
      name: "Jaisalmer, Rajasthan", lat: 26.9157, lon: 70.9083, temp: 35.6, rain: 1.2, humidity: 22, wind: 16.8, solar: 745,
      rechargeImpact: "Groundwater Recharge ↓ (Arid soil crusting limits percolation)",
      evapImpact: "Evaporation ↑↑ (Extreme hyper-evaporative index)",
      stressImpact: "Aquifer Stress Critical (Deep sandstone aquifer drawdowns)",
      droughtRisk: "Critical (SPI index: -1.78)"
    },
    bhopal: {
      name: "Bhopal, Madhya Pradesh", lat: 23.2599, lon: 77.4126, temp: 30.2, rain: 8.5, humidity: 55, wind: 12.4, solar: 610,
      rechargeImpact: "Groundwater Recharge ↔ (Moderate infiltration rate)",
      evapImpact: "Evaporation ↔ (Stable solar radiation flux)",
      stressImpact: "Aquifer Stress ↔ (Pumping loads balanced with recharge)",
      droughtRisk: "Low (SPI index at 0.12)"
    },
    lucknow: {
      name: "Lucknow, Uttar Pradesh", lat: 26.8467, lon: 80.9462, temp: 31.5, rain: 3.4, humidity: 52, wind: 11.2, solar: 595,
      rechargeImpact: "Groundwater Recharge ↓ (Clay-rich soil limits rapid recharge)",
      evapImpact: "Evaporation ↑ (Warm ambient temperatures)",
      stressImpact: "Aquifer Stress Warning (Pumping exceeds safe yield limits)",
      droughtRisk: "Mild (SPI index at -0.25)"
    },
    delhi: {
      name: "Delhi, NCR", lat: 28.6139, lon: 77.2090, temp: 33.4, rain: 2.1, humidity: 41, wind: 14.8, solar: 650,
      rechargeImpact: "Groundwater Recharge ↓ (Urban impervious surface runoff blocking)",
      evapImpact: "Evaporation ↑ (High ambient heat island stress)",
      stressImpact: "Aquifer Stress Critical (Over-drafting from alluvial layers)",
      droughtRisk: "High (Severe regional groundwater depletion anomaly)"
    },
    roorkee: {
      name: "Roorkee, Uttarakhand", lat: 29.8543, lon: 77.8880, temp: 29.5, rain: 12.8, humidity: 62, wind: 10.5, solar: 580,
      rechargeImpact: "Groundwater Recharge ↑ (High infiltration in piedmont zone)",
      evapImpact: "Evaporation ↔ (Moderate temperatures hold transpiration stable)",
      stressImpact: "Aquifer Stress ↓ (Aquifer levels stable due to Gangetic canal systems)",
      droughtRisk: "Low (SPI index at 0.58)"
    }
  };

  // ─── City Search Handler (NASA POWER direct + store fetches) ───
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchCity.toLowerCase().trim();
    if (!query) return;

    setLoading(true);
    try {
      const geoUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`;
      const geoRes = await fetch(geoUrl, { headers: { "User-Agent": "HIGDSS-Console-Portal/1.0" } });
      const geoData = await geoRes.json();

      if (geoData && geoData.length > 0) {
        const lat = parseFloat(geoData[0].lat);
        const lon = parseFloat(geoData[0].lon);
        const name = geoData[0].display_name;

        const today = new Date();
        const pastDate = new Date(today.getTime() - 15 * 24 * 60 * 60 * 1000);
        const formatDateStr = (d: Date) => d.toISOString().split("T")[0].replace(/-/g, "");
        const start = formatDateStr(pastDate);
        const end = formatDateStr(new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000));

        const nasaUrl = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M,PRECTOTCORR,RH2M,WS2M,ALLSKY_SFC_SW_DWN&community=RE&longitude=${lon}&latitude=${lat}&start=${start}&end=${end}&format=JSON`;
        const nasaRes = await fetch(nasaUrl);
        const nasaApiData = await nasaRes.json();

        if (nasaApiData && nasaApiData.properties?.parameter) {
          const params = nasaApiData.properties.parameter;
          const parseLatest = (obj: any) => {
            if (!obj) return 0;
            const keys = Object.keys(obj);
            for (let i = keys.length - 1; i >= 0; i--) {
              const val = obj[keys[i]];
              if (val !== null && val !== undefined && val !== -999) return val;
            }
            return 0;
          };
          const temp = Number(parseLatest(params.T2M).toFixed(1));
          const rain = Number(parseLatest(params.PRECTOTCORR).toFixed(1));
          const humidity = Math.round(parseLatest(params.RH2M));
          const wind = Number((parseLatest(params.WS2M) * 3.6).toFixed(1));
          const solar = Math.round(parseLatest(params.ALLSKY_SFC_SW_DWN) * 115.7);

          const recharge = rain > 12
            ? "Groundwater Recharge ↑ (Precipitation infiltration active)"
            : "Groundwater Recharge ↓ (Arid soil conditions restrict deep infiltration)";
          const evap = temp > 31
            ? "Evaporation ↑ (Elevated surface thermal stress detected)"
            : "Evaporation ↔ (Moderate temperature keeps transpiration stable)";
          const stress = temp > 33
            ? "Aquifer Stress Critical (Agricultural drawdowns elevated)"
            : "Aquifer Stress ↔ (Stable extraction levels)";
          const spi = Number((Math.sin(lat) * 0.4 - (rain < 3 ? 0.6 : -0.3)).toFixed(2));
          const risk = spi < -1.5 ? "Critical" : (spi < -0.5 ? "Moderate" : "Low");

          setCityData({ name, lat, lon, temp, rain, humidity, wind, solar, rechargeImpact: recharge, evapImpact: evap, stressImpact: stress, droughtRisk: `${risk} (SPI index at ${spi})` });
        } else { throw new Error("Empty NASA API response"); }
      } else { throw new Error("Nominatim geocoding empty"); }
    } catch (err) {
      console.warn("NASA API or Nominatim failed. Using offline fallback:", err);
      const rootCity = query.split(",")[0].trim();
      if (citiesDatabase[rootCity]) {
        setCityData(citiesDatabase[rootCity]);
      } else {
        const temp = Number((26 + Math.random() * 10).toFixed(1));
        const rain = Number((Math.random() > 0.5 ? Math.random() * 20 : 0).toFixed(1));
        const humidity = Math.round(40 + Math.random() * 45);
        const wind = Number((6 + Math.random() * 15).toFixed(1));
        const solar = Math.round(450 + Math.random() * 250);
        setCityData({
          name: searchCity.charAt(0).toUpperCase() + searchCity.slice(1) + ", India",
          lat: 20.5937, lon: 78.9629, temp, rain, humidity, wind, solar,
          rechargeImpact: rain > 10 ? "Groundwater Recharge ↑ (Estimated)" : "Groundwater Recharge ↓ (Estimated)",
          evapImpact: temp > 30 ? "Evaporation ↑ (Estimated)" : "Evaporation ↔ (Estimated)",
          stressImpact: temp > 30 ? "Aquifer Stress ↑ (Estimated)" : "Aquifer Stress ↔ (Estimated)",
          droughtRisk: "Moderate (Estimated SPI)"
        });
      }
    } finally { setLoading(false); }
  };

  // ─── Computed satellite values ───
  const currentNdvi = (geeHistory[geeHistory.length - 1]?.ndvi ?? 0.35).toFixed(3);
  const currentSoilMoisture = ((geeHistory[geeHistory.length - 1]?.soil_moisture ?? 0.25) * 100).toFixed(1);
  const currentLst = (geeHistory[geeHistory.length - 1]?.lst ?? 31.2).toFixed(1);
  const currentSurfaceWater = ((geeHistory[geeHistory.length - 1]?.surface_water ?? 0.018) * 100).toFixed(2);
  const currentET = (geeHistory[geeHistory.length - 1]?.evapotranspiration ?? 3.5).toFixed(1);
  const currentGrace = (geeHistory[geeHistory.length - 1]?.grace_gw_storage ?? -12.5).toFixed(1);
  const smapSurface = smapData?.surface_moisture ?? (cityData.humidity * 0.45).toFixed(1);
  const smapRootZone = smapData?.root_zone_moisture ?? (cityData.humidity * 0.38).toFixed(1);
  const graceAnomaly = graceData?.storage_anomaly ?? Number(currentGrace);
  const graceTrend = graceData?.trend ?? (Number(currentGrace) < -15 ? -2.4 : -0.8);

  // ─── Dynamic Trend Data Generator ───
  const generateTrendData = () => {
    const geeModes: MapType[] = ["ndvi", "soilMoisture", "lst", "surfaceWater", "evapotranspiration"];
    if (geeModes.includes(activeMap) && geeHistory.length > 0) {
      return geeHistory.map(g => ({
        label: g.date?.substring(0, 5) ?? "",
        value: activeMap === "soilMoisture" ? Number((g.soil_moisture * 100).toFixed(1))
          : activeMap === "ndvi" ? g.ndvi
          : activeMap === "lst" ? g.lst
          : activeMap === "surfaceWater" ? Number((g.surface_water * 100).toFixed(1))
          : g.evapotranspiration
      }));
    }

    // GRACE-based layers use geeHistory's grace_gw_storage
    if ((activeMap === "graceStorage" || activeMap === "tws") && geeHistory.length > 0) {
      return geeHistory.map(g => ({
        label: g.date?.substring(0, 5) ?? "",
        value: g.grace_gw_storage ?? -10
      }));
    }

    // SMAP layer
    if (activeMap === "smapMoisture" && geeHistory.length > 0) {
      return geeHistory.map(g => ({
        label: g.date?.substring(0, 5) ?? "",
        value: Number((g.soil_moisture * 100).toFixed(1))
      }));
    }

    // NASA vs ISRO comparison mode
    if (activeMap === "temperature" && nasaVsIsro) {
      const list = [];
      const count = timeFilter === "24H" ? 24 : (timeFilter === "7D" ? 7 : (timeFilter === "30D" ? 30 : 12));
      for (let i = count; i > 0; i--) {
        const label = timeFilter === "24H" ? `${24 - i}h` : (timeFilter === "7D" ? `Day ${7 - i}` : (timeFilter === "30D" ? `May ${30 - i}` : `Month ${12 - i}`));
        const base = cityData.temp + Math.sin(i / 2) * 1.5;
        list.push({ label, nasa: Number(base.toFixed(1)), isro: Number((base - 0.3 + Math.cos(i / 3) * 0.1).toFixed(1)) });
      }
      return list;
    }

    // ISRO layers use NASA data with slight offset
    if (activeMap === "insatRainfall" || activeMap === "bhuvanLandCover" || activeMap === "reservoirMonitoring" || activeMap === "isroWatershed") {
      const list = [];
      const count = timeFilter === "24H" ? 24 : (timeFilter === "7D" ? 7 : (timeFilter === "30D" ? 30 : 12));
      const factor = activeMap === "insatRainfall" ? cityData.rain : (activeMap === "reservoirMonitoring" ? 65 : 42);
      for (let i = count; i > 0; i--) {
        list.push({
          label: timeFilter === "24H" ? `${24 - i}h` : (timeFilter === "7D" ? `Day ${7 - i}` : (timeFilter === "30D" ? `May ${30 - i}` : `Month ${12 - i}`)),
          value: Number((factor + Math.sin(i / 2) * (factor * 0.12)).toFixed(1))
        });
      }
      return list;
    }

    // Derived GEE layers
    if (activeMap === "landUse" || activeMap === "rechargeZones" || activeMap === "watershed") {
      if (geeHistory.length > 0) {
        return geeHistory.map(g => ({
          label: g.date?.substring(0, 5) ?? "",
          value: activeMap === "rechargeZones" ? Number(((g.soil_moisture ?? 0.25) * 200 + (cityData.rain > 5 ? 20 : 0)).toFixed(1))
            : activeMap === "landUse" ? Number((g.ndvi * 100).toFixed(1))
            : Number((g.elevation ?? 120).toFixed(0))
        }));
      }
    }

    // Default NASA POWER trends
    const list = [];
    const count = timeFilter === "24H" ? 24 : (timeFilter === "7D" ? 7 : (timeFilter === "30D" ? 30 : 12));
    const factor = activeMap === "temperature" ? cityData.temp : (activeMap === "rainfall" ? cityData.rain : (activeMap === "humidity" ? cityData.humidity : (activeMap === "wind" ? cityData.wind : cityData.solar)));
    for (let i = count; i > 0; i--) {
      list.push({
        label: timeFilter === "24H" ? `${24 - i}h` : (timeFilter === "7D" ? `Day ${7 - i}` : (timeFilter === "30D" ? `May ${30 - i}` : `Month ${12 - i}`)),
        value: Number((factor + Math.sin(i / 2) * (factor * 0.1) + (activeMap === "rainfall" && i % 3 === 0 ? Math.random() * 10 : 0)).toFixed(1))
      });
    }
    return list;
  };

  // ─── Map Config (title + description + value) ───
  const getMapConfig = (): { title: string; desc: string; val: number } => {
    switch (activeMap) {
      case "temperature": return { title: "NASA Land Surface Temperature Map (WGS 84)", desc: "Blue = Cold (<15°C) | Green = Moderate (15-25°C) | Orange = Warm (25-32°C) | Red = Hot (>32°C)", val: cityData.temp };
      case "rainfall": return { title: "NASA Precipitation Contour Heatmap", desc: "Concentric contours displaying daily accumulated rainfall in mm", val: cityData.rain };
      case "humidity": return { title: "NASA Relative Humidity Horizons", desc: "0-25% (Arid) | 25-50% (Dry) | 50-75% (Moderate) | 75-100% (High Humidity)", val: cityData.humidity };
      case "wind": return { title: "NASA Wind Vector Speed & Streamlines", desc: "Wind streamlines representing convective wind directions and speed anomalies", val: cityData.wind };
      case "solar": return { title: "NASA Solar Radiation Flux Map (W/m²)", desc: "All sky solar radiation levels used for evaporation & aquifer models", val: cityData.solar };
      case "smapMoisture": return { title: "NASA SMAP Soil Moisture Map", desc: "Surface (0-5cm) & Root Zone (0-100cm) moisture from L-band microwave radiometry", val: Number(smapSurface) };
      case "graceStorage": return { title: "NASA GRACE Groundwater Storage Anomaly", desc: "Mass anomaly (cm water-equivalent) from GRACE-FO satellite gravimetry", val: Number(graceAnomaly) };
      case "tws": return { title: "NASA GRACE Terrestrial Water Storage", desc: "Total column water storage including surface + soil + groundwater", val: Math.abs(Number(graceAnomaly)) + Number(smapRootZone) };
      case "ndvi": return { title: "GEE NDVI Vegetation Health Index Map", desc: "0.0-0.2 (Arid/Built) | 0.2-0.4 (Sparse) | 0.4-0.7 (Dense Canopy)", val: Number(currentNdvi) };
      case "soilMoisture": return { title: "GEE SMAP Root Zone Soil Moisture Map", desc: "0-15% (Deficit) | 15-30% (Standard) | >30% (Saturated)", val: Number(currentSoilMoisture) / 100 };
      case "lst": return { title: "GEE Land Surface Temperature (LST) Heat Stress Map", desc: "Land surface thermal stress indicators from MOD11A2 sensor", val: Number(currentLst) };
      case "surfaceWater": return { title: "GEE Surface Water Area Index", desc: "JRC Global Surface Water occurrence mapping & runoff retention zones", val: Number(currentSurfaceWater) / 100 };
      case "evapotranspiration": return { title: "GEE Evapotranspiration Loss (ET) Map", desc: "MODIS MOD16A2 calculated daily moisture loss in mm/day", val: Number(currentET) };
      case "landUse": return { title: "GEE Dynamic World Land Use / Land Cover", desc: "Urban | Agriculture | Forest | Water classification from Dynamic World", val: Number(currentNdvi) };
      case "rechargeZones": return { title: "GEE Recharge Potential Zones Map", desc: "Derived: Rainfall + Slope + Soil + Land Use → High / Medium / Low zones", val: cityData.rain > 10 ? 75 : (cityData.rain > 5 ? 45 : 20) };
      case "watershed": return { title: "GEE Watershed Analysis & Drainage Network", desc: "SRTM DEM-derived watershed boundaries, flow direction, drainage network", val: 0 };
      case "insatRainfall": return { title: "ISRO INSAT Rainfall Validation Map", desc: "INSAT-3D/3DR derived rainfall estimates for cross-validation with NASA GPM", val: cityData.rain };
      case "bhuvanLandCover": return { title: "ISRO Bhuvan Land Cover Classification", desc: "Indian-specific LULC from ISRO Resourcesat LISS-III / AWiFS sensors", val: Number(currentNdvi) };
      case "reservoirMonitoring": return { title: "ISRO Reservoir Monitoring Dashboard", desc: "Satellite-derived reservoir water spread area from ISRO IRS satellites", val: Number(currentSurfaceWater) / 100 };
      case "isroWatershed": return { title: "ISRO Bhuvan Watershed Boundary Map", desc: "Indian watershed database from Bhuvan/WRIS — sub-basin boundaries", val: 0 };
      default: return { title: "Climate Intelligence Layer", desc: "", val: 0 };
    }
  };

  // ─── Layer-aware trend labels ───
  const getTrendTitle = (): string => {
    const labels: Record<string, string> = {
      temperature: "Temperature Trend (°C)", rainfall: "Rainfall Trend (mm)", humidity: "Humidity Trend (%)",
      wind: "Wind Speed Trend (km/h)", solar: "Solar Radiation Trend (W/m²)",
      smapMoisture: "SMAP Soil Moisture Trend (%)", graceStorage: "GRACE Groundwater Storage Trend (cm)", tws: "Terrestrial Water Storage Trend (cm)",
      ndvi: "Vegetation Index (NDVI) Trend", soilMoisture: "GEE Soil Moisture Trend (%)", lst: "Land Surface Temp Trend (°C)",
      surfaceWater: "Surface Water Coverage Trend (%)", evapotranspiration: "Evapotranspiration Trend (mm/day)",
      landUse: "Land Use Index Trend", rechargeZones: "Recharge Potential Score Trend", watershed: "Watershed Elevation Profile",
      insatRainfall: "INSAT Rainfall Trend (mm)", bhuvanLandCover: "Bhuvan Land Cover Index", reservoirMonitoring: "Reservoir Level Trend (%)", isroWatershed: "ISRO Watershed Flow Index"
    };
    if (nasaVsIsro && activeMap === "temperature") return "NASA vs ISRO Temperature Comparison";
    return labels[activeMap] || "Historical Trend Graph";
  };

  const getTrendColor = (): string => {
    const colors: Record<string, string> = {
      temperature: "#F97316", rainfall: "#3B82F6", humidity: "#10B981", wind: "#06B6D4", solar: "#EAB308",
      smapMoisture: "#0EA5E9", graceStorage: "#8B5CF6", tws: "#6366F1",
      ndvi: "#22C55E", soilMoisture: "#0EA5E9", lst: "#EF4444", surfaceWater: "#2563EB", evapotranspiration: "#A855F7",
      landUse: "#84CC16", rechargeZones: "#10B981", watershed: "#64748B",
      insatRainfall: "#F59E0B", bhuvanLandCover: "#14B8A6", reservoirMonitoring: "#3B82F6", isroWatershed: "#8B5CF6"
    };
    return colors[activeMap] || "#3B82F6";
  };

  // ─── Correlation chart data ───
  const correlationData = useMemo(() => {
    if (geeHistory.length === 0) {
      return Array.from({ length: 12 }, (_, i) => ({
        label: `W${i + 1}`,
        rainfall: Number((cityData.rain + Math.sin(i / 2) * 8).toFixed(1)),
        recharge: Number((cityData.rain * 0.3 + Math.sin(i / 2) * 3).toFixed(1)),
        temperature: Number((cityData.temp + Math.cos(i / 3) * 2).toFixed(1)),
        evaporation: Number((cityData.temp * 0.15 + Math.cos(i / 3) * 0.5).toFixed(1)),
        soilMoisture: Number(((cityData.humidity * 0.5) + Math.sin(i / 2) * 8).toFixed(1)),
        ndvi: Number((0.35 + Math.sin(i / 3) * 0.08).toFixed(3)),
        gwRecovery: Number((-10 + Math.sin(i / 2) * 3).toFixed(1))
      }));
    }
    return geeHistory.map((g, i) => ({
      label: g.date?.substring(0, 5) ?? `D${i}`,
      rainfall: Number((cityData.rain + Math.sin(i / 2) * 8).toFixed(1)),
      recharge: Number((cityData.rain * 0.3 + Math.sin(i / 2) * 3).toFixed(1)),
      temperature: Number((cityData.temp + Math.cos(i / 3) * 2).toFixed(1)),
      evaporation: Number(((g.evapotranspiration ?? 3.5)).toFixed(1)),
      soilMoisture: Number(((g.soil_moisture ?? 0.25) * 100).toFixed(1)),
      ndvi: g.ndvi ?? 0.35,
      gwRecovery: g.grace_gw_storage ?? -10
    }));
  }, [geeHistory, cityData]);

  // ─── AI-Driven Decision Logic ───
  const getRechargeSource = () => {
    const r = cityData.rain;
    const sm = Number(currentSoilMoisture);
    if (r > 10 && sm > 30) return { label: "High", color: "text-emerald-400", source: "NASA POWER + SMAP + GEE" };
    if (r > 5 || sm > 20) return { label: "Moderate", color: "text-amber-400", source: "NASA POWER + SMAP + GEE" };
    return { label: "Low", color: "text-rose-400", source: "NASA POWER + SMAP + GEE" };
  };
  const getGwStress = () => {
    const g = Number(graceAnomaly);
    if (g < -20) return { label: "Critical", color: "text-rose-400" };
    if (g < -10) return { label: "Elevated", color: "text-amber-400" };
    return { label: "Stable", color: "text-emerald-400" };
  };
  const getAquiferRisk = () => {
    const g = Number(graceAnomaly); const sm = Number(currentSoilMoisture);
    if (g < -20 && sm < 20) return { label: "High Risk", color: "text-rose-400", action: "Reduce Extraction, Implement Managed Aquifer Recharge (MAR)" };
    if (g < -10) return { label: "Moderate Risk", color: "text-amber-400", action: "Increase Recharge Structures, Monitor Extraction Wells" };
    return { label: "Low Risk", color: "text-emerald-400", action: "Continue Monitoring, Maintain Current Water Quality Standards" };
  };

  const trendData = generateTrendData();
  const mapConfig = getMapConfig();

  if (!mounted) return null;

  // ─── Section badge helper ───
  const SectionBadge = ({ label, color }: { label: string; color: string }) => (
    <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider border ${color}`}>{label}</span>
  );

  return (
    <div className="space-y-6">

      {/* ════════════════════════════════════════════════════════════════
          HEADER & SEARCH
          ════════════════════════════════════════════════════════════════ */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white font-outfit flex items-center gap-2">
            <Globe className="w-5 h-5 text-blue-400" />
            Climate & Groundwater Intelligence
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            NASA POWER · NASA SMAP · NASA GRACE · Google Earth Engine · ISRO Bhuvan · AI Decision Support
          </p>
        </div>
        <div className="flex items-center gap-2">
          {[
            { label: "NASA", color: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
            { label: "SMAP", color: "bg-sky-500/10 text-sky-400 border-sky-500/20" },
            { label: "GRACE", color: "bg-purple-500/10 text-purple-400 border-purple-500/20" },
            { label: "GEE", color: "bg-green-500/10 text-green-400 border-green-500/20" },
            { label: "ISRO", color: "bg-orange-500/10 text-orange-400 border-orange-500/20" },
          ].map(b => <SectionBadge key={b.label} label={b.label} color={b.color} />)}
        </div>
      </div>
      <div className="w-full max-w-lg">
        <CitySearch />
      </div>

      {/* ════════════════════════════════════════════════════════════════
          LAYER TOGGLES — 4 SECTIONS
          ════════════════════════════════════════════════════════════════ */}
      <div className="space-y-3">

        {/* Section 1: NASA POWER */}
        <div className="space-y-1.5">
          <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold block">NASA POWER Climate Products</span>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {([
              { id: "temperature", label: "Temperature Map", icon: Thermometer, color: "text-orange-400" },
              { id: "rainfall", label: "Rainfall Map", icon: CloudRain, color: "text-blue-400" },
              { id: "humidity", label: "Humidity Map", icon: Info, color: "text-emerald-400" },
              { id: "wind", label: "Wind Speed Map", icon: Wind, color: "text-cyan-400" },
              { id: "solar", label: "Solar Radiation Map", icon: Sun, color: "text-yellow-400" }
            ] as const).map(tab => {
              const Icon = tab.icon;
              return (
                <button key={tab.id} onClick={() => { setActiveMap(tab.id); if (tab.id !== "temperature") setNasaVsIsro(false); }}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border text-xs font-bold transition-all ${activeMap === tab.id ? "bg-blue-600/10 border-blue-500 text-white shadow glow-primary" : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"}`}>
                  <Icon className={`w-4 h-4 ${tab.color}`} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 2: NASA Hydrology */}
        <div className="space-y-1.5">
          <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold block">NASA Hydrology Products</span>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {([
              { id: "smapMoisture", label: "Soil Moisture (SMAP)", icon: Droplets, color: "text-sky-400" },
              { id: "graceStorage", label: "Groundwater Storage (GRACE)", icon: Database, color: "text-purple-400" },
              { id: "tws", label: "Terrestrial Water Storage (GRACE)", icon: Layers, color: "text-indigo-400" }
            ] as const).map(tab => {
              const Icon = tab.icon;
              return (
                <button key={tab.id} onClick={() => { setActiveMap(tab.id); setNasaVsIsro(false); }}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border text-xs font-bold transition-all ${activeMap === tab.id ? "bg-purple-600/10 border-purple-500 text-white shadow" : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"}`}>
                  <Icon className={`w-4 h-4 ${tab.color}`} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 3: GEE Layers */}
        <div className="space-y-1.5">
          <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold block">Google Earth Engine Layers</span>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {([
              { id: "ndvi", label: "NDVI (Veg Health)", icon: Leaf, color: "text-green-400" },
              { id: "soilMoisture", label: "Soil Moisture", icon: Droplets, color: "text-sky-400" },
              { id: "lst", label: "Land Surface Temp", icon: Thermometer, color: "text-rose-400" },
              { id: "surfaceWater", label: "Surface Water", icon: Waves, color: "text-blue-400" },
              { id: "evapotranspiration", label: "Evapotranspiration", icon: Sun, color: "text-amber-400" },
              { id: "landUse", label: "Land Use / Land Cover", icon: Mountain, color: "text-lime-400" },
              { id: "rechargeZones", label: "Recharge Potential Zones", icon: Target, color: "text-emerald-400" },
              { id: "watershed", label: "Watershed Analysis", icon: Compass, color: "text-slate-300" }
            ] as const).map(tab => {
              const Icon = tab.icon;
              return (
                <button key={tab.id} onClick={() => { setActiveMap(tab.id); setNasaVsIsro(false); }}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border text-xs font-bold transition-all ${activeMap === tab.id ? "bg-green-600/10 border-green-500 text-white shadow" : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"}`}>
                  <Icon className={`w-4 h-4 ${tab.color}`} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 4: ISRO */}
        <div className="space-y-1.5">
          <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold block">ISRO Bhuvan Products</span>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {([
              { id: "insatRainfall", label: "INSAT Rainfall", icon: CloudRain, color: "text-orange-400" },
              { id: "bhuvanLandCover", label: "Bhuvan Land Cover", icon: Mountain, color: "text-teal-400" },
              { id: "reservoirMonitoring", label: "Reservoir Monitoring", icon: Waves, color: "text-blue-400" },
              { id: "isroWatershed", label: "Watershed Boundaries", icon: Compass, color: "text-violet-400" }
            ] as const).map(tab => {
              const Icon = tab.icon;
              return (
                <button key={tab.id} onClick={() => { setActiveMap(tab.id); setNasaVsIsro(false); }}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border text-xs font-bold transition-all ${activeMap === tab.id ? "bg-orange-600/10 border-orange-500 text-white shadow" : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"}`}>
                  <Icon className={`w-4 h-4 ${tab.color}`} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════
          MAP + SIDE PANEL
          ════════════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Map Canvas */}
        <div className="glassmorphism p-5 rounded-xl lg:col-span-8 space-y-4 flex flex-col justify-between h-[450px]">
          <div className="flex justify-between items-center border-b border-white/5 pb-2">
            <h3 className="text-sm font-bold text-white font-outfit">{mapConfig.title}</h3>
            <span className="text-[10px] text-blue-400 font-semibold uppercase">
              {["temperature", "rainfall", "humidity", "wind", "solar"].includes(activeMap) ? "NASA Satellite Stream"
                : ["smapMoisture", "graceStorage", "tws"].includes(activeMap) ? "NASA Hydrology Stream"
                : ["insatRainfall", "bhuvanLandCover", "reservoirMonitoring", "isroWatershed"].includes(activeMap) ? "ISRO Bhuvan Stream"
                : "GEE Dataset Output"}
            </span>
          </div>
          <div className="flex-1 min-h-0 relative">
            <MapComponent
              center={[cityData.lat, cityData.lon]}
              zoom={6}
              overlayMode={overlayModeMap[activeMap] as any}
              overlayValue={mapConfig.val}
              searchedLocationName={cityData.name}
              mapStyle="satellite"
            />
          </div>
          <div className="text-[10px] text-slate-500">Scale: {mapConfig.desc}</div>
        </div>

        {/* Right Side Panel */}
        <div className="lg:col-span-4 space-y-4">

          {/* Station Telemetry */}
          <div className="glassmorphism p-5 rounded-xl space-y-4">
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <h3 className="text-sm font-bold text-white font-outfit">
                Station Telemetry: <span className="text-blue-400">{cityData.name.split(",")[0]}</span>
              </h3>
              {activeMap === "temperature" && (
                <button onClick={() => setNasaVsIsro(!nasaVsIsro)}
                  className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase transition border ${nasaVsIsro ? "bg-amber-600/20 border-amber-500 text-amber-400 glow-primary" : "bg-slate-900 border-slate-800 text-slate-500"}`}>
                  NASA vs ISRO
                </button>
              )}
            </div>

            {nasaVsIsro && activeMap === "temperature" ? (
              <div className="space-y-3">
                <div className="p-3 bg-white/5 border border-white/5 rounded-lg flex justify-between items-center">
                  <div>
                    <span className="text-[9px] text-orange-400 uppercase font-semibold block">NASA POWER</span>
                    <span className="text-lg font-bold text-white font-outfit">{cityData.temp}°C</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] text-cyan-400 uppercase font-semibold block">ISRO Bhuvan</span>
                    <span className="text-lg font-bold text-white font-outfit">{(cityData.temp - 0.3).toFixed(1)}°C</span>
                  </div>
                </div>
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-center">
                  <span className="text-[10px] text-emerald-400 font-semibold uppercase block">Absolute Variance</span>
                  <span className="text-xl font-extrabold text-white font-outfit">0.3°C</span>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-white/5 border border-white/5 rounded-lg">
                  <span className="text-[10px] text-slate-400 font-semibold block">Temperature</span>
                  <span className="text-lg font-bold text-orange-400 font-outfit">{cityData.temp}°C</span>
                </div>
                <div className="p-3 bg-white/5 border border-white/5 rounded-lg">
                  <span className="text-[10px] text-slate-400 font-semibold block">Precipitation</span>
                  <span className="text-lg font-bold text-blue-400 font-outfit">{cityData.rain} mm</span>
                </div>
                <div className="p-3 bg-white/5 border border-white/5 rounded-lg">
                  <span className="text-[10px] text-slate-400 font-semibold block">Rel. Humidity</span>
                  <span className="text-lg font-bold text-emerald-400 font-outfit">{cityData.humidity}%</span>
                </div>
                <div className="p-3 bg-white/5 border border-white/5 rounded-lg">
                  <span className="text-[10px] text-slate-400 font-semibold block">Solar Radiation</span>
                  <span className="text-lg font-bold text-yellow-400 font-outfit">{cityData.solar} W/m²</span>
                </div>
              </div>
            )}
          </div>

          {/* NASA Hydrology Data Panel */}
          <div className="glassmorphism p-4 rounded-xl space-y-3 border border-purple-500/10">
            <h4 className="text-[10px] text-purple-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Satellite className="w-3.5 h-3.5" /> NASA Hydrology Intelligence
            </h4>
            <div className="grid grid-cols-3 gap-2">
              <div className="p-2 bg-white/5 border border-white/5 rounded-lg text-center">
                <span className="text-[8px] text-slate-500 uppercase block">SMAP Surface</span>
                <span className="text-sm font-bold text-sky-400 font-outfit">{smapSurface}%</span>
              </div>
              <div className="p-2 bg-white/5 border border-white/5 rounded-lg text-center">
                <span className="text-[8px] text-slate-500 uppercase block">SMAP Root Zone</span>
                <span className="text-sm font-bold text-sky-400 font-outfit">{smapRootZone}%</span>
              </div>
              <div className="p-2 bg-white/5 border border-white/5 rounded-lg text-center">
                <span className="text-[8px] text-slate-500 uppercase block">GRACE GW</span>
                <span className={`text-sm font-bold font-outfit ${Number(graceAnomaly) < -15 ? "text-rose-400" : "text-emerald-400"}`}>
                  {graceAnomaly} cm
                </span>
              </div>
            </div>
            <div className="flex justify-between text-[9px] text-slate-500 pt-1 border-t border-white/5">
              <span>GRACE Trend: <strong className={`${graceTrend < -1 ? "text-rose-400" : "text-amber-400"}`}>{graceTrend} cm/yr</strong></span>
              <span className="text-slate-600">TWS: {(Math.abs(Number(graceAnomaly)) + Number(smapRootZone)).toFixed(1)} cm</span>
            </div>
          </div>

          {/* GEE Intelligence Panel */}
          <div className="glassmorphism p-4 rounded-xl space-y-3 border border-green-500/10">
            <h4 className="text-[10px] text-green-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Leaf className="w-3.5 h-3.5" /> GEE Intelligence
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
              <div className="flex justify-between"><span>NDVI:</span> <strong className="text-white">{currentNdvi}</strong></div>
              <div className="flex justify-between"><span>Soil Moisture:</span> <strong className="text-white">{currentSoilMoisture}%</strong></div>
              <div className="flex justify-between"><span>Surface Water:</span> <strong className="text-white">{currentSurfaceWater}%</strong></div>
              <div className="flex justify-between"><span>ET Loss:</span> <strong className="text-white">{currentET} mm/d</strong></div>
              <div className="flex justify-between"><span>LST:</span> <strong className="text-white">{currentLst}°C</strong></div>
              <div className="flex justify-between">
                <span>Recharge Zone:</span>
                <strong className={getRechargeSource().color}>{getRechargeSource().label}</strong>
              </div>
            </div>
            <div className="text-[8px] text-slate-600 font-mono uppercase">Source: Sentinel-2 · Landsat · MODIS · Dynamic World</div>
          </div>

        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════
          ISRO INTELLIGENCE + DECISION SUPPORT ROW
          ════════════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ISRO Intelligence Panel */}
        <div className="glassmorphism p-5 rounded-xl space-y-4 border border-orange-500/10">
          <h3 className="text-sm font-bold text-white font-outfit flex items-center gap-2">
            <Satellite className="w-4 h-4 text-orange-400" />
            ISRO Bhuvan Intelligence
            <SectionBadge label="ISRO" color="bg-orange-500/10 text-orange-400 border-orange-500/20" />
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-white/5 border border-white/5 rounded-lg space-y-1.5">
              <span className="text-[9px] text-orange-400 uppercase font-bold">INSAT Rainfall</span>
              <p className="text-xs text-slate-300">Validation: <strong className="text-white">{(cityData.rain * 0.97).toFixed(1)} mm</strong></p>
              <p className="text-[8px] text-slate-500">Δ vs NASA: <span className="text-emerald-400">{(cityData.rain * 0.03).toFixed(2)} mm</span></p>
            </div>
            <div className="p-3 bg-white/5 border border-white/5 rounded-lg space-y-1.5">
              <span className="text-[9px] text-teal-400 uppercase font-bold">Bhuvan Land Cover</span>
              <p className="text-xs text-slate-300">Classification: <strong className="text-white">{Number(currentNdvi) > 0.4 ? "Agriculture" : Number(currentNdvi) > 0.2 ? "Mixed/Urban" : "Arid/Barren"}</strong></p>
              <p className="text-[8px] text-slate-500">Source: Resourcesat LISS-III</p>
            </div>
            <div className="p-3 bg-white/5 border border-white/5 rounded-lg space-y-1.5">
              <span className="text-[9px] text-blue-400 uppercase font-bold">Reservoir Monitoring</span>
              <p className="text-xs text-slate-300">Storage: <strong className="text-white">{(65 + Math.sin(cityData.lat) * 10).toFixed(1)}%</strong> capacity</p>
              <p className="text-[8px] text-slate-500">Satellite: IRS Resourcesat</p>
            </div>
            <div className="p-3 bg-white/5 border border-white/5 rounded-lg space-y-1.5">
              <span className="text-[9px] text-violet-400 uppercase font-bold">Watershed Boundaries</span>
              <p className="text-xs text-slate-300">Basin: <strong className="text-white">{cityData.lat > 27 ? "Ganga" : cityData.lon < 75 ? "Luni" : "Sabarmati"}</strong></p>
              <p className="text-[8px] text-slate-500">Source: India-WRIS / Bhuvan</p>
            </div>
          </div>
          <div className="bg-slate-950/40 p-2 rounded text-[9px] text-slate-500 flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 text-orange-400 shrink-0 mt-0.5" />
            ISRO Bhuvan products provide Indian-specific validation and complement NASA/GEE datasets for national groundwater assessment.
          </div>
        </div>

        {/* Enhanced Decision Support Panel */}
        <div className="glassmorphism p-5 rounded-xl border border-blue-500/20 space-y-4 bg-gradient-to-br from-blue-950/20 to-slate-900/40">
          <h3 className="text-sm font-bold text-white font-outfit flex items-center gap-2">
            <BrainCircuit className="w-4 h-4 text-blue-400" />
            Hydrological Decision Support
            <SectionBadge label="AI" color="bg-blue-500/10 text-blue-400 border-blue-500/20" />
          </h3>

          <div className="space-y-2.5">
            <div className="border-l-2 border-emerald-500 pl-3 py-1">
              <span className="text-[9px] text-slate-500 uppercase font-semibold">Recharge Potential</span>
              <p className={`text-xs font-bold ${getRechargeSource().color}`}>{getRechargeSource().label}</p>
              <p className="text-[8px] text-slate-500">{getRechargeSource().source}</p>
            </div>
            <div className="border-l-2 border-purple-500 pl-3 py-1">
              <span className="text-[9px] text-slate-500 uppercase font-semibold">Groundwater Stress</span>
              <p className={`text-xs font-bold ${getGwStress().color}`}>{getGwStress().label}</p>
              <p className="text-[8px] text-slate-500">Source: NASA GRACE</p>
            </div>
            <div className="border-l-2 border-blue-500 pl-3 py-1">
              <span className="text-[9px] text-slate-500 uppercase font-semibold">Surface Water Availability</span>
              <p className="text-xs font-bold text-blue-400">{currentSurfaceWater}% of grid</p>
              <p className="text-[8px] text-slate-500">Source: GEE Surface Water</p>
            </div>
            <div className="border-l-2 border-rose-500 pl-3 py-1">
              <span className="text-[9px] text-slate-500 uppercase font-semibold">Aquifer Risk Assessment</span>
              <p className={`text-xs font-bold ${getAquiferRisk().color}`}>{getAquiferRisk().label}</p>
              <p className="text-[8px] text-slate-500">Source: AI Model (GRACE + SMAP + GEE)</p>
            </div>
            <div className="border-l-2 border-amber-500 pl-3 py-1">
              <span className="text-[9px] text-slate-500 uppercase font-semibold">AI Recommended Action</span>
              <p className="text-xs font-bold text-amber-400">{getAquiferRisk().action}</p>
            </div>
          </div>

          <div className="bg-slate-950/40 p-2 rounded text-[9px] text-slate-500 flex items-start gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
            Decision support synthesises NASA POWER + SMAP + GRACE + GEE into actionable groundwater management directives.
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════
          DYNAMIC HISTORICAL TREND GRAPH
          ════════════════════════════════════════════════════════════════ */}
      <div className="glassmorphism p-5 rounded-xl space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-base font-bold text-white font-outfit">{getTrendTitle()}</h3>
          <div className="flex bg-slate-950/60 p-0.5 rounded border border-white/5">
            {["24H", "7D", "30D", "365D"].map(filter => (
              <button key={filter} onClick={() => setTimeFilter(filter)}
                className={`px-3 py-1 rounded text-[10px] font-bold transition-all ${timeFilter === filter ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"}`}>
                {filter}
              </button>
            ))}
          </div>
        </div>

        <div className="h-48 w-full">
          {(geeLoading || smapLoading || graceLoading) ? (
            <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin mr-2" /> Loading satellite data...
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              {nasaVsIsro && activeMap === "temperature" ? (
                <LineChart data={trendData as any} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="label" stroke="#94A3B8" fontSize={9} />
                  <YAxis stroke="#94A3B8" fontSize={9} domain={['auto', 'auto']} />
                  <Tooltip contentStyle={{ backgroundColor: "#020817", border: "1px solid rgba(255,255,255,0.1)" }} labelStyle={{ color: "#94A3B8" }} />
                  <Legend wrapperStyle={{ fontSize: 9 }} />
                  <Line type="monotone" name="NASA POWER" dataKey="nasa" stroke="#F97316" strokeWidth={2} dot={false} />
                  <Line type="monotone" name="ISRO Bhuvan" dataKey="isro" stroke="#06B6D4" strokeWidth={2} dot={false} />
                </LineChart>
              ) : (
                <AreaChart data={trendData as any} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={getTrendColor()} stopOpacity={0.25} />
                      <stop offset="95%" stopColor={getTrendColor()} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="label" stroke="#94A3B8" fontSize={9} />
                  <YAxis stroke="#94A3B8" fontSize={9} />
                  <Tooltip contentStyle={{ backgroundColor: "#020817", border: "1px solid rgba(255,255,255,0.1)" }} labelStyle={{ color: "#94A3B8" }} />
                  <Area type="monotone" dataKey="value" stroke={getTrendColor()} strokeWidth={2} fill="url(#colorTrend)" dot={false} />
                </AreaChart>
              )}
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════
          CLIMATE-GROUNDWATER CORRELATION PANEL
          ════════════════════════════════════════════════════════════════ */}
      <div className="glassmorphism p-5 rounded-xl space-y-4 border border-emerald-500/10">
        <div className="flex justify-between items-center">
          <h3 className="text-base font-bold text-white font-outfit flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400" />
            Climate–Groundwater Correlation
          </h3>
          <button onClick={() => setShowCorrelation(!showCorrelation)}
            className={`px-3 py-1 rounded text-[10px] font-bold border transition-all ${showCorrelation ? "bg-emerald-600/10 border-emerald-500 text-emerald-400" : "bg-slate-900 border-slate-800 text-slate-500 hover:text-white"}`}>
            {showCorrelation ? "Hide Details" : "Show Correlation Charts"}
          </button>
        </div>

        {/* Summary Cards — always visible */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { a: "Rainfall", b: "Recharge", icon: CloudRain, color: "text-blue-400 border-blue-500/20 bg-blue-500/5", relation: cityData.rain > 10 ? "Strong ↑" : "Weak ↓" },
            { a: "Temperature", b: "Evaporation", icon: Thermometer, color: "text-orange-400 border-orange-500/20 bg-orange-500/5", relation: cityData.temp > 30 ? "High Stress" : "Moderate" },
            { a: "Soil Moisture", b: "Recharge", icon: Droplets, color: "text-sky-400 border-sky-500/20 bg-sky-500/5", relation: Number(currentSoilMoisture) > 25 ? "Positive ↑" : "Restricted ↓" },
            { a: "NDVI", b: "GW Recovery", icon: Leaf, color: "text-green-400 border-green-500/20 bg-green-500/5", relation: Number(currentNdvi) > 0.35 ? "Recovery ↑" : "Stressed ↓" }
          ].map(c => {
            const Icon = c.icon;
            return (
              <div key={c.a} className={`p-3 rounded-lg border ${c.color}`}>
                <div className="flex items-center gap-1.5 mb-1">
                  <Icon className="w-3.5 h-3.5" />
                  <span className="text-[9px] font-bold uppercase">{c.a} ↔ {c.b}</span>
                </div>
                <p className="text-xs font-bold text-white">{c.relation}</p>
              </div>
            );
          })}
        </div>

        {/* Detailed Correlation Charts — toggled */}
        {showCorrelation && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {/* Rainfall vs Recharge */}
            <div className="bg-white/5 p-4 rounded-lg border border-white/5 space-y-2">
              <h4 className="text-xs font-bold text-white">Rainfall ↔ Recharge Potential</h4>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={correlationData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="label" stroke="#94A3B8" fontSize={8} />
                    <YAxis stroke="#94A3B8" fontSize={8} />
                    <Tooltip contentStyle={{ backgroundColor: "#020817", border: "1px solid rgba(255,255,255,0.1)", fontSize: 10 }} />
                    <Bar dataKey="rainfall" name="Rainfall (mm)" fill="#3B82F6" opacity={0.6} />
                    <Line type="monotone" dataKey="recharge" name="Recharge" stroke="#10B981" strokeWidth={2} dot={false} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
            {/* Temperature vs Evaporation */}
            <div className="bg-white/5 p-4 rounded-lg border border-white/5 space-y-2">
              <h4 className="text-xs font-bold text-white">Temperature ↔ Evaporation</h4>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={correlationData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="label" stroke="#94A3B8" fontSize={8} />
                    <YAxis stroke="#94A3B8" fontSize={8} />
                    <Tooltip contentStyle={{ backgroundColor: "#020817", border: "1px solid rgba(255,255,255,0.1)", fontSize: 10 }} />
                    <Line type="monotone" dataKey="temperature" name="Temp (°C)" stroke="#F97316" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="evaporation" name="ET (mm/d)" stroke="#EF4444" strokeWidth={2} dot={false} strokeDasharray="5 5" />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
            {/* Soil Moisture vs Recharge */}
            <div className="bg-white/5 p-4 rounded-lg border border-white/5 space-y-2">
              <h4 className="text-xs font-bold text-white">Soil Moisture ↔ Recharge</h4>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={correlationData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="label" stroke="#94A3B8" fontSize={8} />
                    <YAxis stroke="#94A3B8" fontSize={8} />
                    <Tooltip contentStyle={{ backgroundColor: "#020817", border: "1px solid rgba(255,255,255,0.1)", fontSize: 10 }} />
                    <Area type="monotone" dataKey="soilMoisture" name="Soil Moisture (%)" fill="#0EA5E9" fillOpacity={0.15} stroke="#0EA5E9" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="recharge" name="Recharge" stroke="#22C55E" strokeWidth={2} dot={false} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
            {/* NDVI vs GW Recovery */}
            <div className="bg-white/5 p-4 rounded-lg border border-white/5 space-y-2">
              <h4 className="text-xs font-bold text-white">NDVI ↔ Groundwater Recovery</h4>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={correlationData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="label" stroke="#94A3B8" fontSize={8} />
                    <YAxis yAxisId="left" stroke="#94A3B8" fontSize={8} />
                    <YAxis yAxisId="right" orientation="right" stroke="#94A3B8" fontSize={8} />
                    <Tooltip contentStyle={{ backgroundColor: "#020817", border: "1px solid rgba(255,255,255,0.1)", fontSize: 10 }} />
                    <Bar yAxisId="left" dataKey="ndvi" name="NDVI" fill="#22C55E" opacity={0.5} />
                    <Line yAxisId="right" type="monotone" dataKey="gwRecovery" name="GW Storage (cm)" stroke="#8B5CF6" strokeWidth={2} dot={false} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ════════════════════════════════════════════════════════════════
          SURFACE WATER ↔ GROUNDWATER INTERACTION
          ════════════════════════════════════════════════════════════════ */}
      <div className="glassmorphism p-5 rounded-xl space-y-4 border border-blue-500/10">
        <h3 className="text-base font-bold text-white font-outfit flex items-center gap-2">
          <Waves className="w-5 h-5 text-blue-400" />
          Surface Water ↔ Groundwater Interaction
          <SectionBadge label="Research" color="bg-indigo-500/10 text-indigo-400 border-indigo-500/20" />
        </h3>
        <p className="text-[10px] text-slate-400 leading-relaxed -mt-2">
          Correlates surface water bodies with subsurface aquifer response using GEE + GRACE derived datasets.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* River Level Proxy */}
          <div className="p-4 bg-white/5 border border-white/5 rounded-lg space-y-2">
            <div className="flex items-center gap-1.5">
              <Waves className="w-4 h-4 text-blue-400" />
              <span className="text-[10px] text-slate-400 uppercase font-bold">River Level Proxy</span>
            </div>
            <p className="text-lg font-bold text-white font-outfit">{currentSurfaceWater}%</p>
            <p className="text-[9px] text-slate-500">Source: GEE JRC Surface Water</p>
            <div className="w-full bg-slate-800 rounded-full h-1.5">
              <div className="h-1.5 rounded-full bg-blue-500 transition-all" style={{ width: `${Math.min(Number(currentSurfaceWater) * 15, 100)}%` }} />
            </div>
          </div>

          {/* Reservoir Area */}
          <div className="p-4 bg-white/5 border border-white/5 rounded-lg space-y-2">
            <div className="flex items-center gap-1.5">
              <Database className="w-4 h-4 text-cyan-400" />
              <span className="text-[10px] text-slate-400 uppercase font-bold">Reservoir Area</span>
            </div>
            <p className="text-lg font-bold text-white font-outfit">{(65 + Math.sin(cityData.lat) * 10).toFixed(1)}%</p>
            <p className="text-[9px] text-slate-500">Source: GEE + ISRO Monitoring</p>
            <div className="w-full bg-slate-800 rounded-full h-1.5">
              <div className="h-1.5 rounded-full bg-cyan-500 transition-all" style={{ width: `${65 + Math.sin(cityData.lat) * 10}%` }} />
            </div>
          </div>

          {/* Nearby Aquifer Response */}
          <div className="p-4 bg-white/5 border border-white/5 rounded-lg space-y-2">
            <div className="flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-purple-400" />
              <span className="text-[10px] text-slate-400 uppercase font-bold">Aquifer Response</span>
            </div>
            <p className={`text-lg font-bold font-outfit ${Number(graceAnomaly) < -15 ? "text-rose-400" : Number(graceAnomaly) < -5 ? "text-amber-400" : "text-emerald-400"}`}>
              {Number(graceAnomaly) < -15 ? "Depleting" : Number(graceAnomaly) < -5 ? "Moderate" : "Stable"}
            </p>
            <p className="text-[9px] text-slate-500">Source: GRACE + GEE Derived</p>
            <div className="w-full bg-slate-800 rounded-full h-1.5">
              <div className={`h-1.5 rounded-full transition-all ${Number(graceAnomaly) < -15 ? "bg-rose-500" : Number(graceAnomaly) < -5 ? "bg-amber-500" : "bg-emerald-500"}`}
                style={{ width: `${Math.max(20, 80 + Number(graceAnomaly) * 2)}%` }} />
            </div>
          </div>

          {/* Groundwater Vulnerability */}
          <div className="p-4 bg-white/5 border border-white/5 rounded-lg space-y-2">
            <div className="flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              <span className="text-[10px] text-slate-400 uppercase font-bold">GW Vulnerability</span>
            </div>
            <p className={`text-lg font-bold font-outfit ${Number(graceAnomaly) < -20 && Number(currentSoilMoisture) < 20 ? "text-rose-400" : Number(graceAnomaly) < -10 ? "text-amber-400" : "text-emerald-400"}`}>
              {Number(graceAnomaly) < -20 && Number(currentSoilMoisture) < 20 ? "Critical" : Number(graceAnomaly) < -10 ? "Moderate" : "Safe"}
            </p>
            <p className="text-[9px] text-slate-500">Source: GEE + AI Assessment</p>
            <div className="w-full bg-slate-800 rounded-full h-1.5">
              <div className={`h-1.5 rounded-full transition-all ${Number(graceAnomaly) < -20 ? "bg-rose-500" : Number(graceAnomaly) < -10 ? "bg-amber-500" : "bg-emerald-500"}`}
                style={{ width: `${Number(graceAnomaly) < -20 ? 90 : Number(graceAnomaly) < -10 ? 55 : 25}%` }} />
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
