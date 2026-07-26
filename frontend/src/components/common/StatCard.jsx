import React from "react";
import { FiTrendingUp, FiTrendingDown, FiActivity } from "react-icons/fi";

export default function StatCard({
  label,
  value,
  icon: Icon,
  subtext,
  trend,
  trendDirection = "up", // "up" | "down" | "neutral"
  tone = "default",      // "default" | "success" | "warning" | "danger" | "info"
  loading = false,
}) {
  if (loading) {
    return (
      <div className="bg-white border border-slate-200/80 shadow-card rounded-xl p-5 animate-pulse flex flex-col justify-between h-28">
        <div className="flex justify-between items-start">
          <div className="h-4 bg-slate-100 rounded w-24"></div>
          <div className="h-6 w-6 bg-slate-100 rounded-full"></div>
        </div>
        <div className="h-6 bg-slate-100 rounded w-16 my-2"></div>
        <div className="h-3 bg-slate-100 rounded w-32"></div>
      </div>
    );
  }

  const toneClasses = {
    default: "text-primary bg-primary/5 border-primary/10",
    success: "text-status-green bg-status-green/5 border-status-green/10",
    warning: "text-status-amber bg-status-amber/5 border-status-amber/10",
    danger: "text-status-red bg-status-red/5 border-status-red/10",
    info: "text-status-blue bg-status-blue/5 border-status-blue/10",
  };

  return (
    <div className="bg-white border border-slate-200/80 shadow-card rounded-xl p-5 transition-all hover:shadow-soft flex flex-col justify-between h-28 hover:-translate-y-0.5 duration-200">
      <div className="flex justify-between items-start">
        <span className="text-[10px] font-bold text-textgray tracking-wider uppercase">{label}</span>
        {Icon && (
          <div className={`p-1.5 rounded-lg border ${toneClasses[tone] || toneClasses.default}`}>
            <Icon className="h-4 w-4 shrink-0" />
          </div>
        )}
      </div>
      
      <div className="mt-1">
        <div className="text-xl font-bold text-slate-800 tracking-tight">{value}</div>
      </div>

      <div className="flex items-center gap-1.5 text-[10px]">
        {trend && (
          <span
            className={`flex items-center gap-0.5 font-bold px-1.5 py-0.5 rounded ${
              trendDirection === "up"
                ? tone === "danger" ? "text-status-red bg-red-50" : "text-status-green bg-emerald-50"
                : trendDirection === "down"
                ? tone === "success" ? "text-status-red bg-red-50" : "text-status-green bg-emerald-50"
                : "text-slate-500 bg-slate-50"
            }`}
          >
            {trendDirection === "up" && <FiTrendingUp className="h-3 w-3" />}
            {trendDirection === "down" && <FiTrendingDown className="h-3 w-3" />}
            {trendDirection === "neutral" && <FiActivity className="h-3 w-3" />}
            {trend}
          </span>
        )}
        <span className="text-textlight truncate">{subtext}</span>
      </div>
    </div>
  );
}
