import React from "react";
import { Link } from "react-router-dom";
import { FiChevronRight, FiHome } from "react-icons/fi";

export default function PageHeader({ title, subtitle, breadcrumbs = [] }) {
  return (
    <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div>
        {/* Title */}
        <h1 className="text-xl font-bold text-primary tracking-tight md:text-2xl">{title}</h1>
        {/* Subtitle */}
        {subtitle && <p className="text-xs text-textgray mt-1">{subtitle}</p>}
      </div>

      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-1.5 text-xs text-textlight" aria-label="Breadcrumb">
        <Link to="/" className="flex items-center gap-1 hover:text-secondary-light transition-colors">
          <FiHome className="h-3.5 w-3.5" />
          <span>Home</span>
        </Link>
        
        {breadcrumbs.map((bc, idx) => (
          <React.Fragment key={idx}>
            <FiChevronRight className="h-3 w-3 shrink-0 text-slate-300" />
            {bc.to ? (
              <Link to={bc.to} className="hover:text-secondary-light transition-colors">
                {bc.label}
              </Link>
            ) : (
              <span className="text-slate-800 font-semibold">{bc.label}</span>
            )}
          </React.Fragment>
        ))}
      </nav>
    </div>
  );
}
