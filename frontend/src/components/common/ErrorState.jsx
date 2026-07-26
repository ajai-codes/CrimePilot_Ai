import React from "react";
import { FiAlertOctagon } from "react-icons/fi";

export default function ErrorState({ 
  title = "Database Sync Error", 
  message = "Failed to synchronize operational logs from security server network. Please try again later.",
  onRetry 
}) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center max-w-sm mx-auto my-6 space-y-4">
      <div className="h-12 w-12 rounded-full bg-red-50 text-status-red flex items-center justify-center border border-red-100">
        <FiAlertOctagon className="h-6 w-6" />
      </div>
      <div>
        <h4 className="font-bold text-slate-800 text-sm">{title}</h4>
        <p className="text-xs text-textgray mt-1 leading-normal">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="text-xs font-semibold text-primary hover:text-primary-dark underline focus:outline-none"
        >
          Re-establish Connection
        </button>
      )}
    </div>
  );
}
