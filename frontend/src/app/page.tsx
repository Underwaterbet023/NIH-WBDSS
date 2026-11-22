"use client";

import React, { useState, useEffect } from "react";
import { useStore } from "@/store/useStore";
import { 
  Home as HomeIcon, LayoutDashboard, Layers, TrendingDown, CloudRain,
  Lightbulb, Heart, ShieldAlert, RefreshCw, Users, Shield, Droplets,
  Menu, X, Bell, LogOut
} from "lucide-react";

// Import subcomponents
import Home from "@/components/pages/Home";
import Dashboard from "@/components/pages/Dashboard";
import Climate from "@/components/pages/Climate";
import GisAnalytics from "@/components/pages/GisAnalytics";
import Predictions from "@/components/pages/Predictions";
import AiInsights from "@/components/pages/AiInsights";
import RechargeRecommendation from "@/components/pages/RechargeRecommendation";
import MarIntelligence from "@/components/pages/MarIntelligence";
import GapFillingEngine from "@/components/pages/GapFillingEngine";
import GroundwaterVulnerability from "@/components/pages/GroundwaterVulnerability";
import AdminPanel from "@/components/pages/AdminPanel";
import UserManagement from "@/components/pages/UserManagement";
import SplashScreen from "@/components/pages/SplashScreen";
import LoginPage from "@/components/pages/LoginPage";
import CitySearch from "@/components/CitySearch";

