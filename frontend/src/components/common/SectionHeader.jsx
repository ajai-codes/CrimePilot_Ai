import React from "react";

export default function SectionHeader({ title, description, actions }) {
  return (
    <div className="flex justify-between items-center pb-2 mb-4 border-b border-slate-100 mt-6 first:mt-0">
      <div>
        <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">{title}</h3>
        {description && <p className="text-[10px] text-textgray mt-0.5">{description}</p>}
      </div>
      {actions && <div className="shrink-0 flex items-center gap-1.5">{actions}</div>}
    </div>
  );
}
