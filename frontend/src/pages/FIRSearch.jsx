import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getFIRsList, getDistrictsList, getStationsList, getOfficersList } from "../services/firService";

// Common Components
import PageHeader from "../components/common/PageHeader";
import Card from "../components/common/Card";
import DataTable from "../components/common/DataTable";
import StatusChip from "../components/common/StatusChip";
import Pagination from "../components/common/Pagination";
import Loader from "../components/common/Loader";
import Button from "../components/common/Button";

// Icons
import { 
  FiEye, 
  FiSearch, 
  FiRefreshCw, 
  FiChevronUp, 
  FiChevronDown 
} from "react-icons/fi";

export default function FIRSearch() {
  const navigate = useNavigate();
  const [urlParams] = useSearchParams();
  const searchQ = urlParams.get("q") || "";

  const [loading, setLoading] = useState(true);
  const [firsData, setFirsData] = useState({ firs: [], total: 0 });
  
  // Sort states
  const [sortKey, setSortKey] = useState("CrimeRegisteredDate");
  const [sortOrder, setSortOrder] = useState("desc");

  // Dynamic dropdown rosters
  const [districts, setDistricts] = useState([]);
  const [stations, setStations] = useState([]);
  const [officers, setOfficers] = useState([]);

  // Search parameters
  const [searchParams, setSearchParams] = useState({
    search: "",
    crimeNo: "",
    category: "All",
    victimName: "",
    accusedName: "",
    officerName: "All",
    district: "All",
    station: "All",
    ipcSection: "",
    status: "All",
    date: ""
  });

  // Active filters applied on submit
  const [activeFilters, setActiveFilters] = useState({
    search: "",
    crimeNo: "",
    category: "All",
    victimName: "",
    accusedName: "",
    officerName: "All",
    district: "All",
    station: "All",
    ipcSection: "",
    status: "All",
    date: ""
  });

  useEffect(() => {
    if (searchQ) {
      setSearchParams(prev => ({ ...prev, search: searchQ }));
      setActiveFilters(prev => ({ ...prev, search: searchQ }));
      setOffset(0);
    }
  }, [searchQ]);

  const [offset, setOffset] = useState(0);
  const limit = 12;

  const loadDropdowns = async () => {
    try {
      const dists = await getDistrictsList();
      const stats = await getStationsList();
      const offs = await getOfficersList();
      setDistricts(dists);
      setStations(stats);
      setOfficers(offs);
    } catch (e) {
      console.error(e);
    }
  };

  const loadFIRs = async () => {
    setLoading(true);
    try {
      const data = await getFIRsList(activeFilters, limit, offset, sortKey, sortOrder);
      setFirsData(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDropdowns();
  }, []);

  useEffect(() => {
    loadFIRs();
  }, [activeFilters, offset, sortKey, sortOrder]);

  const handleInputChange = (field, val) => {
    setSearchParams(prev => ({ ...prev, [field]: val }));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setActiveFilters({ ...searchParams });
    setOffset(0); // Reset page offset
  };

  const handleReset = () => {
    const empty = {
      search: "",
      crimeNo: "",
      category: "All",
      victimName: "",
      accusedName: "",
      officerName: "All",
      district: "All",
      station: "All",
      ipcSection: "",
      status: "All",
      date: ""
    };
    setSearchParams(empty);
    setActiveFilters(empty);
    setOffset(0);
  };

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortOrder("desc");
    }
    setOffset(0);
  };

  // Render sorting arrows inside click-headers
  const renderSortIndicator = (key) => {
    if (sortKey !== key) return null;
    return sortOrder === "asc" 
      ? <FiChevronUp className="h-3 w-3 inline ml-1 text-primary" />
      : <FiChevronDown className="h-3 w-3 inline ml-1 text-primary" />;
  };

  const columns = [
    {
      header: (
        <span className="cursor-pointer select-none font-bold" onClick={() => handleSort("CrimeNo")}>
          Crime Number {renderSortIndicator("CrimeNo")}
        </span>
      ),
      key: "CrimeNo",
      render: (row) => (
        <div>
          <span 
            onClick={() => navigate(`/fir-details/${row.CaseMasterID}`)}
            className="font-bold text-primary hover:underline cursor-pointer block"
          >
            {row.CrimeNo}
          </span>
          <span className="text-[9px] text-textlight block">{row.CaseNo}</span>
        </div>
      )
    },
    {
      header: (
        <span className="cursor-pointer select-none font-bold" onClick={() => handleSort("CrimeRegisteredDate")}>
          Registered Date {renderSortIndicator("CrimeRegisteredDate")}
        </span>
      ),
      key: "CrimeRegisteredDate"
    },
    {
      header: (
        <span className="cursor-pointer select-none font-bold" onClick={() => handleSort("CrimeMajorHead")}>
          Offence Category {renderSortIndicator("CrimeMajorHead")}
        </span>
      ),
      key: "CrimeMajorHead",
      render: (row) => (
        <div>
          <span className="font-semibold text-slate-800 block">{row.CrimeMajorHead}</span>
          <span className="text-[9px] text-textlight block">{row.CrimeMinorHead}</span>
        </div>
      )
    },
    { header: "Police Station", key: "PoliceStation", render: (row) => row.PoliceStation.Name },
    { header: "District", key: "District" },
    { header: "Case Officer", key: "PoliceOfficer", render: (row) => row.PoliceOfficer.Name },
    {
      header: (
        <span className="cursor-pointer select-none font-bold" onClick={() => handleSort("CaseStatus")}>
          Status {renderSortIndicator("CaseStatus")}
        </span>
      ),
      key: "CaseStatus",
      render: (row) => <StatusChip status={row.CaseStatus} />
    },
    {
      header: "Actions",
      key: "inspect",
      className: "text-right",
      render: (row) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => navigate(`/fir-details/${row.CaseMasterID}`)}
          icon={FiEye}
        >
          Inspect
        </Button>
      )
    }
  ];

  return (
    <div className="space-y-6 fade-in text-xs">
      <PageHeader 
        title="FIR Database Search Workspace" 
        subtitle="Perform unified searches, apply sorting queries, and inspect specific CaseMaster records."
        breadcrumbs={[{ label: "FIR Search" }]}
      />

      {/* Advanced search panel */}
      <Card 
        title="Unified Query Parameter Deck" 
        subtitle="Fill in specific metrics to isolate target files."
        actions={
          <button onClick={handleReset} className="flex items-center gap-1 text-[11px] font-bold text-textgray hover:text-primary">
            <FiRefreshCw className="h-3.5 w-3.5" />
            <span>Reset Query</span>
          </button>
        }
      >
        <form onSubmit={handleSearchSubmit} className="space-y-4 text-textgray">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {/* General Search */}
            <div className="flex flex-col gap-1 col-span-1 sm:col-span-2">
              <label className="text-[10px] font-bold uppercase text-primary">General Search</label>
              <input
                type="text"
                placeholder="Search brief facts, victims, accused..."
                value={searchParams.search}
                onChange={(e) => handleInputChange("search", e.target.value)}
                className="border border-primary/30 rounded-lg p-2 focus:outline-none focus:border-primary bg-white text-xs font-semibold"
              />
            </div>

            {/* Crime Number */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase">Crime Number</label>
              <input
                type="text"
                placeholder="e.g., FIR-0035/25"
                value={searchParams.crimeNo}
                onChange={(e) => handleInputChange("crimeNo", e.target.value)}
                className="border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-primary bg-white text-xs"
              />
            </div>

            {/* Crime Type category */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase">Crime Type</label>
              <select
                value={searchParams.category}
                onChange={(e) => handleInputChange("category", e.target.value)}
                className="border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-primary bg-white text-xs"
              >
                <option value="All">All Categories</option>
                {["Theft", "Vehicle Theft", "Robbery", "Burglary", "Cyber Crime", "Fraud", "Murder", "Attempt to Murder", "Kidnapping", "Assault", "Drug Offence", "Missing Person", "Domestic Violence"].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Victim Name */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase">Victim Name</label>
              <input
                type="text"
                placeholder="e.g., Ramesh"
                value={searchParams.victimName}
                onChange={(e) => handleInputChange("victimName", e.target.value)}
                className="border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-primary bg-white text-xs"
              />
            </div>

            {/* Accused Name */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase">Accused Name</label>
              <input
                type="text"
                placeholder="e.g., Suresh"
                value={searchParams.accusedName}
                onChange={(e) => handleInputChange("accusedName", e.target.value)}
                className="border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-primary bg-white text-xs"
              />
            </div>

            {/* Case Officer */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase">Case Officer</label>
              <select
                value={searchParams.officerName}
                onChange={(e) => handleInputChange("officerName", e.target.value)}
                className="border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-primary bg-white text-xs"
              >
                <option value="All">All Officers</option>
                {officers.map(o => <option key={o.OfficerID} value={o.Name}>{o.Name}</option>)}
              </select>
            </div>

            {/* District */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase">District</label>
              <select
                value={searchParams.district}
                onChange={(e) => handleInputChange("district", e.target.value)}
                className="border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-primary bg-white text-xs"
              >
                <option value="All">All Districts</option>
                {districts.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            {/* Police Station */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase">Police Station</label>
              <select
                value={searchParams.station}
                onChange={(e) => handleInputChange("station", e.target.value)}
                className="border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-primary bg-white text-xs"
              >
                <option value="All">All Stations</option>
                {stations.map(s => <option key={s.StationID} value={s.Name}>{s.Name}</option>)}
              </select>
            </div>

            {/* IPC Section */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase">IPC Section</label>
              <input
                type="text"
                placeholder="e.g., Sec 379"
                value={searchParams.ipcSection}
                onChange={(e) => handleInputChange("ipcSection", e.target.value)}
                className="border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-primary bg-white text-xs"
              />
            </div>

            {/* Case Status */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase">Case Status</label>
              <select
                value={searchParams.status}
                onChange={(e) => handleInputChange("status", e.target.value)}
                className="border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-primary bg-white text-xs"
              >
                <option value="All">All Statuses</option>
                {["Open", "Under Investigation", "Chargesheet Filed", "Closed", "Pending Trial"].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase">Incident Date</label>
              <input
                type="date"
                value={searchParams.date}
                onChange={(e) => handleInputChange("date", e.target.value)}
                className="border border-slate-200 rounded-lg p-1.5 focus:outline-none focus:border-primary bg-white text-xs"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <Button
              type="submit"
              variant="primary"
              icon={FiSearch}
            >
              Execute Database Query
            </Button>
          </div>
        </form>
      </Card>

      {/* Results grid */}
      <Card title={`Query Hits: ${firsData.total} cases found`} subtitle="Sorting available on clicked header columns.">
        <DataTable 
          columns={columns} 
          data={firsData.firs} 
          loading={loading}
          emptyMessage="No FIR entries match the requested search query."
        />
        
        <Pagination
          total={firsData.total}
          limit={limit}
          offset={offset}
          onPageChange={setOffset}
        />
      </Card>
    </div>
  );
}
