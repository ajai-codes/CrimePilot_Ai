import React from "react";
import { Shield } from "lucide-react";

export default function Loader({ 
  text = "Loading systems intelligence...", 
  fullPage = false 
}) {
  const content = (
    <div className="flex flex-col items-center justify-center p-8 text-center space-y-4">
      <div className="relative flex items-center justify-center">
        {/* Ring */}
        <div className="h-12 w-12 rounded-full border-4 border-slate-100 border-t-primary animate-spin"></div>
        {/* Inner Shield */}
        <Shield className="h-5 w-5 text-primary absolute" />
      </div>
      <div>
        <p className="text-sm font-semibold text-slate-700 animate-pulse">{text}</p>
        <p className="text-[10px] text-textgray mt-1">Connecting to state intelligence database...</p>
      </div>
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 bg-slate-50/80 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-soft max-w-xs w-full">
          {content}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[250px] flex items-center justify-center">
      {content}
    </div>
  );
}
