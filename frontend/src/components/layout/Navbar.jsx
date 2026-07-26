import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  FiShield, 
  FiBell, 
  FiSearch, 
  FiSun, 
  FiMoon, 
  FiLogOut, 
  FiX, 
  FiCheck, 
  FiAlertCircle, 
  FiInfo, 
  FiCheckCircle 
} from "react-icons/fi";
import { 
  getNotifications, 
  markAsRead, 
  markAllAsRead, 
  getUnreadCount 
} from "../../services/notificationService";
import { useAuth } from "../../context/AuthContext";

export default function Navbar({ officerName = "Inspector K. Patil", onLogout }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/fir-search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery("");
    }
  };

  const today = new Date();
  const formattedDate = today.toLocaleDateString("en-IN", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const loadNotifications = async () => {
    try {
      const list = await getNotifications();
      const count = await getUnreadCount();
      setNotifications(list);
      setUnreadCount(count);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadNotifications();
    // Auto-refresh notifications every 30 seconds for live control room feel
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkRead = async (id) => {
    try {
      const updated = await markAsRead(id);
      const count = await getUnreadCount();
      setNotifications(updated);
      setUnreadCount(count);
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const updated = await markAllAsRead();
      const count = await getUnreadCount();
      setNotifications(updated);
      setUnreadCount(count);
    } catch (e) {
      console.error(e);
    }
  };

  const handleAlertAction = (path, id) => {
    handleMarkRead(id);
    setDrawerOpen(false);
    navigate(path);
  };

  return (
    <>
      <header className="h-16 border-b border-slate-200 bg-white px-6 flex items-center justify-between sticky top-0 z-30 shadow-sm font-sans">
        {/* Left - Brand */}
        <div className="flex items-center gap-3">
          <FiShield className="h-6 w-6 text-primary" />
          <div>
            <h2 className="font-bold text-slate-800 text-sm leading-tight">CrimePilot AI Console</h2>
            <div className="flex items-center gap-1.5 text-[10px] text-accent font-semibold tracking-wide uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse"></span>
              Karnataka Control Network
            </div>
          </div>
        </div>

        {/* Center - Search */}
        <form onSubmit={handleSearchSubmit} className="hidden md:block w-full max-w-xs lg:max-w-md mx-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <FiSearch className="h-4 w-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search FIR ledger, stations, or coordinates..."
              className="block w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-primary transition-all"
            />
          </div>
        </form>

        {/* Right - Actions */}
        <div className="flex items-center gap-4">
          <span className="hidden lg:inline text-xs text-textgray font-medium bg-slate-100 px-2.5 py-1 rounded-md">
            {formattedDate}
          </span>

          <button 
            onClick={() => setDarkMode(!darkMode)}
            className="p-1.5 text-textgray hover:text-primary hover:bg-slate-50 rounded-lg transition-colors border border-slate-200"
            title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {darkMode ? <FiSun className="h-4 w-4" /> : <FiMoon className="h-4 w-4" />}
          </button>

          {/* Dynamic Notification Bell */}
          <button 
            onClick={() => setDrawerOpen(true)}
            className="relative p-1.5 text-textgray hover:text-primary hover:bg-slate-50 rounded-lg transition-colors border border-slate-200"
            title="Notification Center"
          >
            <FiBell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 h-5 w-5 bg-status-red text-white text-[9px] font-bold rounded-full flex items-center justify-center border border-white">
                {unreadCount}
              </span>
            )}
          </button>

          <div className="h-6 w-px bg-slate-200"></div>

          {/* Profile */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-bold text-slate-800">{user?.name || officerName}</div>
              <div className="text-[9px] text-textgray font-semibold uppercase tracking-wider">{user?.role || "CID Station Captain"}</div>
            </div>
            <div className="h-8 w-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-xs uppercase">
              {(user?.name || officerName).split(" ").filter(Boolean).map(n => n[0]).join("").substring(0, 2)}
            </div>
            <button 
              onClick={onLogout}
              title="Disconnect Terminal"
              className="p-1.5 text-textgray hover:text-status-red hover:bg-red-50 rounded-lg transition-colors border border-slate-200"
            >
              <FiLogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Slide Drawer Notification Center */}
      {drawerOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 transition-opacity"
            onClick={() => setDrawerOpen(false)}
          />

          {/* Drawer container */}
          <div className="fixed right-0 top-0 h-full w-80 md:w-96 bg-white shadow-soft z-50 border-l border-slate-200 flex flex-col justify-between font-sans text-xs">
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
              <div className="flex items-center gap-2">
                <FiBell className="h-5 w-5 text-status-amber" />
                <div>
                  <h3 className="font-bold text-sm">Notification Alert Center</h3>
                  <span className="text-[9px] text-slate-400 font-semibold">{unreadCount} pending issues</span>
                </div>
              </div>
              
              <div className="flex items-center gap-1.5">
                {unreadCount > 0 && (
                  <button 
                    onClick={handleMarkAllRead}
                    className="p-1.5 hover:bg-slate-800 rounded text-slate-300 hover:text-white transition-colors"
                    title="Mark all as read"
                  >
                    <FiCheck className="h-4.5 w-4.5" />
                  </button>
                )}
                <button 
                  onClick={() => setDrawerOpen(false)}
                  className="p-1.5 hover:bg-slate-800 rounded text-slate-300 hover:text-white transition-colors"
                >
                  <FiX className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
              {notifications.length === 0 ? (
                <div className="text-center py-12 text-slate-400 font-semibold space-y-2">
                  <FiCheckCircle className="h-10 w-10 mx-auto text-slate-300 animate-pulse" />
                  <p>All operational streams synchronized.</p>
                </div>
              ) : (
                notifications.map((n) => {
                  const severityIcons = {
                    danger: <FiAlertCircle className="h-5 w-5 text-status-red shrink-0" />,
                    warning: <FiAlertCircle className="h-5 w-5 text-status-amber shrink-0" />,
                    success: <FiCheckCircle className="h-5 w-5 text-status-green shrink-0" />,
                    info: <FiInfo className="h-5 w-5 text-status-blue shrink-0" />
                  };

                  const borderClasses = {
                    danger: "border-l-status-red bg-red-50/20",
                    warning: "border-l-status-amber bg-amber-50/20",
                    success: "border-l-status-green bg-emerald-50/20",
                    info: "border-l-status-blue bg-blue-50/20"
                  };

                  return (
                    <div 
                      key={n.id}
                      className={`border border-slate-200/80 p-3.5 rounded-xl shadow-card flex gap-3 transition-all border-l-4 ${
                        borderClasses[n.severity] || "border-l-slate-300 bg-white"
                      } ${!n.read ? "bg-white border-slate-300" : "opacity-75 bg-white"}`}
                    >
                      {severityIcons[n.severity]}
                      <div className="space-y-1.5 flex-1">
                        <div className="flex justify-between items-start gap-2">
                          <strong className={`font-bold ${!n.read ? "text-slate-800" : "text-slate-600"}`}>
                            {n.title}
                          </strong>
                          <span className="text-[9px] text-textlight font-mono shrink-0">{n.time}</span>
                        </div>
                        <p className="text-textgray text-[11px] leading-relaxed">
                          {n.description}
                        </p>
                        
                        <div className="flex justify-end gap-1.5 pt-1">
                          {!n.read && (
                            <button
                              onClick={() => handleMarkRead(n.id)}
                              className="px-2 py-0.5 border border-slate-200 rounded hover:border-slate-400 text-slate-500 hover:text-slate-700 bg-white text-[10px]"
                            >
                              Dismiss
                            </button>
                          )}
                          {n.actionPath && (
                            <button
                              onClick={() => handleAlertAction(n.actionPath, n.id)}
                              className="px-2 py-0.5 bg-primary text-white rounded hover:bg-primary-dark text-[10px] font-bold"
                            >
                              Dispatch View
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 text-[9px] text-slate-400 font-semibold tracking-wider text-center uppercase">
              SECURITY SECURE PORTAL ACTIVE
            </div>
          </div>
        </>
      )}
    </>
  );
}
