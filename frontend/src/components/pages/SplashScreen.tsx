"use client";

import React, { useEffect, useState } from "react";
import { 
  Landmark, Shield, Globe, Cpu, Droplets, Radio, Zap, Activity, Lock
} from "lucide-react";

interface SplashScreenProps {
  onComplete: () => void;
}

const LOADING_MESSAGES = [
  "Initializing HIGDSS Platform...",
  "Connecting NASA POWER...",
  "Loading Google Earth Engine...",
  "Loading SMAP Data...",
  "Synchronizing GRACE...",
  "Preparing AI Models...",
  "Loading GIS Intelligence...",
  "Connecting Hydrological Services...",
  "Preparing Scientific Dashboard...",
  "Finalizing Secure Environment..."
];

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const [progress, setProgress] = useState(0);
  const [messageIndex, setMessageIndex] = useState(0);
  const [videoLoaded, setVideoLoaded] = useState(false);

  // Smooth loading progress increment (~4 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            onComplete();
          }, 400);
          return 100;
        }
        return prev + 1;
      });
    }, 40);

    return () => clearInterval(interval);
  }, [onComplete]);

  // Message rotator every 2 seconds
  useEffect(() => {
    const msgInterval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2000);

    return () => clearInterval(msgInterval);
  }, []);

  return (
    <div 
      className="splash-container fixed inset-0 z-50 flex flex-col items-center justify-between p-6 md:p-10 font-sans overflow-hidden select-none bg-[#030A1E]"
      style={{ boxShadow: "inset 0 0 180px rgba(0,0,0,0.45)" }}
    >
      
      {/* ── 1. Full Viewport Background Video (Optimized 2MB Asset + Hardware Decoding) ── */}
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onCanPlay={() => setVideoLoaded(true)}
        className={`fixed inset-0 z-0 w-full h-full object-cover transition-opacity duration-700 ${
          videoLoaded ? "opacity-100" : "opacity-90"
        }`}
        style={{
          willChange: "transform",
          transform: "translateZ(0)",
          backfaceVisibility: "hidden"
        }}
      >
        <source src="/Video/35427-407130886_medium.mp4" type="video/mp4" />
        <source src="/splash_bg.mp4" type="video/mp4" />
      </video>

      {/* ── 2. Cinematic Gradient Overlay ── */}
      <div 
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background: "linear-gradient(180deg, rgba(3,12,32,0.62) 0%, rgba(4,20,45,0.68) 40%, rgba(5,28,60,0.76) 100%)"
        }}
      />

      {/* ── 3. Soft Radial Spotlight Behind Center Content ── */}
      <div 
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background: "radial-gradient(circle at 50% 50%, rgba(8,28,65,0.50) 0%, rgba(8,28,65,0.22) 45%, transparent 80%)"
        }}
      />

      {/* ── 4. CENTER FLOATING CONTENT ── */}
      <div 
        className="relative z-[100] max-w-4xl w-full text-center space-y-5 my-auto pt-4 transition-all duration-700 animate-fadeIn"
        style={{ zIndex: 100, position: "relative" }}
      >
        
        {/* ── TOP BADGE: Dark Glass Pill with Cyan Border & Crystal Clear White Text ── */}
        <div 
          className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold tracking-widest uppercase shadow-xl backdrop-blur-md mx-auto mb-1"
          style={{
            background: "rgba(3, 14, 38, 0.78)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            border: "1px solid rgba(56, 189, 248, 0.45)",
            boxShadow: "0 4px 20px rgba(0, 0, 0, 0.6), 0 0 15px rgba(56, 189, 248, 0.25)",
            color: "#FFFFFF"
          }}
        >
          <Shield className="w-4 h-4 text-[#38BDF8] drop-shadow-[0_0_8px_rgba(56,189,248,0.8)]" />
          <span 
            style={{ 
              color: "#FFFFFF", 
              fontWeight: 700, 
              letterSpacing: "1.5px",
              textShadow: "0 2px 6px rgba(0, 0, 0, 0.9)"
            }}
          >
            Scientific Decision Support Environment
          </span>
        </div>

        {/* ── MAIN HEADING GROUP (HIGDSS Title & Subtitle FIRST) ── */}
        <div className="space-y-3">
          {/* Main Title: HIGDSS (68px, Bold 800, Pure White, Text Shadow & Glow) */}
          <h1 
            className="text-5xl sm:text-6xl md:text-[68px] font-extrabold tracking-[-1px] leading-none"
            style={{ 
              color: "#FFFFFF",
              fontSize: "68px",
              fontWeight: 800,
              letterSpacing: "-1px",
              textShadow: "0 4px 24px rgba(0,0,0,0.85), 0 0 30px rgba(37,99,235,0.3)"
            }}
          >
            HIGDSS
          </h1>

          {/* Subtitle (26px, rgba(255,255,255,0.94), Text Shadow) */}
          <h2 
            className="text-xl sm:text-2xl md:text-[26px] font-medium tracking-tight max-w-3xl mx-auto leading-snug"
            style={{ 
              color: "rgba(255,255,255,0.94)",
              fontSize: "26px",
              fontWeight: 500,
              textShadow: "0 3px 14px rgba(0,0,0,0.75)" 
            }}
          >
            Hydrological Intelligence & Groundwater Decision Support System
          </h2>
        </div>

        {/* ── PERFECT FROSTED GLASS LOGO EMBLEM (POSITIONED BELOW HEADING) ── */}
        <div className="pt-2 pb-1">
          <div className="relative w-[116px] h-[116px] mx-auto flex items-center justify-center animate-[bounce_5s_infinite]">
            {/* Ambient Backlight Glow */}
            <div 
              className="absolute inset-0 rounded-full blur-xl opacity-80"
              style={{ backgroundColor: "rgba(37, 99, 235, 0.55)" }}
            />
            {/* Frosted Glass Outer Bezel Frame */}
            <div 
              className="w-full h-full rounded-full p-1 flex items-center justify-center relative z-10"
              style={{
                background: "linear-gradient(135deg, rgba(56, 189, 248, 0.5) 0%, rgba(37, 99, 235, 0.7) 50%, rgba(6, 182, 212, 0.5) 100%)",
                backdropFilter: "blur(16px)",
                WebkitBackdropFilter: "blur(16px)",
                boxShadow: "0 0 35px rgba(37, 99, 235, 0.55), inset 0 0 15px rgba(255, 255, 255, 0.2)"
              }}
            >
              {/* Inner Circular Logo Wrapper (Clips image into a 100% seamless circle) */}
              <div className="w-full h-full rounded-full overflow-hidden bg-[#020817] flex items-center justify-center border-2 border-white/40 shadow-inner relative">
                <img 
                  src="/logo.png" 
                  alt="HIGDSS Logo" 
                  className="w-full h-full object-cover rounded-full scale-105"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    const fallback = e.currentTarget.parentElement?.querySelector('.landmark-fallback');
                    if (fallback) fallback.classList.remove('hidden');
                  }}
                />
                <Landmark className="landmark-fallback hidden w-11 h-11 text-[#38BDF8] drop-shadow-[0_0_10px_rgba(56,189,248,0.8)]" />
              </div>
            </div>
          </div>
        </div>

        {/* ── ORGANIZATION NAME (DIRECTLY BELOW LOGO) ── */}
        <div className="inline-flex flex-col items-center">
          <span 
            className="text-sm font-bold uppercase tracking-widest"
            style={{ 
              color: "#7DD3FC",
              fontWeight: 700,
              letterSpacing: "1.2px",
              textShadow: "0 2px 10px rgba(0,0,0,0.6)" 
            }}
          >
            National Institute of Hydrology (NIH)
          </span>
          <div className="w-24 h-0.5 bg-[#7DD3FC] rounded-full mt-1.5 opacity-80 shadow-[0_0_10px_#7DD3FC]" />
        </div>

        {/* ── ROTATING LOADING MESSAGE ── */}
        <div 
          className="text-base sm:text-lg font-medium tracking-wider font-mono h-7 flex items-center justify-center"
          style={{ 
            color: "rgba(255,255,255,0.92)",
            fontSize: "18px",
            textShadow: "0 2px 8px rgba(0,0,0,0.6)" 
          }}
        >
          {LOADING_MESSAGES[messageIndex]}
        </div>

        {/* ── PROGRESS BAR (560px x 10px) ── */}
        <div className="max-w-[560px] w-full mx-auto space-y-2">
          <div className="relative flex items-center gap-4">
            {/* Track */}
            <div 
              className="flex-1 rounded-full overflow-hidden border border-white/20 shadow-inner backdrop-blur-md"
              style={{ 
                background: "rgba(255, 255, 255, 0.18)",
                height: "10px"
              }}
            >
              <div 
                className="h-full rounded-full transition-all duration-150 ease-out relative"
                style={{
                  width: `${progress}%`,
                  background: "linear-gradient(to right, #2563EB, #38BDF8, #06B6D4)",
                  boxShadow: "0 0 24px rgba(56, 189, 248, 0.5)"
                }}
              >
                <div className="absolute inset-0 bg-white/30 animate-pulse" />
              </div>
            </div>

            {/* Percentage Display */}
            <span 
              className="text-xl font-extrabold font-mono w-12 text-right"
              style={{ 
                color: "#FFFFFF",
                textShadow: "0 2px 8px rgba(0,0,0,0.7)"
              }}
            >
              {progress}%
            </span>
          </div>
        </div>

        {/* ── STATUS CHIPS (One Centered Row, Dark Glass Style, Pulsing Green Dots) ── */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2 max-w-4xl mx-auto">
          {[
            { icon: Globe, label: "NASA POWER", status: "ONLINE", pulse: true },
            { icon: Cpu, label: "Google Earth Engine", status: "CONNECTED", pulse: true },
            { icon: Droplets, label: "SMAP", status: "READY", pulse: true },
            { icon: Radio, label: "GRACE", status: "READY", pulse: true },
            { icon: Zap, label: "FastAPI", status: "CONNECTED", pulse: true },
            { icon: Activity, label: "AI Models", status: "LOADED", pulse: true }
          ].map((chip, idx) => {
            const IconComponent = chip.icon;
            return (
              <div 
                key={idx}
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-2 shadow-lg backdrop-blur-md"
                style={{
                  background: "rgba(4, 18, 46, 0.70)",
                  backdropFilter: "blur(12px)",
                  WebkitBackdropFilter: "blur(12px)",
                  border: "1px solid rgba(56, 189, 248, 0.3)",
                  color: "#FFFFFF",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.4)"
                }}
              >
                <IconComponent className="w-3.5 h-3.5" style={{ color: "rgba(255,255,255,0.9)" }} />
                <span className="font-bold" style={{ color: "#FFFFFF", textShadow: "0 1px 3px rgba(0,0,0,0.6)" }}>{chip.label}</span>
                <span className="font-mono text-[10px] font-extrabold flex items-center gap-1.5" style={{ color: "#34D399" }}>
                  <span className={`w-1.5 h-1.5 rounded-full bg-[#34D399] ${chip.pulse ? 'animate-pulse' : ''}`} style={{ backgroundColor: "#34D399" }} />
                  {chip.status}
                </span>
              </div>
            );
          })}
        </div>

      </div>

      {/* ── FOOTER: NIH CYBERSECURITY ── */}
      <div className="relative z-[100] flex flex-col items-center gap-1 pb-2">
        <div 
          className="flex items-center gap-2 text-xs font-medium tracking-wide font-mono"
          style={{ color: "rgba(255, 255, 255, 0.85)", textShadow: "0 1px 6px rgba(0,0,0,0.7)" }}
        >
          <Lock className="w-3.5 h-3.5 text-[#38BDF8]" />
          <span style={{ color: "rgba(255, 255, 255, 0.85)" }}>Secured by NIH Cybersecurity Protocol</span>
          <span className="text-white/40">•</span>
          <span className="w-2 h-2 rounded-full bg-[#34D399] inline-block animate-pulse" />
          <span style={{ color: "#34D399", fontWeight: 700 }}>All Systems Operational</span>
        </div>
      </div>

    </div>
  );
}
