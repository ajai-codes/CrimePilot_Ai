import React from "react";
import AppRoutes from "./routes/routes";
import Login from "./pages/Login";
import Loader from "./components/common/Loader";
import { AuthProvider, useAuth } from "./context/AuthContext";

function MainAppContent() {
  const { user, loading, logout, isAuthenticated } = useAuth();

  if (loading) {
    return <Loader text="Configuring terminal session credentials..." />;
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <AppRoutes 
      user={user} 
      onLogout={logout} 
    />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}
