import React, { useState } from "react";
import { FiShield, FiLock, FiUser, FiAlertTriangle } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter your Officer ID and security passcode.");
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.response?.data?.detail || "Authentication terminal handshake failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      {/* Autofill Webkit Overrides */}
      <style>{`
        input:-webkit-autofill,
        input:-webkit-autofill:hover, 
        input:-webkit-autofill:focus, 
        input:-webkit-autofill:active {
          -webkit-box-shadow: 0 0 0 30px #090d16 inset !important;
          -webkit-text-fill-color: #ffffff !important;
          transition: background-color 5000s ease-in-out 0s;
        }
      `}</style>

      {/* Brand header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center text-primary">
          <div className="h-16 w-16 bg-primary rounded-xl flex items-center justify-center text-white shadow-soft">
            <FiShield className="h-10 w-10" />
          </div>
        </div>
        
        <h2 className="mt-6 text-center text-2xl font-bold tracking-tight text-white uppercase">
          CRIMEPILOT AI
        </h2>
        <p className="mt-2 text-center text-xs text-slate-400 font-semibold tracking-wider uppercase">
          Karnataka Police Force Decision Support Console
        </p>
      </div>

      {/* Main card */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-905 bg-slate-900 border border-slate-800 py-8 px-4 shadow-soft sm:rounded-xl sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit} autoComplete="off">
            {error && (
              <div className="bg-red-950/50 border border-red-800 text-red-400 p-3 rounded-lg flex items-start gap-2 text-xs font-semibold">
                <FiAlertTriangle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Officer ID */}
            <div>
              <label htmlFor="officer-id" className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                Officer ID / Email
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <FiUser className="h-4 w-4" />
                </div>
                <input
                  id="officer-id"
                  name="email"
                  type="text"
                  required
                  autoComplete="off"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder=""
                  className="block w-full pl-10 pr-3 py-2 border border-slate-700 rounded-lg bg-slate-950 text-white text-xs placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                />
              </div>
            </div>

            {/* Credentials */}
            <div>
              <label htmlFor="passcode" className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                Passcode / Credentials
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <FiLock className="h-4 w-4" />
                </div>
                <input
                  id="passcode"
                  name="password"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-3 py-2 border border-slate-700 rounded-lg bg-slate-950 text-white text-xs placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                />
              </div>
            </div>

            {/* Workstation remember checkbox */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 text-primary focus:ring-primary border-slate-700 rounded bg-slate-950"
                />
                <label htmlFor="remember-me" className="ml-2 block text-xs text-slate-300 select-none">
                  Remember my workstation
                </label>
              </div>
              <div className="text-xs">
                <a href="#reset" className="font-semibold text-primary hover:text-accent">
                  Forgot Passcode?
                </a>
              </div>
            </div>

            {/* Submit */}
            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-xs font-bold text-white bg-primary hover:bg-primary-light focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:bg-slate-800 disabled:text-slate-500 transition-colors cursor-pointer"
              >
                {loading ? "Authenticating Token..." : "Sign In to Terminal"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Warnings disclaimer */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md text-center px-4">
        <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg max-w-sm mx-auto text-[10px] text-slate-500 leading-relaxed font-semibold">
          <span className="text-red-500 font-bold uppercase block mb-1">WARNING: Secure Access Only</span>
          This console contains confidential law enforcement records. Unauthorized access attempts, downloads, or network inspection are monitored and punishable under Indian IT Act 2000 Section 66.
        </div>
      </div>
    </div>
  );
}
