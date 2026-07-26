import React from "react";
import { Shield, Bell, Search, User, LogOut, Clock } from "lucide-react";

export default function Navbar({ officerName = "Inspector K. Patil", onLogout }) {
  const today = new Date();
  const formattedDate = today.toLocaleDateString("en-IN", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <header className="h-16 border-b border-slate-200 bg-white px-6 flex items-center justify-between sticky top-0 z-30 shadow-sm">
      {/* Title / Status */}
      <div className="flex items-center gap-3">
        <Shield className="h-6 w-6 text-primary" />
        <div>
          <h2 className="font-semibold text-slate-800 leading-tight">CrimePilot AI Console</h2>
          <div className="flex items-center gap-1.5 text-xs text-status-blue font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-status-blue animate-pulse"></span>
            Karnataka State Intelligence Network
          </div>
        </div>
      </div>

      {/* Center - Search & Quick Stats */}
      <div className="hidden md:flex items-center gap-4 text-xs text-textgray">
        <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 rounded-md">
          <Clock className="h-3.5 w-3.5 text-slate-400" />
          <span>System Time: <strong>{formattedDate} 19:45</strong></span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 rounded-md">
          <span className="h-1.5 w-1.5 rounded-full bg-status-green"></span>
          <span>Database Scale: <strong>1000 FIRs (Live)</strong></span>
        </div>
      </div>

      {/* Right - Notifications & User Info */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <button className="relative p-1.5 text-textgray hover:text-primary hover:bg-slate-50 rounded-lg transition-colors border border-slate-200">
          <Bell className="h-4.5 w-4.5" />
          <span className="absolute top-1 right-1 h-2 w-2 bg-status-red rounded-full"></span>
        </button>

        {/* Vertical divider */}
        <div className="h-6 w-px bg-slate-200"></div>

        {/* User Card */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <div className="text-xs font-semibold text-slate-800">{officerName}</div>
            <div className="text-[10px] text-textgray">Station Commander (CID)</div>
          </div>
          <div className="h-8 w-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-sm">
            KP
          </div>
          <button 
            onClick={onLogout}
            title="Log Out"
            className="p-1.5 text-textgray hover:text-status-red hover:bg-red-50 rounded-lg transition-colors border border-slate-200"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
