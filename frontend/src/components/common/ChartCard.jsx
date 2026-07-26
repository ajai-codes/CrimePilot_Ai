import React from "react";

export default function ChartCard({
  title,
  subtitle,
  children,
  actions
}) {
  return (
    <div className="bg-white border border-slate-200/80 shadow-card rounded-xl p-5 flex flex-col justify-between h-[340px]">
      {/* Header */}
      <div className="flex justify-between items-start border-b border-slate-100 pb-3 mb-4 gap-4">
        <div>
          {title && <h3 className="font-bold text-primary text-sm tracking-tight">{title}</h3>}
          {subtitle && <p className="text-[10px] text-textgray mt-0.5">{subtitle}</p>}
        </div>
        {actions && <div className="shrink-0 flex items-center gap-1.5">{actions}</div>}
      </div>

      {/* Chart Canvas Area */}
      <div className="flex-1 w-full relative min-h-0">
        {children}
      </div>
    </div>
  );
}
