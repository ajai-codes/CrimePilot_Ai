import React, { useEffect, useState } from "react";
import { getAnalyticsStats } from "../services/analyticsService";
import { getDistrictsList, getStationsList, getOfficersList } from "../services/firService";

// Common Components
import PageHeader from "../components/common/PageHeader";
import Card from "../components/common/Card";
import Loader from "../components/common/Loader";
import StatCard from "../components/common/StatCard";
import Button from "../components/common/Button";

import { 
  FiBarChart2, 
  FiServer, 
  FiAward, 
  FiShield, 
  FiClock, 
  FiUsers, 
  FiFileText, 
  FiRefreshCw 
} from "react-icons/fi";

// Chart.js
import { Bar, Pie, Line, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
);

export default function Analytics() {
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);

  // Dynamic dropdown options
  const [districts, setDistricts] = useState([]);
  const [stations, setStations] = useState([]);
  const [officers, setOfficers] = useState([]);

  const [filters, setFilters] = useState({
    district: "All",
    station: "All",
    category: "All",
    officer: "All",
    status: "All",
    gravity: "All",
    startDate: "",
    endDate: "",
  });

  const loadDropdownsAndStats = async () => {
    try {
      const distList = await getDistrictsList();
      const stList = await getStationsList();
      const offList = await getOfficersList();
      setDistricts(distList);
      setStations(stList);
      setOfficers(offList);
      
      const data = await getAnalyticsStats(filters);
      setAnalytics(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDropdownsAndStats();
  }, [filters]);

  const handleFilterChange = (field, val) => {
    setFilters(prev => ({
      ...prev,
      [field]: val
    }));
  };

  const handleReset = () => {
    setFilters({
      district: "All",
      station: "All",
      category: "All",
      officer: "All",
      status: "All",
      gravity: "All",
      startDate: "",
      endDate: "",
    });
  };

  if (loading || !analytics) {
    return <Loader text="Computing Multi-Matrix Crime Analytics..." />;
  }

  // Pre-process chart data
  // 1. Crime by District
  const districtLabels = analytics?.districtCrimes?.slice(0, 8).map(d => d.district.replace(" Urban", "")) || [];
  const districtValues = analytics?.districtCrimes?.slice(0, 8).map(d => d.count) || [];
  const districtChartData = {
    labels: districtLabels,
    datasets: [{
      label: "FIR Case Count",
      data: districtValues,
      backgroundColor: "#0F2D52",
      borderRadius: 4,
      barThickness: 20
    }]
  };

  // 2. Crime by Category
  const categoryLabels = analytics?.crimeDistribution?.slice(0, 6).map(c => c.category) || [];
  const categoryValues = analytics?.crimeDistribution?.slice(0, 6).map(c => c.count) || [];
  const categoryChartData = {
    labels: categoryLabels,
    datasets: [{
      data: categoryValues,
      backgroundColor: ["#0F2D52", "#1F4E79", "#2E86DE", "#10B981", "#F59E0B", "#8B5CF6"],
      borderWidth: 1.5
    }]
  };

  // 3. Crime by Month
  const monthLabels = analytics?.monthlyTrend?.map(m => m.month) || [];
  const monthValues = analytics?.monthlyTrend?.map(m => m.count) || [];
  const monthlyChartData = {
    labels: monthLabels,
    datasets: [{
      label: "FIRs Registered",
      data: monthValues,
      borderColor: "#2E86DE",
      backgroundColor: "rgba(46, 134, 222, 0.05)",
      fill: true,
      borderWidth: 2,
      tension: 0.35
    }]
  };

  // 4. Officer Performance
  const officerLabels = analytics?.topInvestigatingOfficers?.slice(0, 5).map(o => o.officer.split(" ").pop()) || [];
  const officerValues = analytics?.topInvestigatingOfficers?.slice(0, 5).map(o => o.count) || [];
  const officerChartData = {
    labels: officerLabels,
    datasets: [{
      label: "Assigned Caseload",
      data: officerValues,
      backgroundColor: "#1F4E79",
      borderRadius: 3,
      barThickness: 16
    }]
  };

  // 5. Police Station Performance
  const stationLabels = analytics?.topPoliceStations?.slice(0, 5).map(s => s.station.split(" ").shift()) || [];
  const stationValues = analytics?.topPoliceStations?.slice(0, 5).map(s => s.count) || [];
  const stationChartData = {
    labels: stationLabels,
    datasets: [{
      label: "FIR Count",
      data: stationValues,
      backgroundColor: "#10B981",
      borderRadius: 3,
      barThickness: 16
    }]
  };

  // 6. Chargesheet Progress
  const csLabels = analytics?.chargesheetProgress?.map(c => c.name) || [];
  const csValues = analytics?.chargesheetProgress?.map(c => c.count) || [];
  const csChartData = {
    labels: csLabels,
    datasets: [{
      data: csValues,
      backgroundColor: ["#3B82F6", "#F59E0B"],
      borderWidth: 1.5
    }]
  };

  // 7. Arrest Statistics
  const arrestLabels = analytics?.arrestStats?.map(a => a.name) || [];
  const arrestValues = analytics?.arrestStats?.map(a => a.count) || [];
  const arrestChartData = {
    labels: arrestLabels,
    datasets: [{
      data: arrestValues,
      backgroundColor: ["#10B981", "#EF4444", "#8B5CF6"],
      borderWidth: 1.5
    }]
  };

  // Setup options
  const defaultBarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 9 } } },
      y: { border: { dash: [4, 4] }, grid: { color: "#f1f5f9" }, ticks: { font: { size: 9 } } }
    }
  };

  const donutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: { boxWidth: 8, padding: 8, font: { size: 9, weight: "bold" } }
      }
    },
    cutout: "65%"
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <PageHeader 
        title="Intelligence & Analytics Workspace" 
        subtitle="Perform localized incident distributions mapping, comparative audits, and category densities checks."
        breadcrumbs={[{ label: "Analytics" }]}
      />

      {/* Advanced filters Panel */}
      <div className="bg-white border border-slate-200 shadow-card rounded-xl p-5 mb-6 text-xs text-textgray">
        <div className="flex items-center justify-between pb-2 mb-4 border-b border-slate-100 font-bold text-primary">
          <div className="flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
            <FiBarChart2 className="h-4.5 w-4.5" />
            <span>Interactive Operational Filters</span>
          </div>
          <button 
            onClick={handleReset} 
            className="flex items-center gap-1 hover:text-accent font-semibold"
          >
            <FiRefreshCw className="h-3.5 w-3.5" />
            <span>Reset Query</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {/* District */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-textgray uppercase">District</label>
            <select
              value={filters.district}
              onChange={(e) => handleFilterChange("district", e.target.value)}
              className="border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-primary bg-white"
            >
              <option value="All">All Districts</option>
              {districts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          {/* Station */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-textgray uppercase">Police Station</label>
            <select
              value={filters.station}
              onChange={(e) => handleFilterChange("station", e.target.value)}
              className="border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-primary bg-white"
            >
              <option value="All">All Stations</option>
              {stations.map(s => <option key={s.StationID} value={s.Name}>{s.Name}</option>)}
            </select>
          </div>

          {/* Category */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-textgray uppercase">Crime Category</label>
            <select
              value={filters.category}
              onChange={(e) => handleFilterChange("category", e.target.value)}
              className="border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-primary bg-white"
            >
              <option value="All">All Categories</option>
              {["Theft", "Vehicle Theft", "Robbery", "Burglary", "Cyber Crime", "Fraud", "Murder", "Attempt to Murder", "Kidnapping", "Assault", "Drug Offence", "Missing Person", "Domestic Violence"].map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Officer */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-textgray uppercase">Case Officer</label>
            <select
              value={filters.officer}
              onChange={(e) => handleFilterChange("officer", e.target.value)}
              className="border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-primary bg-white"
            >
              <option value="All">All Officers</option>
              {officers.map(o => <option key={o.OfficerID} value={o.Name}>{o.Name}</option>)}
            </select>
          </div>

          {/* Case Status */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-textgray uppercase">Case Status</label>
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange("status", e.target.value)}
              className="border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-primary bg-white"
            >
              <option value="All">All Statuses</option>
              {["Open", "Under Investigation", "Chargesheet Filed", "Closed", "Pending Trial"].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Date range inputs */}
          <div className="flex gap-2">
            <div className="flex-1 flex flex-col gap-1">
              <label className="text-[10px] font-bold text-textgray uppercase">From</label>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => handleFilterChange("startDate", e.target.value)}
                className="border border-slate-200 rounded-lg p-1.5 text-xs focus:outline-none focus:border-primary bg-white"
              />
            </div>
            <div className="flex-1 flex flex-col gap-1">
              <label className="text-[10px] font-bold text-textgray uppercase">To</label>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => handleFilterChange("endDate", e.target.value)}
                className="border border-slate-200 rounded-lg p-1.5 text-xs focus:outline-none focus:border-primary bg-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Analytics KPI and Investigation time Card */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <StatCard
          label="Queried Cases"
          value={analytics?.totalFiltered}
          icon={FiFileText}
          subtext="total matching FIR files"
          tone="info"
        />
        <StatCard
          label="Reporting Stations"
          value="50"
          icon={FiServer}
          subtext="across Karnataka grids"
          tone="default"
        />
        <StatCard
          label="Active Officers Roster"
          value="280 Officers"
          icon={FiUsers}
          subtext="caseload investigators"
          tone="success"
        />
        
        {/* Average Investigation Time card (8th view item!) */}
        <div className="bg-primary text-white border-none shadow-card rounded-xl p-5 hover:shadow-soft duration-200 hover:-translate-y-0.5 flex flex-col justify-between h-28">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-slate-300 tracking-wider uppercase">Average Investigation Time</span>
            <div className="p-1.5 rounded-lg border border-white/20 bg-white/5">
              <FiClock className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-1">
            <div className="text-xl font-bold tracking-tight">{analytics?.avgInvestigationDays} Days</div>
          </div>
          <div className="text-[10px] text-slate-300 font-medium">
            Registry to Chargesheet filing latency
          </div>
        </div>
      </div>

      {/* Grid of 7 core charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* 1. Crime by District */}
        <Card 
          title="Incident Volume by District" 
          subtitle="FIR registry rates by Karnataka districts (Top 8)."
          className="h-[320px]"
        >
          <div className="h-56 mt-1">
            <Bar data={districtChartData} options={defaultBarOptions} />
          </div>
        </Card>

        {/* 2. Crime by Category */}
        <Card 
          title="Crime Category Distribution" 
          subtitle="Distribution of registered files by major heads."
          className="h-[320px]"
        >
          <div className="h-56 mt-1">
            <Pie data={categoryChartData} options={pieChartOptions} />
          </div>
        </Card>

        {/* 3. Crime by Month */}
        <Card 
          title="Monthly Crime Trend" 
          subtitle="Timeline tracking monthly registered FIR counts."
          className="h-[320px]"
        >
          <div className="h-56 mt-1">
            <Line data={monthlyChartData} options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { display: false } },
              scales: {
                x: { grid: { display: false }, ticks: { font: { size: 9 } } },
                y: { border: { dash: [4, 4] }, grid: { color: "#f1f5f9" }, ticks: { font: { size: 9 } } }
              }
            }} />
          </div>
        </Card>

        {/* 4. Officer Performance */}
        <Card 
          title="Officer Caseload Performance" 
          subtitle="Caseload volume assigned to active officers (Top 5)."
          className="h-[320px]"
        >
          <div className="h-56 mt-1">
            <Bar data={officerChartData} options={defaultBarOptions} />
          </div>
        </Card>

        {/* 5. Police Station Performance */}
        <Card 
          title="Police Station caseload" 
          subtitle="FIR registration density grouped by active stations (Top 5)."
          className="h-[320px]"
        >
          <div className="h-56 mt-1">
            <Bar data={stationChartData} options={defaultBarOptions} />
          </div>
        </Card>

        {/* 6. Chargesheet Progress */}
        <Card 
          title="Chargesheet Progression" 
          subtitle="Caseloads ratio filed vs. pending final filing."
          className="h-[320px]"
        >
          <div className="h-56 mt-1">
            <Doughnut data={csChartData} options={donutOptions} />
          </div>
        </Card>

        {/* 7. Arrest Statistics */}
        <Card 
          title="Accused Arrest Statistics" 
          subtitle="Caseload status tags mapped across all accused persons."
          className="h-[320px] lg:col-span-2"
        >
          <div className="h-56 mt-1">
            <Doughnut data={arrestChartData} options={donutOptions} />
          </div>
        </Card>

      </div>
    </div>
  );
}
