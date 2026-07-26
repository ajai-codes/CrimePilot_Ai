import React from "react";
import { FiFilter, FiRefreshCw } from "react-icons/fi";

const KARNATAKA_DISTRICTS = [
  "Bengaluru Urban", "Mysuru", "Dakshina Kannada", "Dharwad", "Belagavi", 
  "Kalaburagi", "Shivamogga", "Tumakuru", "Udupi", "Mandya", 
  "Hassan", "Chikkamagaluru", "Kodagu", "Ballari", "Bidar", 
  "Vijayapura", "Chitradurga", "Davanagere", "Gadag", "Haveri", 
  "Kolar", "Koppal", "Raichur", "Ramanagara", "Bagalkote", 
  "Chamarajanagara", "Chikkaballapura", "Yadgir", "Uttara Kannada", 
  "Koppal", "Bangalore Rural"
];

const CRIME_CATEGORIES = [
  "Theft", "Vehicle Theft", "Robbery", "Burglary", "Cyber Crime", 
  "Fraud", "Murder", "Attempt to Murder", "Kidnapping", "Assault", 
  "Drug Offence", "Missing Person", "Domestic Violence"
];

const CASE_STATUSES = [
  "Open", "Under Investigation", "Chargesheet Filed", "Closed", "Pending Trial"
];

export default function FilterPanel({ filters, onFilterChange }) {
  
  const handleChange = (field, value) => {
    onFilterChange({
      ...filters,
      [field]: value
    });
  };

  const handleReset = () => {
    onFilterChange({
      district: "All",
      category: "All",
      gravity: "All",
      status: "All",
      startDate: "",
      endDate: "",
    });
  };

  return (
    <div className="bg-white border border-slate-200 shadow-card rounded-xl p-4 mb-6">
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-100 text-primary font-bold text-xs uppercase tracking-wider">
        <FiFilter className="h-4 w-4" />
        <span>Operational System Filters</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* District */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-textgray uppercase">District</label>
          <select
            value={filters.district || "All"}
            onChange={(e) => handleChange("district", e.target.value)}
            className="border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-primary bg-white text-slate-700"
          >
            <option value="All">All Districts</option>
            {KARNATAKA_DISTRICTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        {/* Category */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-textgray uppercase">Crime Category</label>
          <select
            value={filters.category || "All"}
            onChange={(e) => handleChange("category", e.target.value)}
            className="border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-primary bg-white text-slate-700"
          >
            <option value="All">All Categories</option>
            {CRIME_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Gravity */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-textgray uppercase">Gravity</label>
          <select
            value={filters.gravity || "All"}
            onChange={(e) => handleChange("gravity", e.target.value)}
            className="border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-primary bg-white text-slate-700"
          >
            <option value="All">All Severity</option>
            <option value="Heinous">Heinous Offence</option>
            <option value="Non-Heinous">Non-Heinous Offence</option>
          </select>
        </div>

        {/* Status */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-textgray uppercase">Case Status</label>
          <select
            value={filters.status || "All"}
            onChange={(e) => handleChange("status", e.target.value)}
            className="border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-primary bg-white text-slate-700"
          >
            <option value="All">All Statuses</option>
            {CASE_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* Start Date */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-textgray uppercase">Incident From</label>
          <input
            type="date"
            value={filters.startDate || ""}
            onChange={(e) => handleChange("startDate", e.target.value)}
            className="border border-slate-200 rounded-lg p-1.5 text-xs focus:outline-none focus:border-primary bg-white text-slate-700"
          />
        </div>

        {/* End Date / Reset Buttons */}
        <div className="flex flex-col justify-end gap-1.5">
          <div className="flex items-center gap-2">
            <div className="flex-1 flex flex-col gap-1">
              <label className="text-[10px] font-bold text-textgray uppercase">Incident To</label>
              <input
                type="date"
                value={filters.endDate || ""}
                onChange={(e) => handleChange("endDate", e.target.value)}
                className="border border-slate-200 rounded-lg p-1.5 text-xs focus:outline-none focus:border-primary bg-white text-slate-700"
              />
            </div>
            <button
              onClick={handleReset}
              title="Reset Filters"
              className="h-9 w-9 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 hover:text-slate-800 rounded-lg flex items-center justify-center transition-colors self-end shrink-0"
            >
              <FiRefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
