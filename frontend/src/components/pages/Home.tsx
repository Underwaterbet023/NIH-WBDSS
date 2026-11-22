"use client";

import React from "react";
import { useStore } from "@/store/useStore";
import CitySearch from "@/components/CitySearch";
import { 
  LayoutDashboard, CloudRain, Layers, TrendingDown, Lightbulb, 
  Droplets, Heart, RefreshCw, ShieldAlert, Users, ArrowRight, 
  Activity, Shield, CheckCircle2, Globe, Database, Cpu, Radio,
  Server, Zap, HardDrive, CheckCircle, Wifi, Compass, Layers3, ShieldCheck, Landmark, MapPin
} from "lucide-react";

interface HomeProps {
  onNavigate: (page: number) => void;
}

export default function Home({ onNavigate }: HomeProps) {
  const { customLocation, selectedStation, stations } = useStore();
  const activeStation = stations.find(s => s.station_id === selectedStation);
  const activeLocName = customLocation ? customLocation.name : (activeStation?.location || "Ahmedabad, Gujarat");
  const activeLat = customLocation ? customLocation.latitude : (activeStation?.latitude || 23.0225);
  const activeLon = customLocation ? customLocation.longitude : (activeStation?.longitude || 72.5714);
  const coreModules = [
    {
      title: "Executive Dashboard",
      description: "High-level administrative metrics, telemetry health, and key groundwater KPIs.",
      icon: LayoutDashboard,
      page: 1,
      badge: "Overview",
      color: "bg-blue-500",
      textColor: "text-blue-600",
      bgLight: "bg-blue-50/80",
      borderColor: "border-blue-200/80"
    },
    {
      title: "Climate Intelligence",
      description: "NASA POWER & satellite precipitation, evapotranspiration, and temperature analytics.",
      icon: CloudRain,
      page: 3,
      badge: "Satellite Data",
      color: "bg-cyan-500",
      textColor: "text-cyan-600",
      bgLight: "bg-cyan-50/80",
      borderColor: "border-cyan-200/80"
    },
    {
      title: "GIS Analytics",
      description: "Spatial GIS mapping, interactive station contours, and watershed overlays.",
      icon: Layers,
      page: 4,
      badge: "GIS & Maps",
      color: "bg-indigo-500",
      textColor: "text-indigo-600",
      bgLight: "bg-indigo-50/80",
      borderColor: "border-indigo-200/80"
    },
    {
      title: "Groundwater Prediction",
      description: "Multi-model AI drawdown forecasting (LSTM, XGBoost, Stacking Regressors).",
      icon: TrendingDown,
      page: 5,
      badge: "AI Models",
      color: "bg-purple-500",
      textColor: "text-purple-600",
      bgLight: "bg-purple-50/80",
      borderColor: "border-purple-200/80"
    },
    {
      title: "Recharge Recommendation",
      description: "Site suitability analysis for check dams, percolation tanks, and recharge shafts.",
      icon: Lightbulb,
      page: 10,
      badge: "MAR Planning",
      color: "bg-amber-500",
      textColor: "text-amber-600",
      bgLight: "bg-amber-50/80",
      borderColor: "border-amber-200/80"
    },
    {
      title: "MAR Intelligence",
      description: "Managed Aquifer Recharge efficiency, volumetric storage gains, and injection physics.",
      icon: Droplets,
      page: 31,
      badge: "Hydrogeology",
      color: "bg-blue-600",
      textColor: "text-blue-700",
      bgLight: "bg-blue-50/80",
      borderColor: "border-blue-200/80"
    },
    {
      title: "Aquifer Health Index",
      description: "Comprehensive aquifer health assessment, storage depletion, and sustainability scoring.",
      icon: Heart,
      page: 11,
      badge: "Health Index",
      color: "bg-emerald-500",
      textColor: "text-emerald-600",
      bgLight: "bg-emerald-50/80",
      borderColor: "border-emerald-200/80"
    },
    {
      title: "Gap Filling Engine",
      description: "Smart data gap filling, continuous sensor validation, and quality assurance.",
      icon: RefreshCw,
      page: 13,
      badge: "Data Quality",
      color: "bg-teal-500",
      textColor: "text-teal-600",
      bgLight: "bg-teal-50/80",
      borderColor: "border-teal-200/80"
    },
    {
      title: "Groundwater Vulnerability",
      description: "Vulnerability mapping, risk scoring, and contamination risk assessment.",
      icon: ShieldAlert,
      page: 25,
      badge: "Risk Assessment",
      color: "bg-rose-500",
      textColor: "text-rose-600",
      bgLight: "bg-rose-50/80",
      borderColor: "border-rose-200/80"
    },
    {
      title: "User Governance",
      description: "User management, role-based security permissions, and secure access control.",
      icon: Users,
      page: 21,
      badge: "Admin",
      color: "bg-slate-600",
      textColor: "text-slate-700",
      bgLight: "bg-slate-100/80",
      borderColor: "border-slate-300/80"
    }
  ];

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto pb-12 font-sans bg-[#F8FBFF] p-2 md:p-4 rounded-[24px]">
      
      {/* ═══════════════════════════════════════════════════════════════
           HERO SECTION — Preserved Reference Layout (Soft Scientific Gradient)
          ═══════════════════════════════════════════════════════════════ */}
      <div 
        className="relative overflow-hidden rounded-[24px] border border-[#D6E4FF] p-8 md:p-12 shadow-[0_15px_50px_rgba(30,64,175,0.08)] min-h-[340px] flex items-center justify-between"
        style={{
          background: "linear-gradient(135deg, #DFF4FF 0%, #CDE7FF 35%, #C7D7FF 70%, #D8C9FF 100%)"
        }}
      >
        {/* Subtle GIS Contour Lines & Scientific Grid Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(37,99,235,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(37,99,235,0.05)_1px,transparent_1px)] bg-[size:2.5rem_2.5rem] [mask-image:radial-gradient(ellipse_90%_90%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />
        
        {/* Soft Glowing Particles / Lighting */}
        <div className="absolute -top-20 -left-20 w-80 h-80 bg-white/50 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 right-1/4 w-80 h-80 bg-blue-300/30 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-[60px] items-center w-full">
          
          {/* Left Column — Text & CTAs */}
          <div className="lg:col-span-6 space-y-4 max-w-[620px]">
            {/* NIH Glass Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 backdrop-blur-md border border-white/90 text-[#1E3A8A] text-xs font-bold shadow-xs">
              <Landmark className="w-4 h-4 text-[#2563EB]" />
              <span>National Institute of Hydrology (NIH)</span>
            </div>

            {/* Title: 56px, 800 weight, #0F172A */}
            <h1 className="text-3xl md:text-[52px] font-extrabold text-[#0F172A] font-outfit tracking-tight leading-[1.05]">
              Groundwater Decision Support System (GDSS)
            </h1>

            {/* Description: 18px, 400 weight, #334155, max-w-[650px] */}
            <p className="text-[#334155] text-sm md:text-[18px] leading-relaxed font-normal">
              Welcome to the HIGDSS Groundwater Platform. An integrated, multi-source scientific framework for automated telemetry monitoring, AI drawdown predictions, Managed Aquifer Recharge (MAR) planning, and vulnerability assessments across Indian river basins.
            </p>

            {/* Buttons Row */}
            <div className="flex flex-wrap gap-4 pt-2 items-center">
              {/* Primary Button: White BG, Blue text, 14px rounded, h-12 */}
              <button
                onClick={() => onNavigate(1)}
                className="h-[48px] px-6 rounded-[14px] bg-white hover:bg-slate-50 text-[#2563EB] font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-md shadow-blue-900/10 hover:-translate-y-0.5 flex items-center gap-2 cursor-pointer border border-white/80"
              >
                <span>Go to Executive Dashboard</span>
                <ArrowRight className="w-4 h-4 text-[#2563EB]" />
              </button>

              {/* Secondary Button: Blue gradient, White text, h-12 */}
              <button
                onClick={() => onNavigate(5)}
                className="h-[48px] px-6 rounded-[14px] bg-gradient-to-r from-[#2563EB] to-[#3B82F6] hover:from-blue-700 hover:to-blue-600 text-white font-bold text-xs transition-all duration-200 shadow-md shadow-blue-600/30 hover:-translate-y-0.5 flex items-center gap-2 cursor-pointer"
              >
                <TrendingDown className="w-4 h-4 text-white" />
                <span>Groundwater Prediction</span>
              </button>
            </div>
          </div>

          {/* Right Column — Evaporation Hero Graphic & Floating Stats */}
          <div className="lg:col-span-6 flex flex-col sm:flex-row items-center justify-center lg:justify-end gap-6 sm:gap-8 relative w-full">
            
            {/* Evaporation SVG Graphic Container */}
            <div className="hero-svg-entrance-wrapper flex items-center justify-center shrink-0 mx-auto sm:mx-0">
              <img 
                src="/Evaporation.svg" 
                alt="HIGDSS Evaporation Hydrology Cycle" 
                className="hero-evaporation-svg w-[200px] sm:w-[260px] lg:w-[320px] xl:w-[380px] 2xl:w-[420px] h-auto shrink-0 object-contain" 
              />
            </div>

            {/* Floating Statistics Glass Panel (Far Right) */}
            <div className="bg-white/80 backdrop-blur-xl border border-white/90 rounded-[18px] p-5 shadow-[0_10px_30px_rgba(30,64,175,0.08)] min-w-[145px] space-y-4 shrink-0">
              <div>
                <div className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">Data Sources</div>
                <div className="text-2xl font-extrabold text-[#0F172A] font-outfit">28+</div>
                <div className="text-[10px] text-[#475569] font-medium">Active Feeds</div>
              </div>

              <div className="border-t border-slate-200/60 pt-3">
                <div className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">AI Models</div>
                <div className="text-2xl font-extrabold text-[#2563EB] font-outfit">6</div>
                <div className="text-[10px] text-[#475569] font-medium">Operational</div>
              </div>

              <div className="border-t border-slate-200/60 pt-3">
                <div className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">Coverage</div>
                <div className="text-2xl font-extrabold text-[#0F172A] font-outfit">85%</div>
                <div className="text-[10px] text-[#475569] font-medium">River Basins</div>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
           LIVE KPI CARDS (4 Premium Stat Cards)
          ═══════════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Card 1: Active Monitoring Wells */}
        <div className="group bg-white border border-[#E2E8F0] hover:border-blue-400 p-6 rounded-[20px] shadow-xs hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-1 transition-all duration-300 space-y-3 cursor-pointer">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#475569] uppercase tracking-wider">Active Monitoring Wells</span>
            <div className="p-3 bg-blue-50 rounded-xl text-[#2563EB] group-hover:scale-110 transition-transform">
              <Cpu className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-[#0F172A] font-outfit">128 DWLR</div>
          <div className="flex items-center gap-1.5 text-xs text-[#16A34A] font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            <span>94.6% Live Telemetry Stream</span>
          </div>
        </div>

        {/* Card 2: Average Water Table Depth */}
        <div className="group bg-white border border-[#E2E8F0] hover:border-cyan-400 p-6 rounded-[20px] shadow-xs hover:shadow-xl hover:shadow-cyan-500/10 hover:-translate-y-1 transition-all duration-300 space-y-3 cursor-pointer">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#475569] uppercase tracking-wider">Avg Water Table Depth</span>
            <div className="p-3 bg-cyan-50 rounded-xl text-[#38BDF8] group-hover:scale-110 transition-transform">
              <Droplets className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-[#0F172A] font-outfit">14.36 m bgl</div>
          <div className="text-xs text-[#475569] font-medium flex items-center gap-1">
            <Activity className="w-3.5 h-3.5 text-cyan-500" />
            <span>Seasonal Monsoon Recovery Active</span>
          </div>
        </div>

        {/* Card 3: MAR Suitability Score */}
        <div className="group bg-white border border-[#E2E8F0] hover:border-amber-400 p-6 rounded-[20px] shadow-xs hover:shadow-xl hover:shadow-amber-500/10 hover:-translate-y-1 transition-all duration-300 space-y-3 cursor-pointer">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#475569] uppercase tracking-wider">MAR Suitability Score</span>
            <div className="p-3 bg-amber-50 rounded-xl text-[#F59E0B] group-hover:scale-110 transition-transform">
              <Lightbulb className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-[#0F172A] font-outfit">88.4 / 100</div>
          <div className="text-xs text-[#F59E0B] font-semibold flex items-center gap-1">
            <Zap className="w-3.5 h-3.5" />
            <span>High Potential in Unconfined Strata</span>
          </div>
        </div>

        {/* Card 4: Aquifer Health Index */}
        <div className="group bg-white border border-[#E2E8F0] hover:border-emerald-400 p-6 rounded-[20px] shadow-xs hover:shadow-xl hover:shadow-emerald-500/10 hover:-translate-y-1 transition-all duration-300 space-y-3 cursor-pointer">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#475569] uppercase tracking-wider">Aquifer Health Index</span>
            <div className="p-3 bg-emerald-50 rounded-xl text-[#16A34A] group-hover:scale-110 transition-transform">
              <Heart className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-[#0F172A] font-outfit">84.2 (Safe)</div>
          <div className="text-xs text-[#16A34A] font-medium flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Balanced Storage vs Extraction</span>
          </div>
        </div>

      </div>

      {/* ═══════════════════════════════════════════════════════════════
           GROUNDWATER INTELLIGENCE MODULES DIRECTORY (5x2 Grid)
          ═══════════════════════════════════════════════════════════════ */}
      <div className="space-y-6 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#0F172A] font-outfit">Groundwater Intelligence Modules</h2>
            <p className="text-xs md:text-sm text-[#475569] mt-0.5">Access specialized analytical centers focused on groundwater decision support.</p>
          </div>
          <span className="text-xs font-bold px-3 py-1.5 bg-blue-50 text-[#2563EB] rounded-full border border-blue-200/80 shadow-2xs">
            10 Retained Core Modules
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {coreModules.map((module) => {
            const Icon = module.icon;
            return (
              <div
                key={module.page}
                onClick={() => onNavigate(module.page)}
                className="group bg-white border border-[#E2E8F0] hover:border-blue-500/60 p-6 rounded-[20px] shadow-xs hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className={`p-3 rounded-[14px] ${module.bgLight} ${module.textColor} border ${module.borderColor} group-hover:scale-105 transition-transform`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#F7FAFC] text-[#475569] border border-[#E2E8F0]">
                      {module.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-[#0F172A] group-hover:text-[#2563EB] transition-colors font-outfit leading-tight">
                      {module.title}
                    </h3>
                    <p className="text-xs text-[#475569] leading-relaxed mt-2 line-clamp-3">
                      {module.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs font-bold text-[#2563EB]">
                  <span className="group-hover:underline">Open Module</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
           BOTTOM STATUS & INFRASTRUCTURE CARDS
          ═══════════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        
        {/* System & AI Model Health */}
        <div className="bg-white border border-[#E2E8F0] p-6 rounded-[20px] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <span className="text-xs font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
              <Server className="w-4 h-4 text-[#2563EB]" />
              System Status
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
              OPERATIONAL
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-[#475569]">AI Models Engine</span>
              <span className="font-bold text-[#16A34A] flex items-center gap-1"><CheckCircle className="w-3 h-3" /> 6/6 Online</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#475569]">DWLR Telemetry Feeds</span>
              <span className="font-bold text-[#16A34A] flex items-center gap-1"><CheckCircle className="w-3 h-3" /> 112/128 Active</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#475569]">Database Cluster</span>
              <span className="font-bold text-[#16A34A] flex items-center gap-1"><CheckCircle className="w-3 h-3" /> 99.9% Uptime</span>
            </div>
          </div>
        </div>

        {/* Satellite Data APIs */}
        <div className="bg-white border border-[#E2E8F0] p-6 rounded-[20px] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <span className="text-xs font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
              <Globe className="w-4 h-4 text-cyan-600" />
              Satellite APIs
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-[#2563EB] border border-blue-200">
              CONNECTED
            </span>
          </div>

          <div className="flex flex-wrap gap-2 text-[11px]">
            {["NASA POWER", "NASA SMAP", "NASA GRACE", "Google Earth Engine", "ISRO Bhuvan"].map((api, idx) => (
              <span key={idx} className="px-2.5 py-1 rounded-lg bg-[#F7FAFC] border border-[#E2E8F0] text-[#0F172A] font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
                {api}
              </span>
            ))}
          </div>
        </div>

        {/* Cloud Security & Governance */}
        <div className="bg-white border border-[#E2E8F0] p-6 rounded-[20px] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <span className="text-xs font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
              <Shield className="w-4 h-4 text-purple-600" />
              Security & Storage
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
              LEVEL 5 SECURE
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-[#475569]">Cloud Storage</span>
              <span className="font-bold text-[#0F172A] font-mono">2.4 TB Synced</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#475569]">Active Session Role</span>
              <span className="font-bold text-[#2563EB]">Research Scientist</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#475569]">Telemetry Encryption</span>
              <span className="font-mono text-[10px] text-slate-500">AES-256 / JWT SECURED</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
