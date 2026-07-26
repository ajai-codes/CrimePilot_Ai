import React, { useEffect } from "react";
import { FiX } from "react-icons/fi";

export default function Modal({
  isOpen = false,
  onClose,
  title,
  children,
  footer,
  maxWidth = "max-w-2xl" // "max-w-md" | "max-w-lg" | "max-w-2xl" | "max-w-3xl"
}) {
  
  // Close on Escape key press
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Viewport Frame */}
      <div className={`bg-white rounded-xl shadow-soft border border-slate-200/80 w-full ${maxWidth} max-h-[90vh] overflow-y-auto z-10 flex flex-col justify-between animate-fadeIn`}>
        {/* Header */}
        <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between sticky top-0 z-10">
          <h3 className="font-bold text-sm tracking-tight">{title}</h3>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <FiX className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 flex-1">{children}</div>

        {/* Footer */}
        {footer && (
          <div className="bg-slate-50 px-5 py-3.5 border-t border-slate-200 flex justify-end gap-2 sticky bottom-0 rounded-b-xl">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