export default function MainPage() {
  const { 
    activePage, setActivePage, simulationMode, toggleSimulationMode, 
    addReading, alerts, isAuthenticated, currentUser, login, logout, restoreSession,
    dataSourceStatus
  } = useStore();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState("");
  const [mounted, setMounted] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [satelliteStatus, setSatelliteStatus] = useState<{
    online: boolean;
    mode: string;
    satellite_connected: boolean;
  }>({ online: true, mode: "REAL_TIME_SATELLITE_ACTIVE", satellite_connected: true });

  // Satellite live connection status checker & auto-sync engine
  useEffect(() => {
    const checkSat = async () => {
      try {
        const res = await fetch("http://localhost:9000/api/satellite-status");
        if (res.ok) {
          const data = await res.json();
          setSatelliteStatus(data);
          if (data.satellite_connected) {
            // Trigger background telemetry sync
            useStore.getState().fetchBackendData();
          }
        }
      } catch {
        setSatelliteStatus({ online: false, mode: "HISTORICAL_OFFLINE_CACHE", satellite_connected: false });
      }
    };

    // Initial check
    checkSat();

    // Auto-detect when network restores
    const handleOnline = () => {
      console.log("Network online detected. Synchronizing satellite data feeds...");
      checkSat();
      useStore.getState().fetchBackendData();
    };

    const handleOffline = () => {
      console.log("Network offline detected. Switching to local historical cache...");
      setSatelliteStatus({ online: false, mode: "HISTORICAL_OFFLINE_CACHE", satellite_connected: false });
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Continuous polling every 10 seconds for real-time telemetry updates
    const satInterval = setInterval(checkSat, 10000);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      clearInterval(satInterval);
    };
  }, []);

  useEffect(() => {
    setMounted(true);
    
    // Force light theme class on document element
    const root = window.document.documentElement;
    root.classList.add("light");
    root.classList.remove("dark");
    
    // Restore session if previously remembered
    restoreSession();

    // Fetch initial backend data
    useStore.getState().fetchBackendData();
    
    // Refresh backend data every 30 seconds
    const dataInterval = setInterval(() => {
      useStore.getState().fetchBackendData();
    }, 30000);

    // Live clock update
    const timer = setInterval(() => {
      const date = new Date();
      setCurrentTime(date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 1000);
    
    return () => {
      clearInterval(timer);
      clearInterval(dataInterval);
    };
  }, [restoreSession]);

  // WebSocket telemetry broker link
  useEffect(() => {
    let socket: WebSocket | null = null;
    
    if (!simulationMode) {
      try {
        socket = new WebSocket("ws://localhost:9000/ws/telemetry");
        
        socket.onopen = () => {
          console.log("WebSocket connected to FastAPI telemetry broker.");
        };
        
        socket.onmessage = (event) => {
          const payload = JSON.parse(event.data);
          if (payload.event === "telemetry") {
            addReading(payload.data.station_id, payload.data);
          }
        };
        
        socket.onerror = (err) => {
          console.warn("WebSocket telemetry fallback active:", err);
        };
        
        socket.onclose = () => {
          console.log("WebSocket connection closed.");
        };
      } catch (e) {
        console.warn("Could not start WebSockets link:", e);
      }
    }
    
    return () => {
      if (socket) socket.close();
    };
  }, [simulationMode, addReading]);

  // Sidebar core groundwater items
  const sidebarItems = [
    { label: "Home Overview", icon: HomeIcon, page: 0 },
    { label: "1. Executive Dashboard", icon: LayoutDashboard, page: 1 },
    { label: "2. Climate Intelligence", icon: CloudRain, page: 3 },
    { label: "3. GIS Analytics", icon: Layers, page: 4 },
    { label: "4. Groundwater Prediction", icon: TrendingDown, page: 5 },
    { label: "5. Recharge Recommendation", icon: Lightbulb, page: 10 },
    { label: "6. MAR Intelligence", icon: Droplets, page: 31 },
    { label: "7. Aquifer Health Index", icon: Heart, page: 11 },
    { label: "8. Gap Filling Engine", icon: RefreshCw, page: 13 },
    { label: "9. Groundwater Vulnerability", icon: ShieldAlert, page: 25 },
    { label: "10. User Governance & Access Control", icon: Users, page: 21 },
    ...(currentUser?.role === "Super Administrator" ? [{ label: "11. Admin Console", icon: Shield, page: 29 }] : []),
  ];

  const getPageTitle = () => {
    return sidebarItems.find(item => item.page === activePage)?.label || "Executive Dashboard";
  };

  const getBreadcrumbs = () => {
    const label = getPageTitle();
    return `Console / ${label}`;
  };

  if (!mounted) return null;

  // Authentication Workflow: Splash -> Loading -> Login Page -> Role Dashboard
  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  if (!isAuthenticated) {
    return <LoginPage onLogin={(user, remember) => login(user as any, remember)} />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-800 font-sans">
      
      {/* SIDEBAR NAVIGATION (Desktop) */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-slate-200 bg-white shadow-xs shrink-0 justify-between">
        
        {/* Title / Logo */}
        <div className="p-5 border-b border-slate-100 flex items-center gap-3">
          <div className="relative flex items-center justify-center shrink-0 w-9 h-9">
            <div className="w-full h-full rounded-full overflow-hidden border border-blue-200 bg-blue-50 flex items-center justify-center shadow-xs">
              <img 
                src="/logo.png" 
                alt="HIGDSS Logo" 
                className="w-full h-full object-cover rounded-full"
              />
            </div>
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-blue-900 tracking-wider font-outfit">HIGDSS</h2>
            <p className="text-[9px] text-slate-500 uppercase font-semibold">Groundwater Decision Support</p>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1 scrollbar">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isSelected = activePage === item.page;
            return (
              <button
                key={item.page}
                onClick={() => setActivePage(item.page)}
                className={`group w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  isSelected 
                    ? "bg-blue-600 text-white shadow-md font-bold" 
                    : "text-slate-600 hover:text-blue-600 hover:bg-blue-50"
                }`}
              >
                <Icon className={`w-4 h-4 ${isSelected ? "text-white" : "text-slate-400 group-hover:text-blue-600"}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* System Health Circular Widget & Simulation Mode */}
        <div className="p-4 border-t border-slate-100 space-y-3 bg-slate-50/50">
          <div className="p-3 bg-white border border-slate-200 rounded-lg flex items-center gap-3 shadow-2xs">
            <div className="relative w-9 h-9 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                <path className="text-slate-200" strokeWidth="3.5" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path className="text-emerald-500" strokeWidth="3.5" strokeDasharray={`${dataSourceStatus?.["IoT Ground Sensor Network"] === "Disabled" ? 0 : 94.6}, 100`} strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              </svg>
              <div className="absolute text-[8px] font-bold text-slate-700">{dataSourceStatus?.["IoT Ground Sensor Network"] === "Disabled" ? "0%" : "94%"}</div>
            </div>
            <div>
              <h4 className="text-[10px] font-bold text-slate-800 uppercase tracking-wider">System Health</h4>
              <p className="text-[9px] text-emerald-600 font-semibold">{dataSourceStatus?.["IoT Ground Sensor Network"] === "Disabled" ? "0/128 Stations" : "112/128 Stations Online"}</p>
            </div>
          </div>

          <div className="flex justify-between items-center bg-white border border-slate-200 p-2 rounded-lg text-[10px] font-semibold text-slate-600">
            <span>Simulation Mode</span>
            <button 
              onClick={toggleSimulationMode}
              className={`px-2 py-0.5 rounded font-bold uppercase transition ${
                simulationMode ? "bg-amber-100 text-amber-700 border border-amber-300" : "bg-blue-600 text-white"
              }`}
            >
              {simulationMode ? "On" : "Live"}
            </button>
          </div>
        </div>
      </aside>

      {/* MOBILE DRAWER MENU */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden bg-slate-900/40 backdrop-blur-xs">
          <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between p-4 h-full">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <span className="text-sm font-bold text-blue-900 font-outfit uppercase">HIGDSS Menu</span>
              <button onClick={() => setMobileMenuOpen(false)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            
            <nav className="flex-1 overflow-y-auto py-4 space-y-1">
              {sidebarItems.map((item) => (
                <button
                  key={item.page}
                  onClick={() => {
                    setActivePage(item.page);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-semibold transition-all ${
                    activePage === item.page 
                      ? "bg-blue-600 text-white shadow" 
                      : "text-slate-600 hover:bg-blue-50"
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  <span className="truncate">{item.label}</span>
                </button>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* MAIN CONTENT SHELL */}
      <main className="flex-1 flex flex-col overflow-hidden relative bg-slate-50">
        
        {/* HEADER */}
        <header className="h-16 border-b border-slate-200 bg-white shadow-2xs flex items-center justify-between px-6 z-10 shrink-0">
          <div className="flex items-center gap-3">
            <button className="lg:hidden" onClick={() => setMobileMenuOpen(true)}>
              <Menu className="w-5 h-5 text-slate-600" />
            </button>
            
            <div className="hidden md:block">
              <span className="text-xs text-slate-400 font-mono">{getBreadcrumbs()}</span>
              <h2 className="text-sm font-bold text-slate-800 font-outfit">{getPageTitle()}</h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Live Satellite Connectivity Status Indicator */}
            <div 
              className="hidden lg:inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold border transition-all shadow-2xs"
              style={{
                backgroundColor: satelliteStatus?.satellite_connected ? "#F0FDF4" : "#FFFBEB",
                borderColor: satelliteStatus?.satellite_connected ? "#86EFAC" : "#FDE68A",
                color: satelliteStatus?.satellite_connected ? "#15803D" : "#B45309"
              }}
            >
              <span 
                className={`w-2 h-2 rounded-full ${satelliteStatus?.satellite_connected ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} 
              />
              <span className="tracking-tight">
                {satelliteStatus?.satellite_connected ? "🛰️ Satellite Connected / Real-Time Data Active" : "📡 Historical Local Cache Active"}
              </span>
            </div>

            <span className="hidden sm:block text-[11px] font-bold font-mono text-slate-600 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded">
              {currentTime || "10:30:00 AM"}
            </span>

            <span className={`px-2.5 py-1 rounded text-[9px] font-bold uppercase tracking-widest ${
              currentUser?.role === "Super Administrator"
                ? "bg-purple-50 border border-purple-200 text-purple-700"
                : "bg-blue-50 border border-blue-200 text-blue-700"
            }`}>
              {currentUser?.role || "Groundwater Scientist"}
            </span>

            <div className="relative">
              <button 
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2 rounded-lg bg-slate-100 border border-slate-200 hover:border-slate-300 transition"
              >
                <Bell className="w-4 h-4 text-slate-600" />
                {alerts.filter(a => a.status === "Active").length > 0 && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-lg bg-white border border-slate-200 shadow-xl p-2 z-50 space-y-2">
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider px-2 border-b border-slate-100 pb-1">
                    System Alerts ({alerts.filter(a => a.status === "Active").length})
                  </div>
                  <div className="space-y-1 max-h-48 overflow-y-auto">
                    {alerts.filter(a => a.status === "Active").map((a) => (
                      <div key={a.id} className="p-2 hover:bg-slate-50 rounded text-[10px] text-slate-700 space-y-0.5">
                        <div className="flex justify-between font-bold text-slate-900">
                          <span>{a.alert_type} Warning</span>
                          <span className="text-rose-600">{a.station_id}</span>
                        </div>
                        <p className="truncate text-slate-500">{a.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 border-l border-slate-200 pl-4">
              <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs text-white shadow-xs" style={{
                background: "linear-gradient(135deg, #2563eb, #0284c7)",
              }}>
                {currentUser?.avatar || "GS"}
              </div>
              <div className="hidden xl:block text-left text-xs">
                <span className="font-bold text-slate-800 block">{currentUser?.name || "Groundwater Scientist"}</span>
                <span className="text-[9px] text-slate-500 uppercase">{currentUser?.role || "NIH"}</span>
              </div>
              <button
                onClick={() => { logout(); setShowSplash(false); }}
                className="p-1.5 rounded-lg hover:bg-rose-50 transition-colors text-slate-400 hover:text-rose-600 ml-1"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* BODY CONTAINER */}
        <section className="flex-1 p-6 overflow-y-auto scrollbar">
          
          {/* Page 0: Home Overview */}
          {activePage === 0 && <Home onNavigate={setActivePage} />}

          {/* Page 1: Executive Dashboard */}
          {activePage === 1 && <Dashboard />}

          {/* Page 3: Climate Intelligence */}
          {activePage === 3 && <Climate />}

          {/* Page 4: GIS Spatial Analytics */}
          {activePage === 4 && <GisAnalytics />}

          {/* Page 5: Groundwater Prediction */}
          {activePage === 5 && <Predictions />}

          {/* Page 10: Recharge Recommendation */}
          {activePage === 10 && <RechargeRecommendation />}

          {/* Page 31: MAR Intelligence */}
          {activePage === 31 && <MarIntelligence />}

          {/* Page 11: Aquifer Health Index */}
          {activePage === 11 && <AiInsights />}

          {/* Page 13: Gap Filling Engine */}
          {activePage === 13 && <GapFillingEngine />}

          {/* Page 25: Groundwater Vulnerability */}
          {activePage === 25 && <GroundwaterVulnerability />}

          {/* Page 21: User Governance & Access Control */}
          {activePage === 21 && <UserManagement />}

          {/* Page 29: Admin Console (Super Administrator only) */}
          {activePage === 29 && currentUser?.role === "Super Administrator" && (
            <AdminPanel currentUser={currentUser as any} />
          )}

        </section>

      </main>

    </div>
  );
}
