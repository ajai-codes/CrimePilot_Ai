import React from "react";
import { Link } from "react-router-dom";
import { FiAlertOctagon, FiArrowLeft } from "react-icons/fi";

export default function Unauthorized() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 font-sans text-xs">
      <div className="max-w-md w-full text-center space-y-6 bg-slate-900 border border-slate-800 p-8 rounded-xl shadow-soft">
        <div className="flex justify-center text-status-red">
          <div className="h-16 w-16 bg-status-red/10 rounded-full flex items-center justify-center border border-status-red/20 animate-pulse">
            <FiAlertOctagon className="h-10 w-10 text-status-red" />
          </div>
        </div>
        
        <div className="space-y-2">
          <h2 className="text-xl font-bold tracking-tight text-white uppercase">
            Access Denied
          </h2>
          <p className="text-[10px] text-red-500 font-bold tracking-widest uppercase">
            Error Code: 403_SECURITY_CLEARANCE_FAILURE
          </p>
        </div>

        <p className="text-slate-400 leading-relaxed">
          Your current Officer ID profile does not possess the required security credentials to decrypt or access this dashboard partition.
        </p>

        <div className="pt-4 border-t border-slate-800 flex flex-col gap-3">
          <Link
            to="/"
            className="w-full flex justify-center items-center gap-1.5 py-2.5 px-4 bg-primary hover:bg-primary-light text-white font-bold rounded-lg transition-colors shadow-sm"
          >
            <FiArrowLeft className="h-4 w-4" />
            <span>Return to Secure Console</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
