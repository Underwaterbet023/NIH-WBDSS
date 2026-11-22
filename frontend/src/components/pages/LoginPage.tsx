"use client";

import React, { useState, useEffect, useRef } from "react";
import { Eye, EyeOff, Shield, Lock, User, AlertTriangle, Loader2, ShieldCheck, Landmark } from "lucide-react";

export interface AuthUser {
  id?: string;
  user_id?: string;
  name: string;
  email: string;
  role: "Research Scientist" | "Senior Scientist" | "NIH Administrator" | "Super Administrator";
  avatar: string;
  clearance_level?: string;
}

interface LoginPageProps {
  onLogin: (user: AuthUser, rememberMe: boolean) => void;
  theme?: "light" | "dark";
  onBack?: () => void;
}

export default function LoginPage({ onLogin, theme = "light", onBack }: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError("Please enter both Email ID and Password.");
      triggerShake();
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("http://localhost:9000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password: password.trim() })
      });

      const data = await response.json();

      if (response.ok && data.user) {
        onLogin(data.user, rememberMe);
        return;
      } else {
        setError(data.detail || "Invalid email or password. Access restricted to authorized NIH personnel.");
        triggerShake();
        return;
      }
    } catch (err) {
      console.warn("Backend API offline, evaluating offline auth fallback...", err);
      // Fallback check for authorized accounts if backend server is offline
      const inputEmail = email.trim().toLowerCase();
      const inputPassword = password.trim();

      const FALLBACK_ACCOUNTS: Record<string, AuthUser & { pass: string }> = {
        "adminnih2390@nih.gov.in": {
          user_id: "NIH-ADM-000",
          name: "ADMIN",
          email: "adminnih2390@nih.gov.in",
          pass: "asdfqwer2490@123nih",
          role: "Super Administrator",
          avatar: "AD",
          clearance_level: "LEVEL 5 CLEARANCE"
        },
        "rajputsanskar5279@nih.gov.in": {
          user_id: "NIH-USR-001",
          name: "Sanskar Kumar",
          email: "rajputsanskar5279@nih.gov.in",
          pass: "Qwertyuinih525@25",
          role: "Super Administrator",
          avatar: "SK",
          clearance_level: "LEVEL 5 CLEARANCE"
        },
        "guptasushindra257@nih.gov.in": {
          user_id: "NIH-USR-002",
          name: "Dr. Sushindra Kumar Gupta",
          email: "guptasushindra257@nih.gov.in",
          pass: "guptasushindra523@93",
          role: "Senior Scientist",
          avatar: "SG",
          clearance_level: "LEVEL 3 CLEARANCE"
        },
        "kumarsanjay290@nih.gov.in": {
          user_id: "NIH-USR-003",
          name: "Dr. Sanjay Kumar",
          email: "kumarsanjay290@nih.gov.in",
          pass: "kumarsanjay160@24",
          role: "NIH Administrator",
          avatar: "SK",
          clearance_level: "LEVEL 3 CLEARANCE"
        },
        "person23432@nih.gov.in": {
          user_id: "NIH-USR-004",
          name: "Person",
          email: "person23432@nih.gov.in",
          pass: "person2999@nih",
          role: "Research Scientist",
          avatar: "P",
          clearance_level: "LEVEL 3 CLEARANCE"
        }
      };

      const found = FALLBACK_ACCOUNTS[inputEmail];
      if (found && found.pass === inputPassword) {
        onLogin(found, rememberMe);
      } else {
        setError("Invalid email or password. Access restricted to authorized NIH personnel.");
        triggerShake();
      }
    } finally {
      setIsLoading(false);
    }
  };

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  return (
    <div className="min-h-screen w-full relative flex items-center justify-center p-4 font-sans text-slate-800 overflow-hidden bg-[#06152d]">
      
      {/* ── 1. Full-Viewport SVG Background Layer (Underwater Ocean Fish & Turtle) ── */}
      <div 
        className="fixed inset-0 z-0 bg-no-repeat bg-center bg-cover bg-fixed opacity-75 pointer-events-none filter brightness-125 contrast-110"
        style={{ backgroundImage: "url('/underwater_bg.svg')" }}
      />

      {/* ── 2. Subtle Dark Gradient Overlay to enhance SVG visibility and form contrast ── */}
      <div className="fixed inset-0 z-0 bg-gradient-to-b from-[#06152d]/40 via-[#071b38]/50 to-[#040C1C]/70 pointer-events-none" />

      {/* ── 3. Soft Azure Glow & Low-Opacity GIS Technical Grid ── */}
      <div className="fixed inset-0 z-0 bg-[radial-gradient(circle_at_50%_35%,rgba(14,165,233,0.15),transparent_65%)] pointer-events-none" />
      <div className="fixed inset-0 z-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* ── 4. Centered Premium Enterprise White Authentication Card ── */}
      <div className={`w-full max-w-md bg-white/95 backdrop-blur-2xl border border-white/90 shadow-2xl shadow-cyan-950/70 rounded-[24px] p-8 relative z-10 space-y-6 ${shake ? "animate-shake" : ""}`}>
        
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center shadow-sm">
            <Landmark className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-blue-950 font-outfit tracking-wider">HIGDSS AUTHENTICATION</h1>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mt-0.5">National Institute of Hydrology</p>
          </div>
        </div>

        {/* Security Warning Badge */}
        <div className="p-3 bg-amber-50/90 border border-amber-200/80 rounded-xl flex items-center gap-2.5 text-xs text-amber-800 font-medium shadow-xs">
          <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
          <span>Restricted Portal: Enter your authorized NIH staff credentials to sign in.</span>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs text-rose-700 font-medium animate-fadeIn">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Official Email ID
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                ref={emailRef}
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@nih.gov.in"
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50/90 border border-slate-300 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-xl text-xs font-semibold text-slate-800 placeholder-slate-400 outline-none transition"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-9 pr-9 py-2.5 bg-slate-50/90 border border-slate-300 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-xl text-xs font-semibold text-slate-800 placeholder-slate-400 outline-none transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 text-xs">
            <label className="flex items-center gap-2 text-slate-600 font-medium cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Remember Session</span>
            </label>
            <span className="text-slate-400 font-mono text-[10px]">BCRYPT / JWT SECURED</span>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Verifying Credentials...</span>
              </>
            ) : (
              <>
                <Shield className="w-4 h-4 text-white" />
                <span>SIGN IN TO HIGDSS</span>
              </>
            )}
          </button>
        </form>

        {/* Footer info */}
        <div className="pt-4 border-t border-slate-100 text-center text-[10px] text-slate-400 space-y-1">
          <p className="font-semibold text-slate-500 uppercase">National Institute of Hydrology (NIH), Roorkee</p>
          <p>Hydrological Intelligence & Groundwater Decision Support System v2.0</p>
        </div>

      </div>

    </div>
  );
}
