import React, { useEffect } from "react";
import { FiCheckCircle, FiAlertTriangle, FiInfo, FiX } from "react-icons/fi";

export default function Toast({
  message,
  type = "info", // "success" | "warning" | "danger" | "info"
  onClose,
  duration = 4000
}) {
  useEffect(() => {
    const timer = setTimeout(() => {
      if (onClose) onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const styles = {
    success: "bg-emerald-50 text-status-green border-emerald-200",
    warning: "bg-amber-50 text-status-amber border-amber-200",
    danger: "bg-red-50 text-status-red border-red-200",
    info: "bg-blue-50 text-status-blue border-blue-200",
  };

  const icons = {
    success: FiCheckCircle,
    warning: FiAlertTriangle,
    danger: FiAlertTriangle,
    info: FiInfo,
  };

  const Icon = icons[type] || FiInfo;

  return (
    <div className={`fixed bottom-4 right-4 z-50 flex items-center gap-2 px-3 py-2 rounded-lg border shadow-soft text-xs font-semibold ${styles[type]} animate-fadeIn`}>
      <Icon className="h-4.5 w-4.5 shrink-0" />
      <span>{message}</span>
      {onClose && (
        <button 
          onClick={onClose}
          className="ml-2 hover:opacity-75 focus:outline-none shrink-0"
        >
          <FiX className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
