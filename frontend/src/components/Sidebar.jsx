import React from "react";
import { NavLink } from "react-router-dom";
import { 
  LayoutDashboard, 
  BarChart3, 
  Map, 
  MessageSquare, 
  Brain, 
  ShieldAlert, 
  FileText, 
  UserCheck
} from "lucide-react";

const navLinks = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },

  { to: "/heatmap", label: "Heatmap Workspace", icon: Map },
  { to: "/prediction", label: "AI Prediction", icon: Brain },
  { to: "/patrol", label: "Patrol Recommendations", icon: ShieldAlert },
  { to: "/chat", label: "AI Copilot Chat", icon: MessageSquare },
  { to: "/reports", label: "Intelligence Reports", icon: FileText }
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-slate-900 text-white shrink-0 h-screen sticky top-0 flex flex-col justify-between border-r border-slate-800">
      {/* Brand Header */}
      <div>
        <div className="bg-primary px-6 py-5 flex items-center gap-3">
          <div className="h-8 w-8 rounded bg-white flex items-center justify-center text-primary font-bold shadow-sm">
            CP
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-wider leading-none">CRIMEPILOT AI</h1>
            <span className="text-[10px] text-slate-300 font-semibold uppercase tracking-widest">Decision Support</span>
          </div>
        </div>

        {/* System Badge */}
        <div className="px-6 py-3 bg-slate-950 text-slate-400 text-[10px] font-semibold border-b border-slate-800 flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-status-green animate-ping"></span>
          SECURE SECTOR MODULE ACTIVE
        </div>

        {/* Navigation Items */}
        <nav className="p-4 space-y-1.5">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? "bg-primary text-white shadow-soft"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-800 bg-slate-950 text-slate-500 text-[11px]">
        <div className="flex items-center gap-1.5 text-slate-400 font-semibold mb-1">
          <UserCheck className="h-3.5 w-3.5 text-status-green" />
          <span>Officer Authenticated</span>
        </div>
        <div>Vite v1.0.4 • CID Core</div>
        <div>Admin: KSP-INTEL-PROD</div>
      </div>
    </aside>
  );
}
