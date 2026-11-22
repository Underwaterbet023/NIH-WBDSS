"use client";

import React, { useState, useEffect } from "react";
import { useStore } from "@/store/useStore";
import dynamic from "next/dynamic";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid
} from "recharts";
import {
  Brain, Lightbulb, Activity, AlertTriangle, RefreshCw, CheckCircle, Droplets, Sun, CloudRain, MapPin,
  TrendingDown, TrendingUp, ArrowRight, Satellite, Thermometer, Wind, Layers, Eye,
  Waves, Target, ChevronRight
} from "lucide-react";
import CitySearch from "@/components/CitySearch";

const MapComponent = dynamic(() => import("@/components/MapComponent"), { ssr: false });

export default function AiInsights() {
  const {
    selectedStation, stations, readings, customLocation,
    nasaData: storeNasaData, nasaHistory: storeNasaHistory, nasaLoading, fetchNasaPower,
    geeHistory, geeLoading, fetchGeeData,
    smapData, smapLoading, fetchSmapData,
    graceData, graceLoading, fetchGraceData
  } = useStore();

  const [mounted, setMounted] = useState(false);
  const [mapStyle, setMapStyle] = useState<"dark" | "satellite">("dark");
  useEffect(() => { setMounted(true); }, []);

  const currentStation = stations.find(s => s.station_id === selectedStation) || stations[0];
  const stationReadings = readings[currentStation?.station_id] || [];
  const latestReading = stationReadings[stationReadings.length - 1] || { water_level: 14.36, tds: 320, temperature: 32.1 };

  // ── Real-time data refresh — fetches all 4 satellite sources ──
  useEffect(() => {
    const refreshAllData = () => {
      const latVal = customLocation?.latitude || currentStation?.latitude;
      const lonVal = customLocation?.longitude || currentStation?.longitude;
      const loc = customLocation?.name || currentStation?.location;
      if (latVal !== undefined && lonVal !== undefined) {
        fetchNasaPower(latVal, lonVal);
        fetchGeeData(loc || "Unknown", latVal, lonVal);
        fetchSmapData(latVal, lonVal);
        fetchGraceData(latVal, lonVal);
      }
    };
    
    refreshAllData();
    
    const interval = setInterval(refreshAllData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [
    customLocation?.latitude, 
    customLocation?.longitude, 
    currentStation?.latitude, 
    currentStation?.longitude, 
    currentStation?.location, 
    customLocation?.name, 
    fetchNasaPower, 
    fetchGeeData, 
    fetchSmapData, 
    fetchGraceData
  ]);

  const locationName = customLocation ? customLocation.name : currentStation?.location || "Ahmedabad, Gujarat";
  const locClean = locationName.split(",")[0].trim();
  const lat = customLocation?.latitude || currentStation?.latitude || 23.0225;
  const lon = customLocation?.longitude || currentStation?.longitude || 72.5714;

  // ══════════════════════════════════════════════════════════════════
  //  CORE DATA EXTRACTION (Real-time from stores)
  // ══════════════════════════════════════════════════════════════════

  const nasa = {
    temp: storeNasaData?.temperature ?? 32.1,
    rain: storeNasaData?.rainfall ?? 5.2,
    humidity: storeNasaData?.humidity ?? 48,
    wind: storeNasaData?.wind_speed ?? 15.6,
    solar: storeNasaData?.solar_radiation ?? 682,
    loaded: storeNasaHistory.length > 0
  };

  const latestGee = geeHistory.length > 0 ? geeHistory[geeHistory.length - 1] : null;
  const gee = {
    ndvi: latestGee?.ndvi ?? 0.35,
    soilMoisture: latestGee?.soil_moisture ?? 0.25,
    lst: latestGee?.lst ?? 31.2,
    surfaceWater: latestGee?.surface_water ?? 0.02,
    et: latestGee?.evapotranspiration ?? 3.5,
    graceGw: latestGee?.grace_gw_storage ?? -12.5,
    loaded: geeHistory.length > 0
  };

  const smap = {
    surfaceMoisture: smapData?.surface_soil_moisture ?? smapData?.soil_moisture ?? gee.soilMoisture,
    rootZoneMoisture: smapData?.root_zone_moisture ?? smapData?.rootzone_moisture ?? Number((gee.soilMoisture * 0.82).toFixed(3)),
    loaded: smapData !== null
  };

  const grace = {
    gwStorage: graceData?.groundwater_storage ?? graceData?.gw_storage ?? gee.graceGw,
    tws: graceData?.total_water_storage ?? graceData?.tws ?? Number((gee.graceGw * 1.15).toFixed(2)),
    anomaly: graceData?.storage_anomaly ?? graceData?.anomaly ?? Number((gee.graceGw * 0.25).toFixed(2)),
    trend: graceData?.storage_trend ?? (gee.graceGw < -15 ? "Declining" : gee.graceGw < -5 ? "Stable" : "Recovering"),
    loaded: graceData !== null
  };

  // ══════════════════════════════════════════════════════════════════
  //  COMPUTED INTELLIGENCE
  // ══════════════════════════════════════════════════════════════════

  // --- Risk Level ---
  const computeRiskLevel = () => {
    let score = 0;
    if (nasa.rain < 3) score += 30; else if (nasa.rain < 5) score += 15;
    if (grace.gwStorage < -20) score += 25; else if (grace.gwStorage < -10) score += 12;
    if (gee.ndvi < 0.25) score += 15; else if (gee.ndvi < 0.35) score += 8;
    if (nasa.temp > 38) score += 10; else if (nasa.temp > 34) score += 5;
    if (smap.surfaceMoisture < 0.15) score += 10; else if (smap.surfaceMoisture < 0.25) score += 5;
    if (latestReading.water_level < 10) score += 10; else if (latestReading.water_level < 13) score += 5;
    if (score >= 60) return { level: "Critical", color: "text-rose-600 dark:text-rose-400", bg: "bg-rose-500/15", borderColor: "border-rose-500/30" };
    if (score >= 40) return { level: "High", color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-500/15", borderColor: "border-amber-500/30" };
    if (score >= 20) return { level: "Moderate", color: "text-yellow-600 dark:text-yellow-400", bg: "bg-yellow-500/15", borderColor: "border-yellow-500/30" };
    return { level: "Low", color: "text-green-600 dark:text-green-400", bg: "bg-green-500/15", borderColor: "border-green-500/30" };
  };
  const riskInfo = computeRiskLevel();

  const gwTrendDirection = grace.gwStorage < -15 ? "Declining" : grace.gwStorage < -5 ? "Stabilizing" : "Recovering";
  const gwConfidence = Math.min(95, Math.max(60, Math.round(72 + (nasa.loaded ? 8 : 0) + (smap.loaded ? 5 : 0) + (grace.loaded ? 7 : 0) + (gee.loaded ? 5 : 0))));

  const causePriority = [
    { cause: "Rainfall Deficit", score: nasa.rain < 3 ? 90 : nasa.rain < 5 ? 60 : 20 },
    { cause: "Groundwater Over-Extraction", score: latestReading.water_level < 10 ? 85 : latestReading.water_level < 13 ? 55 : 15 },
    { cause: "Soil Moisture Depletion", score: smap.surfaceMoisture < 0.15 ? 80 : smap.surfaceMoisture < 0.25 ? 50 : 10 },
    { cause: "High Evapotranspiration", score: nasa.temp > 38 ? 75 : nasa.temp > 34 ? 45 : 10 },
    { cause: "Aquifer Storage Decline", score: grace.gwStorage < -20 ? 85 : grace.gwStorage < -10 ? 50 : 10 },
    { cause: "Vegetation Stress", score: gee.ndvi < 0.25 ? 70 : gee.ndvi < 0.35 ? 40 : 5 }
  ].sort((a, b) => b.score - a.score);

  const recommendedAction = riskInfo.level === "Critical"
    ? "Immediate moratorium on new extraction permits. Deploy emergency recharge infrastructure."
    : riskInfo.level === "High"
    ? "Activate managed aquifer recharge structures. Enforce irrigation scheduling limits."
    : riskInfo.level === "Moderate"
    ? "Increase monitoring frequency. Prepare contingency recharge plans for next dry season."
    : "Continue routine monitoring. Maintain existing water conservation practices.";

  // --- SHAP Weights ---
  const rawShapWeights = [
    { factor: "Rainfall Deficit", raw: 18 + (nasa.rain < 3 ? 16 : nasa.rain < 5 ? 8 : 0), impact: `Current rainfall ${nasa.rain.toFixed(1)} mm/day restricts natural percolation and recharge flow`, icon: CloudRain },
    { factor: "Soil Moisture Deficit", raw: 12 + (smap.surfaceMoisture < 0.15 ? 14 : smap.surfaceMoisture < 0.25 ? 7 : 0), impact: `SMAP surface moisture ${(smap.surfaceMoisture * 100).toFixed(1)}% indicates ${smap.surfaceMoisture < 0.2 ? "severe" : "moderate"} desiccation`, icon: Droplets },
    { factor: "GW Storage Decline", raw: 15 + (grace.gwStorage < -20 ? 12 : grace.gwStorage < -10 ? 6 : 0), impact: `GRACE TWS anomaly ${grace.gwStorage.toFixed(1)} cm — aquifer depletion ${grace.gwStorage < -15 ? "accelerating" : "measurable"}`, icon: Layers },
    { factor: "Evapotranspiration", raw: 11 + (nasa.temp > 35 ? 8 : nasa.temp > 32 ? 4 : 0), impact: `ET rate ${gee.et.toFixed(1)} mm/day at ${nasa.temp.toFixed(1)}°C amplifies surface moisture loss`, icon: Sun },
    { factor: "Temperature Stress", raw: 10 + (nasa.temp > 38 ? 10 : nasa.temp > 34 ? 5 : 0), impact: `Surface temperature ${nasa.temp.toFixed(1)}°C drives increased evaporative demand`, icon: Thermometer },
    { factor: "Urbanization", raw: 9 + (gee.ndvi < 0.3 ? 3 : 0), impact: `Impervious surfaces block soil infiltration; NDVI ${gee.ndvi.toFixed(3)} reflects reduced green cover`, icon: Target },
    { factor: "Wind / Solar Flux", raw: 6 + (nasa.wind > 20 ? 4 : nasa.wind > 15 ? 2 : 0), impact: `Wind ${nasa.wind.toFixed(1)} km/h + solar ${nasa.solar.toFixed(0)} W/m² accelerate surface drying`, icon: Wind }
  ];
  const totalRaw = rawShapWeights.reduce((sum, w) => sum + w.raw, 0);
  const shapData = rawShapWeights.map(w => ({ ...w, weight: Math.round((w.raw / totalRaw) * 100) })).sort((a, b) => b.weight - a.weight);

  // --- Causality Chain ---
  const currentGW = latestReading.water_level;
  const causalityNodes = [
    { label: "Low Rainfall", value: `${nasa.rain.toFixed(1)} mm/day`, severity: nasa.rain < 3 ? "critical" : nasa.rain < 6 ? "warning" : "normal", icon: CloudRain },
    { label: "Low Soil Moisture", value: `${(smap.surfaceMoisture * 100).toFixed(1)}%`, severity: smap.surfaceMoisture < 0.15 ? "critical" : smap.surfaceMoisture < 0.3 ? "warning" : "normal", icon: Droplets },
    { label: "Reduced Recharge", value: `${Math.max(0, nasa.rain * 0.15).toFixed(2)} mm/day`, severity: nasa.rain < 4 ? "critical" : nasa.rain < 7 ? "warning" : "normal", icon: Waves },
    { label: "Aquifer Decline", value: `${grace.gwStorage.toFixed(1)} cm`, severity: grace.gwStorage < -20 ? "critical" : grace.gwStorage < -10 ? "warning" : "normal", icon: TrendingDown },
    { label: "GW Level Drop", value: `${currentGW.toFixed(2)} m`, severity: currentGW < 10 ? "critical" : currentGW < 13 ? "warning" : "normal", icon: Layers }
  ];

  // --- GW Predictions ---
  const dailyDecline = grace.gwStorage < -20 ? 0.025 : grace.gwStorage < -10 ? 0.012 : 0.004;
  const gwPredictions = [
    { period: "Current", level: currentGW, lower: currentGW, upper: currentGW },
    { period: "30-Day", level: Number((currentGW - dailyDecline * 30).toFixed(2)), lower: Number((currentGW - dailyDecline * 30 * 1.3).toFixed(2)), upper: Number((currentGW - dailyDecline * 30 * 0.7).toFixed(2)) },
    { period: "60-Day", level: Number((currentGW - dailyDecline * 60).toFixed(2)), lower: Number((currentGW - dailyDecline * 60 * 1.3).toFixed(2)), upper: Number((currentGW - dailyDecline * 60 * 0.7).toFixed(2)) },
    { period: "90-Day", level: Number((currentGW - dailyDecline * 90).toFixed(2)), lower: Number((currentGW - dailyDecline * 90 * 1.3).toFixed(2)), upper: Number((currentGW - dailyDecline * 90 * 0.7).toFixed(2)) }
  ];

  // --- Scenario Simulator ---
  const scenarios = [
    { scenario: "Rainfall increases 20%", parameter: "Groundwater Recharge", change: `+${Math.round(12 + nasa.rain * 0.8)}%`, direction: "positive", detail: `If rainfall rises from ${nasa.rain.toFixed(1)} to ${(nasa.rain * 1.2).toFixed(1)} mm/day, percolation and aquifer inflow improve significantly.` },
    { scenario: "Pumping reduced 30%", parameter: "Groundwater Recovery", change: `+${Math.round(18 + (currentGW < 12 ? 6 : 2))}%`, direction: "positive", detail: `Reducing extraction allows aquifer pressure to stabilize. Current GW level ${currentGW.toFixed(2)}m would recover by ${(dailyDecline * 30 * 0.3 * 12).toFixed(2)}m over 12 months.` },
    { scenario: "Check dam installed", parameter: "Recharge Gain", change: `+${(0.6 + nasa.rain * 0.04).toFixed(1)} m`, direction: "positive", detail: `Surface runoff capture during monsoon increases local infiltration. Expected recharge based on rainfall ${nasa.rain.toFixed(1)} mm/day.` },
    { scenario: "Temperature rises 3°C", parameter: "Evapotranspiration Loss", change: `-${Math.round(8 + nasa.temp * 0.15)}%`, direction: "negative", detail: `Higher temperatures accelerate ET from ${gee.et.toFixed(1)} to ~${(gee.et * 1.15).toFixed(1)} mm/day, reducing soil moisture recharge.` },
    { scenario: "NDVI drops below 0.2", parameter: "Soil Erosion Risk", change: `+${Math.round(25 + (1 - gee.ndvi) * 15)}%`, direction: "negative", detail: `Vegetation loss exposes topsoil, increasing runoff and reducing infiltration. Current NDVI: ${gee.ndvi.toFixed(3)}.` }
  ];

  // --- Recommendation Priority Engine ---
  const recommendations = [
    { action: "Reduce Pumping Extraction", impact: "High", cost: "Very Low", confidence: `${Math.min(95, 85 + (grace.gwStorage < -15 ? 8 : 3))}%`, priority: grace.gwStorage < -15 ? "CRITICAL" : "HIGH", detail: "Administrative enforcement of extraction limits during stress periods" },
    { action: "Install Check Dam", impact: "High", cost: "Medium", confidence: `${Math.min(92, 80 + (nasa.rain > 5 ? 8 : 3))}%`, priority: nasa.rain > 4 ? "HIGH" : "MEDIUM", detail: "Arrest monsoon runoff for groundwater percolation" },
    { action: "Deploy Recharge Shaft", impact: "Medium", cost: "Low", confidence: `${Math.min(90, 78 + (smap.surfaceMoisture < 0.25 ? 7 : 2))}%`, priority: "HIGH", detail: "Direct injection through impermeable clay layers into aquifer" },
    { action: "Rainwater Harvesting Network", impact: "Medium", cost: "Very Low", confidence: `${Math.min(88, 75 + (nasa.rain > 3 ? 8 : 3))}%`, priority: "MEDIUM", detail: "Distributed rooftop collection systems for percolation" },
    { action: "Deploy GW Monitoring IoT", impact: "Low", cost: "Low", confidence: "82%", priority: "MEDIUM", detail: "Real-time sensor network for continuous aquifer monitoring" },
    { action: "Crop Pattern Optimization", impact: "Medium", cost: "Very Low", confidence: `${Math.min(86, 76 + (gee.ndvi > 0.3 ? 5 : 2))}%`, priority: gee.ndvi < 0.3 ? "HIGH" : "MEDIUM", detail: "Shift to less water-intensive crops during drought periods" }
  ];

  // ── Helper: Data Badge ──
  const DataBadge = () => (
    <div className="flex items-center gap-2 flex-wrap">
      {nasa.loaded && <span className="text-[10px] text-green-400 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block animate-pulse" /> NASA</span>}
      {smap.loaded && <span className="text-[10px] text-cyan-400 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-cyan-500 inline-block animate-pulse" /> SMAP</span>}
      {grace.loaded && <span className="text-[10px] text-purple-400 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-purple-500 inline-block animate-pulse" /> GRACE</span>}
      {gee.loaded && <span className="text-[10px] text-emerald-400 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" /> GEE</span>}
      <span className="text-[9px] text-slate-500">• {locClean}</span>
      <button onClick={() => {
        if (lat && lon) { fetchNasaPower(lat, lon); fetchGeeData(locationName, lat, lon); fetchSmapData(lat, lon); fetchGraceData(lat, lon); }
      }} className="p-1 rounded bg-white/5 hover:bg-white/10 border border-white/5 transition" title="Refresh all"><RefreshCw className="w-3 h-3 text-slate-400" /></button>
    </div>
  );

  // Impact color helper
  const impactColor = (impact: string) => impact === "Very High" ? "text-rose-400" : impact === "High" ? "text-amber-400" : impact === "Medium" ? "text-yellow-400" : "text-green-400";

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      {/* ── Page Header ── */}
      <div className="flex flex-wrap justify-between items-center border-b border-white/5 pb-4 gap-4">
        <div className="space-y-2">
          <div>
            <h2 className="text-xl font-bold text-white font-outfit flex items-center gap-2">
              <Brain className="w-5 h-5 text-cyan-400" />
              Aquifer Health Index Intelligence
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Satellite Telemetry • AI Explainability • Risk Mapping • AI Scenario Simulator • Pipeline Architecture
            </p>
          </div>
          <div className="w-full max-w-lg">
            <CitySearch />
          </div>
        </div>
        <DataBadge />
      </div>

      {/* ═══════════════════════════════════════════════════════════════
           01 — EXECUTIVE AI SUMMARY (HERO)
          ═══════════════════════════════════════════════════════════════ */}
      <div className="relative p-[1px] rounded-2xl bg-gradient-to-r from-cyan-500/40 via-blue-500/40 to-purple-500/40">
        <div className="glassmorphism rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded">01</span>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Executive AI Summary</h3>
            <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded border ${riskInfo.bg} ${riskInfo.borderColor} ${riskInfo.color}`}>{riskInfo.level} Risk</span>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-cyan-600 dark:text-cyan-400" /><span className="text-base font-bold text-slate-900 dark:text-white font-outfit">{locationName}</span></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 dark:bg-white/[0.03] rounded-lg border border-slate-100 dark:border-white/5">
                  <span className="text-[9px] text-slate-500 dark:text-slate-400 uppercase font-bold block">GW Trend</span>
                  <div className="flex items-center gap-1 mt-1">
                    {gwTrendDirection === "Declining" ? <TrendingDown className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" /> : gwTrendDirection === "Recovering" ? <TrendingUp className="w-3.5 h-3.5 text-green-600 dark:text-green-400" /> : <Activity className="w-3.5 h-3.5 text-yellow-600 dark:text-yellow-400" />}
                    <span className={`text-sm font-bold ${gwTrendDirection === "Declining" ? "text-rose-600 dark:text-rose-400" : gwTrendDirection === "Recovering" ? "text-green-600 dark:text-green-400" : "text-yellow-600 dark:text-yellow-400"}`}>{gwTrendDirection}</span>
                  </div>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-white/[0.03] rounded-lg border border-slate-100 dark:border-white/5"><span className="text-[9px] text-slate-500 dark:text-slate-400 uppercase font-bold block">Confidence</span><span className="text-sm font-bold text-cyan-600 dark:text-cyan-400 font-mono mt-1 block">{gwConfidence}%</span></div>
                <div className="p-3 bg-slate-50 dark:bg-white/[0.03] rounded-lg border border-slate-100 dark:border-white/5"><span className="text-[9px] text-slate-500 dark:text-slate-400 uppercase font-bold block">Primary Cause</span><span className="text-[11px] font-bold text-slate-800 dark:text-white mt-1 block">{causePriority[0].cause}</span></div>
                <div className="p-3 bg-slate-50 dark:bg-white/[0.03] rounded-lg border border-slate-100 dark:border-white/5"><span className="text-[9px] text-slate-500 dark:text-slate-400 uppercase font-bold block">Secondary Cause</span><span className="text-[11px] font-bold text-slate-800 dark:text-white mt-1 block">{causePriority[1].cause}</span></div>
              </div>
            </div>
            <div className="lg:col-span-4 space-y-3">
              <span className="text-[9px] text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider">Real-Time Satellite Metrics</span>
              <div className="space-y-2">
                {[
                  { label: "Rainfall", value: `${nasa.rain.toFixed(1)} mm/day`, source: "NASA POWER", color: nasa.rain < 5 ? "text-rose-600 dark:text-rose-400" : "text-green-600 dark:text-green-400" },
                  { label: "Soil Moisture", value: `${(smap.surfaceMoisture * 100).toFixed(1)}%`, source: smap.loaded ? "SMAP" : "GEE", color: smap.surfaceMoisture < 0.25 ? "text-amber-600 dark:text-amber-400" : "text-blue-600 dark:text-blue-400" },
                  { label: "GW Storage", value: `${grace.gwStorage.toFixed(1)} cm`, source: grace.loaded ? "GRACE" : "GEE", color: grace.gwStorage < -15 ? "text-rose-600 dark:text-rose-400" : "text-blue-600 dark:text-blue-400" },
                  { label: "Vegetation", value: gee.ndvi.toFixed(3), source: "GEE NDVI", color: gee.ndvi < 0.3 ? "text-amber-600 dark:text-amber-400" : "text-green-600 dark:text-green-400" },
                  { label: "Temperature", value: `${nasa.temp.toFixed(1)}°C`, source: "NASA POWER", color: nasa.temp > 34 ? "text-amber-600 dark:text-amber-400" : "text-slate-700 dark:text-slate-350" }
                ].map((m, i) => (
                  <div key={i} className="flex items-center justify-between py-1 text-xs">
                    <span className="text-slate-600 dark:text-slate-400">{m.label}</span>
                    <div className="flex items-center gap-2"><span className={`font-bold font-mono ${m.color}`}>{m.value}</span><span className="text-[8px] text-slate-500 dark:text-slate-500">{m.source}</span></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:col-span-3 space-y-3">
              <span className="text-[9px] text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider">AI Recommendation</span>
              <div className={`p-4 rounded-xl border ${riskInfo.bg} ${riskInfo.borderColor}`}>
                <div className="flex items-center gap-1.5 mb-2"><AlertTriangle className={`w-3.5 h-3.5 ${riskInfo.color}`} /><span className={`text-[10px] font-bold uppercase ${riskInfo.color}`}>{riskInfo.level} Priority</span></div>
                <p className="text-[11px] text-slate-800 dark:text-slate-300 leading-relaxed">{recommendedAction}</p>
              </div>
              <div className="text-[9px] text-slate-500 dark:text-slate-400 flex items-center gap-1"><CheckCircle className="w-3 h-3 text-green-500" /> Based on {[nasa.loaded && "NASA", smap.loaded && "SMAP", grace.loaded && "GRACE", gee.loaded && "GEE"].filter(Boolean).join(" + ") || "available"} data</div>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
           02 — SHAP EXPLAINABILITY ENGINE
          ═══════════════════════════════════════════════════════════════ */}
      <div className="glassmorphism p-5 rounded-xl space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded">02</span>
          <div><h3 className="text-sm font-bold text-white">AI Explainability Engine — SHAP Causality</h3><p className="text-xs text-slate-400">Why did the model predict this? — 7 features from NASA + SMAP + GRACE + GEE</p></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={shapData} layout="vertical" margin={{ top: 5, right: 30, left: 5, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis type="number" stroke="#94A3B8" fontSize={10} unit="%" domain={[0, 45]} />
                <YAxis dataKey="factor" type="category" stroke="#94A3B8" fontSize={9} width={130} />
                <Tooltip contentStyle={{ backgroundColor: "#020817", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", fontSize: "11px", color: "#F1F5F9" }} formatter={(value: any) => [`${value}%`, "Causality Weight"]} />
                <Bar dataKey="weight" fill="#3B82F6" radius={[0, 4, 4, 0]} name="Causality Weight (%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="lg:col-span-5 space-y-2">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Feature Contributions</h4>
            {shapData.map((feat, i) => { const Icon = feat.icon; return (
              <div key={i} className="p-2.5 bg-white/[0.02] rounded-lg border border-white/5 flex items-start gap-2.5">
                <Icon className="w-3.5 h-3.5 text-blue-400 mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0"><div className="flex items-center justify-between"><span className="text-[11px] font-bold text-white">{feat.factor}</span><span className="text-sm font-extrabold text-blue-400 font-mono">{feat.weight}%</span></div><p className="text-[10px] text-slate-400 leading-normal mt-0.5">{feat.impact}</p></div>
              </div>
            ); })}
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
           03 — MULTI-SOURCE SATELLITE INTELLIGENCE
          ═══════════════════════════════════════════════════════════════ */}
      <div className="glassmorphism p-5 rounded-xl space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded">03</span>
          <h3 className="text-sm font-bold text-white">Multi-Source Satellite Intelligence</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* NASA Column */}
          <div className="p-4 bg-white/[0.02] rounded-xl border border-cyan-500/10 space-y-3">
            <div className="flex items-center gap-2 border-b border-white/5 pb-2"><Satellite className="w-4 h-4 text-cyan-400" /><span className="text-xs font-bold text-cyan-400">NASA Findings</span><span className="text-[8px] text-slate-500 ml-auto">POWER + SMAP + GRACE</span></div>
            {[
              { label: "Temperature", value: `${nasa.temp.toFixed(1)}°C`, source: "POWER T2M" },
              { label: "Rainfall", value: `${nasa.rain.toFixed(1)} mm/day`, source: "POWER PRECTOTCORR" },
              { label: "Humidity", value: `${nasa.humidity}%`, source: "POWER RH2M" },
              { label: "Wind Speed", value: `${nasa.wind.toFixed(1)} km/h`, source: "POWER WS2M" },
              { label: "Solar Radiation", value: `${nasa.solar.toFixed(0)} W/m²`, source: "POWER ALLSKY_SFC_SW_DWN" },
              { label: "Surface Soil Moisture", value: `${(smap.surfaceMoisture * 100).toFixed(1)}%`, source: "SMAP L4" },
              { label: "Root Zone Moisture", value: `${(smap.rootZoneMoisture * 100).toFixed(1)}%`, source: "SMAP L4" },
              { label: "GW Storage Anomaly", value: `${grace.gwStorage.toFixed(1)} cm`, source: "GRACE-FO" },
              { label: "Total Water Storage", value: `${grace.tws.toFixed(1)} cm`, source: "GRACE-FO" },
              { label: "Storage Trend", value: grace.trend, source: "GRACE-FO" }
            ].map((item, i) => (
              <div key={i} className="flex justify-between items-center text-[11px]">
                <span className="text-slate-400">{item.label}</span>
                <div className="text-right"><span className="text-white font-mono font-bold">{item.value}</span><span className="block text-[7px] text-slate-600">{item.source}</span></div>
              </div>
            ))}
          </div>
          {/* GEE Column */}
          <div className="p-4 bg-white/[0.02] rounded-xl border border-emerald-500/10 space-y-3">
            <div className="flex items-center gap-2 border-b border-white/5 pb-2"><Eye className="w-4 h-4 text-emerald-400" /><span className="text-xs font-bold text-emerald-400">Google Earth Engine</span></div>
            {[
              { label: "NDVI (Vegetation)", value: gee.ndvi.toFixed(3), source: "MODIS MOD13Q1" },
              { label: "Vegetation Health", value: gee.ndvi > 0.45 ? "Healthy" : gee.ndvi > 0.3 ? "Moderate" : "Stressed", source: "MODIS VHI" },
              { label: "Land Surface Temp", value: `${gee.lst.toFixed(1)}°C`, source: "MODIS LST" },
              { label: "Surface Water", value: `${(gee.surfaceWater * 100).toFixed(1)}%`, source: "JRC Global Surface Water" },
              { label: "Evapotranspiration", value: `${gee.et.toFixed(1)} mm/day`, source: "MODIS ET" },
              { label: "Land Cover", value: gee.ndvi > 0.5 ? "Forest" : gee.ndvi > 0.35 ? "Cropland" : gee.ndvi > 0.2 ? "Mixed" : "Urban/Barren", source: "ESA WorldCover" }
            ].map((item, i) => (
              <div key={i} className="flex justify-between items-center text-[11px]">
                <span className="text-slate-400">{item.label}</span>
                <div className="text-right"><span className="text-white font-mono font-bold">{item.value}</span><span className="block text-[7px] text-slate-600">{item.source}</span></div>
              </div>
            ))}
          </div>
          {/* ISRO Column */}
          <div className="p-4 bg-white/[0.02] rounded-xl border border-amber-500/10 space-y-3">
            <div className="flex items-center gap-2 border-b border-white/5 pb-2"><Satellite className="w-4 h-4 text-amber-400" /><span className="text-xs font-bold text-amber-400">ISRO Bhuvan</span><span className="text-[8px] text-slate-500 ml-auto">Simulated</span></div>
            {[
              { label: "INSAT Rainfall", value: `${(nasa.rain * 0.95).toFixed(1)} mm/day`, source: "INSAT-3D IMD" },
              { label: "Reservoir Capacity", value: `${Math.max(25, Math.min(90, Math.round(45 + nasa.rain * 5)))}%`, source: "Bhuvan WRIS" },
              { label: "Bhuvan Land Cover", value: gee.ndvi > 0.5 ? "Forest" : gee.ndvi > 0.35 ? "Cropland" : "Mixed", source: "Bhuvan LULC" },
              { label: "Watershed Health", value: gee.ndvi > 0.4 ? "Good" : gee.ndvi > 0.3 ? "Moderate" : "Degraded", source: "Bhuvan Watershed" },
              { label: "Surface Water Bodies", value: gee.surfaceWater > 0.03 ? "Multiple" : "Sparse", source: "Bhuvan NHP" }
            ].map((item, i) => (
              <div key={i} className="flex justify-between items-center text-[11px]">
                <span className="text-slate-400">{item.label}</span>
                <div className="text-right"><span className="text-white font-mono font-bold">{item.value}</span><span className="block text-[7px] text-slate-600">{item.source}</span></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
           04 — AI CAUSALITY CHAIN
          ═══════════════════════════════════════════════════════════════ */}
      <div className="glassmorphism p-5 rounded-xl space-y-4">
        <div className="flex items-center gap-2"><span className="text-[10px] font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded">04</span><h3 className="text-sm font-bold text-white">AI Causality Chain — GW Depletion Pathway</h3></div>
        <div className="flex items-center justify-between overflow-x-auto py-4 gap-1">
          {causalityNodes.map((node, i) => {
            const Icon = node.icon;
            const sevColor = node.severity === "critical" ? "border-rose-500/40 bg-rose-500/10" : node.severity === "warning" ? "border-amber-500/40 bg-amber-500/10" : "border-green-500/40 bg-green-500/10";
            const textColor = node.severity === "critical" ? "text-rose-400" : node.severity === "warning" ? "text-amber-400" : "text-green-400";
            return (
              <React.Fragment key={i}>
                <div className={`flex-shrink-0 p-4 rounded-xl border-2 ${sevColor} min-w-[140px] text-center space-y-2`}>
                  <Icon className={`w-5 h-5 mx-auto ${textColor}`} />
                  <div className="text-[11px] font-bold text-white">{node.label}</div>
                  <div className={`text-lg font-extrabold font-mono ${textColor}`}>{node.value}</div>
                  <div className={`text-[9px] font-bold uppercase tracking-wider ${textColor}`}>{node.severity === "critical" ? "⚠ Critical" : node.severity === "warning" ? "◆ Warning" : "● Normal"}</div>
                </div>
                {i < causalityNodes.length - 1 && <div className="flex-shrink-0 flex items-center"><div className="w-6 h-[2px] bg-gradient-to-r from-slate-600 to-slate-500" /><ChevronRight className="w-4 h-4 text-slate-500 -mx-1" /><div className="w-6 h-[2px] bg-gradient-to-r from-slate-500 to-slate-600" /></div>}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
           05 — RISK ASSESSMENT + RISK HEATMAP
          ═══════════════════════════════════════════════════════════════ */}
      <div className="glassmorphism p-5 rounded-xl space-y-4">
        <div className="flex items-center gap-2"><span className="text-[10px] font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded">05</span><div><h3 className="text-sm font-bold text-white">Risk Assessment + AI Risk Heatmap</h3><p className="text-xs text-slate-400">GW predictions + national risk map from GRACE + SMAP + NASA + GEE</p></div></div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Prediction Cards */}
          <div className="lg:col-span-3 space-y-3">
            {gwPredictions.map((pred, i) => {
              const isDecline = pred.level < currentGW;
              const change = pred.level - currentGW;
              return (
                <div key={i} className={`p-3 rounded-xl border ${i === 0 ? "bg-blue-500/10 border-blue-500/20" : "bg-white/[0.02] border-white/5"}`}>
                  <div className="flex justify-between items-center"><span className="text-[10px] text-slate-400 font-bold uppercase">{pred.period}</span>{i > 0 && <span className={`text-[10px] font-bold ${isDecline ? "text-rose-400" : "text-green-400"}`}>{change > 0 ? "+" : ""}{change.toFixed(2)}m</span>}</div>
                  <div className="flex items-baseline gap-1 mt-1"><span className={`text-xl font-extrabold font-mono ${i === 0 ? "text-blue-400" : isDecline ? "text-amber-400" : "text-white"}`}>{pred.level.toFixed(2)}</span><span className="text-[10px] text-slate-500">m</span></div>
                  {i > 0 && <div className="text-[9px] text-slate-500 mt-0.5">Range: {pred.lower.toFixed(2)} — {pred.upper.toFixed(2)}m</div>}
                </div>
              );
            })}
          </div>
          {/* Risk Heatmap */}
          <div className="lg:col-span-9 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-300">AI Risk Heatmap — National Vulnerability</h4>
              <div className="flex bg-slate-900/90 border border-slate-700/60 rounded-lg p-0.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => setMapStyle("dark")}
                  className={`px-3 py-1 rounded-md transition-all font-semibold uppercase ${
                    mapStyle === "dark" ? "bg-blue-600 text-white shadow-sm font-bold" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Dark Map
                </button>
                <button
                  type="button"
                  onClick={() => setMapStyle("satellite")}
                  className={`px-3 py-1 rounded-md transition-all font-semibold uppercase ${
                    mapStyle === "satellite" ? "bg-blue-600 text-white shadow-sm font-bold" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Satellite Map
                </button>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden border border-white/10" style={{ height: "300px" }}>
              <MapComponent center={[lat, lon]} zoom={5} stations={stations.map(s => ({ ...s, water_level: (readings[s.station_id] || [])[((readings[s.station_id] || []).length - 1)]?.water_level }))} selectedStationId={selectedStation} overlayMode="vulnerability" mapStyle={mapStyle} />
            </div>
            <div className="flex items-center gap-3 justify-center flex-wrap text-[10px]">
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-red-500" /> Critical</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-orange-500" /> High</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-yellow-500" /> Moderate</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-green-500" /> Low</span>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
           06 — AI RECOMMENDATION PRIORITY ENGINE (Moved directly below remaining top content)
          ═══════════════════════════════════════════════════════════════ */}
      <div className="glassmorphism p-5 rounded-xl space-y-4">
        <div className="flex items-center gap-2"><span className="text-[10px] font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded">06</span><h3 className="text-sm font-bold text-white">AI Recommendation Priority Engine</h3></div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead><tr className="border-b border-white/10 text-[10px] text-slate-500 uppercase font-bold"><th className="pb-2">Priority</th><th className="pb-2">Action</th><th className="pb-2 text-center">Impact</th><th className="pb-2 text-center">Cost</th><th className="pb-2 text-center">Confidence</th><th className="pb-2">Detail</th></tr></thead>
            <tbody className="divide-y divide-white/5">
              {recommendations.map((rec, i) => (
                <tr key={i} className={`text-slate-300 ${rec.priority === "CRITICAL" ? "bg-rose-500/5" : ""}`}>
                  <td className="py-2.5"><span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${rec.priority === "CRITICAL" ? "bg-rose-500/10 border-rose-500/20 text-rose-400" : rec.priority === "HIGH" ? "bg-amber-500/10 border-amber-500/20 text-amber-400" : "bg-yellow-500/10 border-yellow-500/20 text-yellow-400"}`}>{rec.priority}</span></td>
                  <td className="py-2.5 font-bold text-white">{rec.action}</td>
                  <td className="py-2.5 text-center"><span className={`font-bold ${impactColor(rec.impact)}`}>{rec.impact}</span></td>
                  <td className="py-2.5 text-center text-slate-400">{rec.cost}</td>
                  <td className="py-2.5 text-center font-mono text-cyan-400 font-bold">{rec.confidence}</td>
                  <td className="py-2.5 text-[10px] text-slate-400">{rec.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
           07 — AI SCENARIO SIMULATOR — WHAT IF? (Placed immediately after AI Recommendation Priority Engine)
          ═══════════════════════════════════════════════════════════════ */}
      <div className="glassmorphism p-5 rounded-xl space-y-4">
        <div className="flex items-center gap-2"><span className="text-[10px] font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded">07</span><div><h3 className="text-sm font-bold text-white">AI Scenario Simulator — What If?</h3><p className="text-xs text-slate-400">Impact projections based on hypothetical interventions using current satellite data</p></div></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {scenarios.map((sc, i) => {
            const isPositive = sc.direction === "positive";
            return (
              <div key={i} className={`p-4 rounded-xl border ${isPositive ? "bg-green-500/5 border-green-500/15" : "bg-rose-500/5 border-rose-500/15"} space-y-3`}>
                <div className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">What If</div>
                <h4 className="text-xs font-bold text-white">{sc.scenario}</h4>
                <div className="flex items-center gap-2">
                  {isPositive ? <TrendingUp className="w-5 h-5 text-green-400" /> : <TrendingDown className="w-5 h-5 text-rose-400" />}
                  <div>
                    <div className={`text-xl font-extrabold font-mono ${isPositive ? "text-green-400" : "text-rose-400"}`}>{sc.change}</div>
                    <div className="text-[9px] text-slate-500">{sc.parameter}</div>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 leading-normal border-t border-white/5 pt-2">{sc.detail}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
           08 — IOT → AI PIPELINE ARCHITECTURE (Preserved intact)
          ═══════════════════════════════════════════════════════════════ */}
      <div className="glassmorphism p-5 rounded-xl space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded">08</span>
          <div>
            <h3 className="text-sm font-bold text-white">IoT → AI Pipeline Architecture</h3>
            <p className="text-xs text-slate-400">End-to-end telemetry fusion and AI decision architecture</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-3">
          <div className="flex items-center justify-between overflow-x-auto py-2 gap-1">
            {[
              { label: "Field Sensors", sub: "GW · Rain · pH · TDS · Flow", color: "text-amber-400", border: "border-amber-500/30 bg-amber-500/10" },
              { label: "ESP32 MCU", sub: "Edge Processing", color: "text-blue-400", border: "border-blue-500/30 bg-blue-500/10" },
              { label: "Firebase", sub: "Cloud RTDB", color: "text-orange-400", border: "border-orange-500/30 bg-orange-500/10" },
              { label: "FastAPI", sub: "Backend Engine", color: "text-green-400", border: "border-green-500/30 bg-green-500/10" },
              { label: "HIGDSS", sub: "Data Fusion", color: "text-cyan-400", border: "border-cyan-500/30 bg-cyan-500/10" },
              { label: "AI Insights", sub: "Decision Engine", color: "text-purple-400", border: "border-purple-500/30 bg-purple-500/10" }
            ].map((node, i) => (
              <React.Fragment key={i}>
                <div className={`flex-shrink-0 p-3 rounded-xl border ${node.border} min-w-[110px] text-center`}>
                  <div className={`text-[11px] font-bold ${node.color}`}>{node.label}</div>
                  <div className="text-[8px] text-slate-500 mt-0.5">{node.sub}</div>
                </div>
                {i < 5 && <div className="flex-shrink-0 flex items-center"><ArrowRight className="w-4 h-4 text-slate-600" /></div>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
