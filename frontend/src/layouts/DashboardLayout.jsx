import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import { FiMenu } from "react-icons/fi";

export default function DashboardLayout({ user, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-bgmain font-sans">
      {/* Collapsible Left Sidebar */}
      <Sidebar isOpen={sidebarOpen} onToggle={toggleSidebar} />

      {/* Main Container Frame */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        
        {/* Floating Mobile Toggle Button (Only visible on small screens when sidebar is collapsed) */}
        {!sidebarOpen && (
          <button
            onClick={toggleSidebar}
            className="fixed bottom-4 left-4 z-40 bg-slate-900 text-white p-3 rounded-full shadow-lg lg:hidden hover:bg-slate-800 transition-colors"
            title="Expand Menu"
          >
            <FiMenu className="h-5 w-5" />
          </button>
        )}

        {/* Top Navbar */}
        <Navbar 
          officerName={user?.name || "Inspector K. Patil"} 
          onLogout={onLogout} 
        />

        {/* Workspace Canvas Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-12">
          {/* Outlet Renders Nested Page Routes */}
          <Outlet />
        </main>

        {/* Console Footer */}
        <footer className="h-8 border-t border-slate-200 bg-white px-6 flex items-center justify-between text-[10px] text-textlight shrink-0 font-medium z-10">
          <div>
            &copy; 2026 Karnataka CID Intelligence Hub. All rights reserved.
          </div>
          <div>
            SECURITY CLASSIFICATION: C-3 SECURE
          </div>
        </footer>
      </div>
    </div>
  );
}
