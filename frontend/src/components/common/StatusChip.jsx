import React from "react";

export default function StatusChip({ status }) {
  const styles = {
    "Open": "bg-red-50 text-status-red border-red-200",
    "Under Investigation": "bg-amber-50 text-status-amber border-amber-200",
    "Chargesheet Filed": "bg-blue-50 text-status-blue border-blue-200",
    "Closed": "bg-emerald-50 text-status-green border-emerald-200",
    "Pending Trial": "bg-purple-50 text-purple-700 border-purple-200",
  };

  const dots = {
    "Open": "bg-status-red",
    "Under Investigation": "bg-status-amber",
    "Chargesheet Filed": "bg-status-blue",
    "Closed": "bg-status-green",
    "Pending Trial": "bg-purple-500",
  };

  const currentStyle = styles[status] || "bg-slate-50 text-slate-700 border-slate-200";
  const currentDot = dots[status] || "bg-slate-400";

  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium border ${currentStyle}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${currentDot}`} />
      <span>{status}</span>
    </span>
  );
}
