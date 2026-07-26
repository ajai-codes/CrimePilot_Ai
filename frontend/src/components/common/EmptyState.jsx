import React from "react";
import { FiInbox } from "react-icons/fi";

export default function EmptyState({ 
  title = "No Records Found", 
  description = "No matching items were identified inside the database ledger for these criteria.", 
  action 
}) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center max-w-sm mx-auto my-6 space-y-4">
      <div className="h-12 w-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center border border-slate-200">
        <FiInbox className="h-6 w-6" />
      </div>
      <div>
        <h4 className="font-bold text-slate-800 text-sm">{title}</h4>
        <p className="text-xs text-textgray mt-1 leading-normal">{description}</p>
      </div>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
