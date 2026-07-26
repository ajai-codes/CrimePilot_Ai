import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";

// Pages
import Dashboard from "../pages/Dashboard";

import Heatmap from "../pages/Heatmap";
import Prediction from "../pages/Prediction";
import PatrolRecommendation from "../pages/PatrolRecommendation";
import Chat from "../pages/Chat";
import Reports from "../pages/Reports";
import FIRSearch from "../pages/FIRSearch";
import FIRDetails from "../pages/FIRDetails";
import Settings from "../pages/Settings";
import Patterns from "../pages/patterns";
import Unauthorized from "../pages/Unauthorized";
import NetworkAnalysis from "../pages/NetworkAnalysis";

// Guards
import RoleGuard from "../components/common/RoleGuard";

export default function AppRoutes({ user, onLogout }) {
  return (
    <Routes>
      {/* Gated Application Nested Routes */}
      <Route element={<DashboardLayout user={user} onLogout={onLogout} />}>
        <Route path="/" element={<Chat />} />
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/heatmap" element={<Heatmap />} />
        
        {/* Role-Protected Routes */}
        <Route 
          path="/prediction" 
          element={
            <RoleGuard allowedRoles={["Administrator", "Senior Officer"]}>
              <Prediction />
            </RoleGuard>
          } 
        />
        
        <Route path="/patrol" element={<PatrolRecommendation />} />
        <Route path="/network" element={<NetworkAnalysis />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/fir-search" element={<FIRSearch />} />
        <Route path="/fir-details/:id" element={<FIRDetails />} />
        
        <Route 
          path="/settings" 
          element={
            <RoleGuard allowedRoles={["Administrator"]}>
              <Settings />
            </RoleGuard>
          } 
        />
        
        <Route path="/patterns" element={<Patterns />} />
      </Route>

      {/* Unauthorized access page */}
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
