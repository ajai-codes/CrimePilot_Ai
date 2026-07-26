import React from "react";

export default function Card({ 
  children, 
  className = "", 
  title, 
  subtitle,
  actions 
}) {
  return (
    <div className={`bg-white border border-slate-200/80 shadow-card rounded-xl p-5 ${className}`}>
      {/* Card Header (Optional) */}
      {(title || subtitle || actions) && (
        <div className="flex justify-between items-start border-b border-slate-100 pb-3 mb-4 gap-4">
          <div>
            {title && <h3 className="font-bold text-primary text-sm tracking-tight">{title}</h3>}
            {subtitle && <p className="text-[10px] text-textgray mt-0.5">{subtitle}</p>}
          </div>
          {actions && <div className="shrink-0 flex items-center gap-1.5">{actions}</div>}
        </div>
      )}

      {/* Card Body */}
      <div>{children}</div>
    </div>
  );
}
