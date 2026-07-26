import React from "react";

export default function Badge({
  children,
  variant = "info", // "info" | "success" | "warning" | "danger" | "neutral"
  className = ""
}) {
  const styles = {
    info: "bg-blue-50 text-status-blue border-blue-200/50",
    success: "bg-emerald-50 text-status-green border-emerald-200/50",
    warning: "bg-amber-50 text-status-amber border-amber-200/50",
    danger: "bg-red-50 text-status-red border-red-200/50",
    neutral: "bg-slate-50 text-slate-600 border-slate-200",
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border leading-none tracking-wide ${styles[variant]} ${className}`}>
      {children}
    </span>
  );
}
