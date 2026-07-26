import React from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

export default function Pagination({
  total = 0,
  limit = 20,
  offset = 0,
  onPageChange
}) {
  const currentPage = Math.floor(offset / limit) + 1;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  const handlePrev = () => {
    if (currentPage > 1) {
      onPageChange(offset - limit);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      onPageChange(offset + limit);
    }
  };

  const startIdx = total === 0 ? 0 : offset + 1;
  const endIdx = Math.min(total, offset + limit);

  return (
    <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 bg-white text-xs select-none mt-4 rounded-b-xl shadow-card">
      <div className="text-textgray">
        Showing <strong className="text-slate-800">{startIdx}</strong> to{" "}
        <strong className="text-slate-800">{endIdx}</strong> of{" "}
        <strong className="text-slate-800">{total}</strong> records
      </div>

      <div className="flex items-center gap-1.5">
        <button
          onClick={handlePrev}
          disabled={currentPage === 1}
          className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:hover:bg-white text-slate-600"
          title="Previous Page"
        >
          <FiChevronLeft className="h-4 w-4" />
        </button>
        
        <span className="text-slate-800 font-semibold px-2">
          Page {currentPage} of {totalPages}
        </span>

        <button
          onClick={handleNext}
          disabled={currentPage === totalPages}
          className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:hover:bg-white text-slate-600"
          title="Next Page"
        >
          <FiChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
