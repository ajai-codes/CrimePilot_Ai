import React from "react";
import { NavLink } from "react-router-dom";
import { 
  FiLayers, 
  FiBarChart2, 
  FiMap, 
  FiMessageSquare, 
  FiCpu, 
  FiShield, 
  FiFileText, 
  FiSearch, 
  FiSettings,
  FiChevronLeft,
  FiMenu,
  FiActivity,
  FiUsers
} from "react-icons/fi";

const navLinks = [
  { to: "/", label: "AI Crime Assistant", icon: FiMessageSquare, end: true },
  { to: "/dashboard", label: "Dashboard", icon: FiLayers },

  { to: "/heatmap", label: "Crime Heatmap", icon: FiMap },
  { to: "/prediction", label: "Crime Prediction", icon: FiCpu },
  { to: "/patrol", label: "Patrol Dispatch", icon: FiShield },
  { to: "/patterns", label: "AI Pattern Discovery", icon: FiActivity },
  { to: "/reports", label: "Reports Workspace", icon: FiFileText },
  { to: "/network", label: "Network Analysis", icon: FiUsers },
  { to: "/fir-search", label: "FIR Database Search", icon: FiSearch },
  { to: "/settings", label: "System Settings", icon: FiSettings }
];

export default function Sidebar({ isOpen, onToggle }) {
  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 z-30 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar Frame */}
      <aside 
        className={`bg-slate-900 text-white shrink-0 h-screen sticky top-0 flex flex-col justify-between border-r border-slate-800 transition-all duration-300 z-40 ${
          isOpen ? "w-64 translate-x-0" : "w-0 -translate-x-full lg:w-16 lg:translate-x-0 overflow-hidden"
        } fixed lg:static`}
      >
        <div>
          {/* Header Panel */}
          <div className="bg-primary px-4 py-4 flex items-center justify-between shadow-md">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="h-8 w-8 rounded bg-white flex items-center justify-center text-primary font-bold shadow-sm shrink-0">
                CP
              </div>
              {isOpen && (
                <div className="animate-fadeIn">
                  <h1 className="font-bold text-xs tracking-wider leading-none">CRIMEPILOT AI</h1>
                  <span className="text-[9px] text-slate-300 font-semibold uppercase tracking-widest block mt-0.5">Control Grid</span>
                </div>
              )}
            </div>

            {/* Collapse toggle */}
            <button 
              onClick={onToggle}
              className="p-1 hover:bg-slate-800 rounded transition-colors text-slate-400 hover:text-white"
              title={isOpen ? "Collapse Menu" : "Expand Menu"}
            >
              {isOpen ? <FiChevronLeft className="h-4 w-4" /> : <FiMenu className="h-4 w-4" />}
            </button>
          </div>

          {/* System Badge */}
          {isOpen && (
            <div className="px-5 py-2.5 bg-slate-950 text-slate-400 text-[9px] font-semibold border-b border-slate-800 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-status-green animate-ping"></span>
              SECURE OPERATIONAL HUB ACTIVE
            </div>
          )}

          {/* Navigation items list */}
          <nav className="p-3 space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  onClick={() => {
                    // Close sidebar automatically on mobile click
                    if (window.innerWidth < 1024) onToggle();
                  }}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                      isActive
                        ? "bg-secondary text-white shadow-soft"
                        : "text-slate-400 hover:text-white hover:bg-slate-800"
                    }`
                  }
                  title={link.label}
                >
                  <Icon className="h-4.5 w-4.5 shrink-0" />
                  {isOpen && <span className="truncate">{link.label}</span>}
                </NavLink>
              );
            })}
          </nav>
        </div>


      </aside>
    </>
  );
}
