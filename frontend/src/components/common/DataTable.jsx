import React from "react";

export default function DataTable({ 
  columns = [], 
  data = [], 
  loading = false,
  emptyMessage = "No records matched your search query." 
}) {
  return (
    <div className="w-full overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-100 text-xs text-left">
        <thead>
          <tr className="text-slate-500 font-bold bg-slate-50 border-b border-slate-200">
            {columns.map((col, idx) => (
              <th 
                key={idx} 
                className={`px-4 py-3 ${col.className || ""}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {loading ? (
            <tr>
              <td colSpan={columns.length} className="text-center py-10">
                <div className="inline-flex items-center gap-2">
                  <div className="h-4 w-4 rounded-full border-2 border-slate-200 border-t-primary animate-spin"></div>
                  <span className="text-slate-400 font-medium">Querying database...</span>
                </div>
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="text-center py-10 text-textlight font-medium">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, rowIdx) => (
              <tr key={rowIdx} className="hover:bg-slate-50/80 transition-colors">
                {columns.map((col, colIdx) => (
                  <td 
                    key={colIdx} 
                    className={`px-4 py-3 text-textgray ${col.className || ""}`}
                  >
                    {col.render ? col.render(row, rowIdx) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
