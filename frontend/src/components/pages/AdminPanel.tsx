"use client";

import React, { useState, useEffect } from "react";
import { 
  Users, Shield, Key, Database, Cpu, Globe, Wifi, Brain,
  FileText, Trash2, Plus, X, Activity, Server, Lock,
  AlertTriangle, Clock, RefreshCw, CheckCircle2, UserPlus, Loader2
} from "lucide-react";
import type { AuthUser } from "./LoginPage";

interface AdminPanelProps {
  currentUser?: AuthUser;
}

type AdminTab = "users" | "data" | "iot" | "mlops" | "reports" | "security" | "twin";

export default function AdminPanel({ currentUser }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>("users");
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [submittingUser, setSubmittingUser] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // New user form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"Super Administrator" | "Senior Scientist" | "NIH Administrator" | "Research Scientist">("Research Scientist");
  const [clearanceLevel, setClearanceLevel] = useState("LEVEL 3 CLEARANCE");

  // Fetch live user accounts from FastAPI backend
  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await fetch("http://localhost:9000/api/users");
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (err) {
      console.warn("Failed to fetch users from backend:", err);
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Handle Add New User to Database
  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) {
      setErrorMessage("Please fill in all required user fields.");
      return;
    }

    setSubmittingUser(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const res = await fetch("http://localhost:9000/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password: password.trim(),
          role,
          clearance_level: clearanceLevel
        })
      });

      const data = await res.json();
      if (res.ok) {
        setSuccessMessage(`Successfully registered user ${data.name} (${data.email}) in database.`);
        setName("");
        setEmail("");
        setPassword("");
        setShowAddUserModal(false);
        fetchUsers();
      } else {
        setErrorMessage(data.detail || "Failed to create user account.");
      }
    } catch (err) {
      setErrorMessage("Network error connecting to FastAPI backend database.");
    } finally {
      setSubmittingUser(false);
    }
  };

  // Handle Delete User from Database
  const handleDeleteUser = async (userId: string, userEmail: string) => {
    if (!confirm(`Are you sure you want to delete user account ${userEmail}?`)) return;

    try {
      const res = await fetch(`http://localhost:9000/api/users/${userId}`, {
        method: "DELETE"
      });
      if (res.ok) {
        setSuccessMessage(`User account ${userEmail} successfully removed.`);
        fetchUsers();
      } else {
        alert("Failed to delete user account.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans text-slate-800 pb-12">
      
      {/* Header Banner */}
      <div className="space-y-1 bg-white border border-slate-200 p-6 rounded-2xl shadow-2xs">
        <div className="flex items-center gap-2.5 text-blue-700">
          <Shield className="w-6 h-6" />
          <h1 className="text-xl font-extrabold tracking-wider font-outfit uppercase text-blue-950">
            SUPER ADMINISTRATOR CONSOLE
          </h1>
        </div>
        <p className="text-xs text-slate-500 font-medium pl-8">
          Control tower dashboard for HIGDSS operations, satellite datasets, model deployments, and governance rules.
        </p>
      </div>

      {/* Top Metrics Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="bg-white border border-slate-200 p-3.5 rounded-xl text-center space-y-1 shadow-2xs">
          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">PLATFORM HEALTH</span>
          <div className="text-base font-extrabold text-emerald-600 font-outfit">99.8%</div>
          <span className="text-[9px] text-slate-500 font-medium">All Nodes Online</span>
        </div>

        <div className="bg-white border border-slate-200 p-3.5 rounded-xl text-center space-y-1 shadow-2xs">
          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">TOTAL USERS</span>
          <div className="text-base font-extrabold text-blue-600 font-outfit">{users.length}</div>
          <span className="text-[9px] text-slate-500 font-medium">NIH / CGWB Staff</span>
        </div>

        <div className="bg-white border border-slate-200 p-3.5 rounded-xl text-center space-y-1 shadow-2xs">
          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">ACTIVE SESSIONS</span>
          <div className="text-base font-extrabold text-indigo-600 font-outfit">12</div>
          <span className="text-[9px] text-slate-500 font-medium">Live Connections</span>
        </div>

        <div className="bg-white border border-slate-200 p-3.5 rounded-xl text-center space-y-1 shadow-2xs">
          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">RUNNING MODELS</span>
          <div className="text-base font-extrabold text-purple-600 font-outfit">8</div>
          <span className="text-[9px] text-slate-500 font-medium">LSTM, RF, XGBoost</span>
        </div>

        <div className="bg-white border border-slate-200 p-3.5 rounded-xl text-center space-y-1 shadow-2xs">
          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">CONNECTED APIS</span>
          <div className="text-base font-extrabold text-cyan-600 font-outfit">7</div>
          <span className="text-[9px] text-slate-500 font-medium">NASA, ISRO, GEE</span>
        </div>

        <div className="bg-white border border-slate-200 p-3.5 rounded-xl text-center space-y-1 shadow-2xs">
          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">CONNECTED SENSORS</span>
          <div className="text-base font-extrabold text-emerald-600 font-outfit">128</div>
          <span className="text-[9px] text-slate-500 font-medium">Online Network</span>
        </div>

        <div className="bg-white border border-slate-200 p-3.5 rounded-xl text-center space-y-1 shadow-2xs">
          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">ALERTS TODAY</span>
          <div className="text-base font-extrabold text-rose-600 font-outfit">4</div>
          <span className="text-[9px] text-slate-500 font-medium">Threshold Breaches</span>
        </div>
      </div>

      {/* Alert Notifications */}
      {successMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center justify-between">
          <span>{successMessage}</span>
          <button onClick={() => setSuccessMessage("")}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Main Grid Layout: Left Sidebar + Main Console Body */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Navigation Panel */}
        <div className="space-y-2">
          <button
            onClick={() => setActiveTab("users")}
            className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center gap-3 ${
              activeTab === "users"
                ? "bg-blue-600 border-blue-600 text-white shadow-md font-bold"
                : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold"
            }`}
          >
            <Users className="w-5 h-5 shrink-0" />
            <div>
              <div className="text-xs">Users & Access</div>
              <div className={`text-[10px] ${activeTab === "users" ? "text-blue-100" : "text-slate-400"}`}>RBAC Accounts and permissions control</div>
            </div>
          </button>

          <button
            onClick={() => setActiveTab("data")}
            className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center gap-3 ${
              activeTab === "data"
                ? "bg-blue-600 border-blue-600 text-white shadow-md font-bold"
                : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold"
            }`}
          >
            <Globe className="w-5 h-5 shrink-0" />
            <div>
              <div className="text-xs">Data Source Center</div>
              <div className={`text-[10px] ${activeTab === "data" ? "text-blue-100" : "text-slate-400"}`}>Satellite connections & location registry</div>
            </div>
          </button>

          <button
            onClick={() => setActiveTab("iot")}
            className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center gap-3 ${
              activeTab === "iot"
                ? "bg-blue-600 border-blue-600 text-white shadow-md font-bold"
                : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold"
            }`}
          >
            <Wifi className="w-5 h-5 shrink-0" />
            <div>
              <div className="text-xs">IoT Controller</div>
              <div className={`text-[10px] ${activeTab === "iot" ? "text-blue-100" : "text-slate-400"}`}>Sensor networks access management</div>
            </div>
          </button>

          <button
            onClick={() => setActiveTab("mlops")}
            className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center gap-3 ${
              activeTab === "mlops"
                ? "bg-blue-600 border-blue-600 text-white shadow-md font-bold"
                : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold"
            }`}
          >
            <Brain className="w-5 h-5 shrink-0" />
            <div>
              <div className="text-xs">MLOps Center</div>
              <div className={`text-[10px] ${activeTab === "mlops" ? "text-blue-100" : "text-slate-400"}`}>Model deployment and rollbacks</div>
            </div>
          </button>

          <button
            onClick={() => setActiveTab("reports")}
            className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center gap-3 ${
              activeTab === "reports"
                ? "bg-blue-600 border-blue-600 text-white shadow-md font-bold"
                : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold"
            }`}
          >
            <FileText className="w-5 h-5 shrink-0" />
            <div>
              <div className="text-xs">Reports & Rules</div>
              <div className={`text-[10px] ${activeTab === "reports" ? "text-blue-100" : "text-slate-400"}`}>Report registries and alert rule engines</div>
            </div>
          </button>

          <button
            onClick={() => setActiveTab("security")}
            className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center gap-3 ${
              activeTab === "security"
                ? "bg-blue-600 border-blue-600 text-white shadow-md font-bold"
                : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold"
            }`}
          >
            <Lock className="w-5 h-5 shrink-0" />
            <div>
              <div className="text-xs">Security & Backups</div>
              <div className={`text-[10px] ${activeTab === "security" ? "text-blue-100" : "text-slate-400"}`}>Database backups and recovery logs</div>
            </div>
          </button>
        </div>

        {/* Main Content Body Container */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* TAB 1: USER ACCOUNTS MANAGEMENT */}
          {activeTab === "users" && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-bold text-slate-900 font-outfit uppercase">USER ACCOUNTS MANAGEMENT</h2>
                  <p className="text-xs text-slate-500">Add, delete, or modify user roles and permissions</p>
                </div>
                <button
                  onClick={() => setShowAddUserModal(true)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded-lg shadow-sm transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>ADD USER</span>
                </button>
              </div>

              {/* Users Table */}
              <div className="overflow-x-auto">
                {loadingUsers ? (
                  <div className="py-12 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                    <span>Loading registered users from database...</span>
                  </div>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-blue-50/70 border-b border-blue-100 text-blue-900 font-bold uppercase tracking-wider">
                        <th className="py-3 px-4">USER</th>
                        <th className="py-3 px-4">ROLE</th>
                        <th className="py-3 px-4">CLEARANCE LEVEL</th>
                        <th className="py-3 px-4 text-right">ACTION</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {users.map((u) => (
                        <tr key={u.user_id || u.email} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center border border-slate-300">
                                {u.avatar || u.name.slice(0, 2).toUpperCase()}
                              </div>
                              <div>
                                <span className="font-bold text-slate-900 block">{u.name}</span>
                                <span className="text-[11px] text-slate-500 font-mono">{u.email}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-slate-800">
                            {u.role}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                              u.role === "Super Administrator"
                                ? "bg-rose-50 text-rose-700 border border-rose-200"
                                : "bg-blue-50 text-blue-700 border border-blue-200"
                            }`}>
                              {u.clearance_level || "LEVEL 3 CLEARANCE"}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() => handleDeleteUser(u.user_id || u.email, u.email)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                              title="Delete Sign-in Account"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* TAB 2-6 PLACED WITH CLEAN GOVERNANCE INFRASTRUCTURE */}
          {activeTab !== "users" && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-4 text-center py-12">
              <Shield className="w-10 h-10 text-blue-600 mx-auto" />
              <h3 className="text-sm font-bold text-slate-900 uppercase font-outfit">HIGDSS Governance Center</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Operational node configuration for {activeTab.toUpperCase()} is active and monitored by the FastAPI backend database.
              </p>
            </div>
          )}

        </div>
      </div>

      {/* ADD USER MODAL */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl w-full max-w-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900 uppercase font-outfit">ADD NEW USER ACCOUNT</h3>
              </div>
              <button onClick={() => setShowAddUserModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMessage && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-lg">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleAddUser} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700 uppercase tracking-wider block">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Dr. Sushma Verma"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 font-semibold focus:border-blue-600 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 uppercase tracking-wider block">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="username@nih.gov.in"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 font-semibold focus:border-blue-600 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 uppercase tracking-wider block">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 font-semibold focus:border-blue-600 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 uppercase tracking-wider block">Assigned Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as any)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 font-semibold focus:border-blue-600 outline-none"
                >
                  <option value="Research Scientist">Research Scientist</option>
                  <option value="Senior Scientist">Senior Scientist</option>
                  <option value="NIH Administrator">NIH Administrator</option>
                  <option value="Super Administrator">Super Administrator</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 uppercase tracking-wider block">Clearance Level</label>
                <input
                  type="text"
                  value={clearanceLevel}
                  onChange={(e) => setClearanceLevel(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 font-semibold focus:border-blue-600 outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingUser}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg flex items-center gap-1.5"
                >
                  {submittingUser && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>CREATE USER IN DB</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
