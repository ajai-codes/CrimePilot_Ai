import React from "react";

export default function Button({
  children,
  type = "button",
  variant = "primary", // "primary" | "secondary" | "accent" | "outline" | "danger" | "success" | "warning"
  size = "md", // "sm" | "md" | "lg"
  disabled = false,
  onClick,
  className = "",
  icon: Icon
}) {
  const baseStyle = "inline-flex items-center justify-center gap-1.5 font-semibold transition-all rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2";
  
  const variants = {
    primary: "bg-primary text-white hover:bg-primary-dark focus:ring-primary border border-transparent",
    secondary: "bg-secondary text-white hover:bg-secondary-dark focus:ring-secondary border border-transparent",
    accent: "bg-accent text-white hover:bg-accent-hover focus:ring-accent border border-transparent",
    outline: "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 focus:ring-slate-400",
    danger: "bg-status-red text-white hover:bg-red-700 focus:ring-status-red border border-transparent",
    success: "bg-status-green text-white hover:bg-emerald-600 focus:ring-status-green border border-transparent",
    warning: "bg-status-amber text-slate-900 hover:bg-amber-500 focus:ring-status-amber border border-transparent",
  };

  const sizes = {
    sm: "px-2.5 py-1.5 text-[10px]",
    md: "px-4 py-2 text-xs",
    lg: "px-5 py-2.5 text-sm",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${disabled ? "opacity-50 cursor-not-allowed bg-slate-200 text-slate-400 border-slate-200" : ""} ${className}`}
    >
      {Icon && <Icon className="h-4 w-4 shrink-0" />}
      <span>{children}</span>
    </button>
  );
}
