import React from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

export default function KPI_Card({
  label,
  value,
  icon: Icon,
  subtext,
  trend,
  trendDirection = "up", // "up" | "down" | "neutral"
  tone = "default",      // "default" | "success" | "warning" | "red" | "blue"
  loading = false,
}) {
  if (loading) {
    return (
      <div className="panel animate-pulse flex flex-col justify-between h-32">
        <div className="flex justify-between items-start">
          <div className="h-4 bg-slate-200 rounded w-24"></div>
          <div className="h-8 w-8 bg-slate-200 rounded-full"></div>
        </div>
        <div className="h-8 bg-slate-200 rounded w-16 my-2"></div>
        <div className="h-3 bg-slate-200 rounded w-32"></div>
      </div>
    );
  }

  // Define color mappings for tone
  const toneClasses = {
    default: "text-primary bg-primary/5 border-primary/10",
    success: "text-status-green bg-status-green/5 border-status-green/10",
    warning: "text-status-orange bg-status-orange/5 border-status-orange/10",
    red: "text-status-red bg-status-red/5 border-status-red/10",
    blue: "text-status-blue bg-status-blue/5 border-status-blue/10",
  };

  return (
    <div className="panel transition-all hover:shadow-soft flex flex-col justify-between h-32 hover:-translate-y-0.5 duration-200">
      <div className="flex justify-between items-start">
        <span className="text-xs font-semibold text-textgray tracking-wide uppercase">{label}</span>
        {Icon && (
          <div className={`p-1.5 rounded-lg border ${toneClasses[tone] || toneClasses.default}`}>
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
      
      <div className="mt-2">
        <div className="text-2xl font-bold text-slate-800 tracking-tight">{value}</div>
      </div>

      <div className="flex items-center gap-1.5 mt-2 text-xs">
        {trend && (
          <span
            className={`flex items-center gap-0.5 font-semibold px-1.5 py-0.5 rounded ${
              trendDirection === "up"
                ? tone === "red" ? "text-status-red bg-red-50" : "text-status-green bg-green-50"
                : trendDirection === "down"
                ? tone === "success" ? "text-status-red bg-red-50" : "text-status-green bg-green-50"
                : "text-slate-500 bg-slate-50"
            }`}
          >
            {trendDirection === "up" && <ArrowUpRight className="h-3.5 w-3.5" />}
            {trendDirection === "down" && <ArrowDownRight className="h-3.5 w-3.5" />}
            {trend}
          </span>
        )}
        <span className="text-textlight truncate">{subtext}</span>
      </div>
    </div>
  );
}
