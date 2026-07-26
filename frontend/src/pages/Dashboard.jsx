import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getDashboardStats, getRecentActivities } from "../services/dashboardService";
import { getAnalyticsStats } from "../services/analyticsService";
import { getFIRsList } from "../services/firService";

// Common Components
import PageHeader from "../components/common/PageHeader";
import StatCard from "../components/common/StatCard";
import Card from "../components/common/Card";
import DataTable from "../components/common/DataTable";
import StatusChip from "../components/common/StatusChip";
import FilterPanel from "../components/common/FilterPanel";
import Loader from "../components/common/Loader";

// Icons
import { 
  FiFileText, 
  FiClock, 
  FiCheckCircle, 
  FiAlertTriangle, 
  FiTrendingUp, 
  FiChevronRight,
  FiEye,
  FiActivity,
  FiArchive,
  FiSearch
} from "react-icons/fi";

// Chart.js
import { Line, Doughnut, Pie, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

export default function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [activities, setActivities] = useState([]);
  const [recentFIRs, setRecentFIRs] = useState([]);

  const [filters, setFilters] = useState({
    district: "All",
    category: "All",
    gravity: "All",
    status: "All",
    startDate: "",
    endDate: "",
  });

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const s = await getDashboardStats();
      const a = await getAnalyticsStats(filters);
      const act = await getRecentActivities();
      const list = await getFIRsList(filters, 5, 0); // Get recent 5 FIRs matching filters
      setStats(s);
      setAnalytics(a);
      setActivities(act);
      setRecentFIRs(list.firs);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [filters]);

  if (loading && !stats) {
    return <Loader text="Assembling Command Console telemetry..." />;
  }

  // 1. Monthly Crime Trend Chart Data
  const monthlyLabels = analytics?.monthlyTrend.map((m) => m.month) || [];
  const monthlyValues = analytics?.monthlyTrend.map((m) => m.count) || [];
  
  const lineChartData = {
    labels: monthlyLabels,
    datasets: [
      {
        label: "Registered FIRs",
        data: monthlyValues,
        borderColor: "#0F2D52",
        backgroundColor: "rgba(15, 45, 82, 0.05)",
        borderWidth: 2,
        tension: 0.35,
        fill: true,
        pointRadius: 3,
        pointHoverRadius: 5,
      }
    ]
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 9 } } },
      y: { border: { dash: [4, 4] }, grid: { color: "#f1f5f9" }, ticks: { font: { size: 10 } } }
    }
  };

  // 2. Crime Category Distribution Doughnut Data
  // (Theft, Robbery, Assault, Cyber Crime, Drug Offences, Fraud, Murder)
  const categoryLabels = ["Theft", "Robbery", "Assault", "Cyber Crime", "Drug Offence", "Fraud", "Murder"];
  const categoryValues = categoryLabels.map(label => {
    return analytics?.crimeDistribution.find(c => c.category === label)?.count || 0;
  });

  const categoryDoughnutData = {
    labels: categoryLabels,
    datasets: [
      {
        data: categoryValues,
        backgroundColor: [
          "#0F2D52",
          "#1F4E79",
          "#2E86DE",
          "#10B981",
          "#F59E0B",
          "#EF4444",
          "#8B5CF6"
        ],
        borderWidth: 1.5,
      }
    ]
  };

  const categoryDoughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "right",
        labels: {
          boxWidth: 8,
          padding: 8,
          font: { size: 8, weight: "bold" }
        }
      }
    },
    cutout: "60%"
  };

  // 3. Case Status Pie Data
  // (Open, Closed, Pending, Chargesheet Filed)
  const statusLabels = ["Open", "Closed", "Under Investigation", "Chargesheet Filed"];
  const statusValues = statusLabels.map(label => {
    return analytics?.caseStatusDistribution.find(s => s.status === label)?.count || 0;
  });

  const statusPieData = {
    labels: ["Open", "Closed", "Pending", "Chargesheet Filed"],
    datasets: [
      {
        data: statusValues,
        backgroundColor: ["#EF4444", "#10B981", "#F59E0B", "#3B82F6"],
        borderWidth: 1.5,
      }
    ]
  };

  const statusPieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          boxWidth: 8,
          padding: 8,
          font: { size: 8, weight: "bold" }
        }
      }
    }
  };

  // 4. District-wise Crime Count Horizontal Bar Data
  // (Bengaluru Urban, Mysuru, Dakshina Kannada, Dharwad, Belagavi, Kalaburagi, Tumakuru, Shivamogga)
  const districtLabels = ["Bengaluru Urban", "Mysuru", "Dakshina Kannada", "Dharwad", "Belagavi", "Kalaburagi", "Tumakuru", "Shivamogga"];
  const districtValues = districtLabels.map(label => {
    return analytics?.districtCrimes.find(d => d.district === label)?.count || 0;
  });

  const horizontalBarData = {
    labels: ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi", "Belagavi", "Kalaburagi", "Tumakuru", "Shivamogga"],
    datasets: [
      {
        label: "FIR Case Count",
        data: districtValues,
        backgroundColor: "#1F4E79",
        borderRadius: 3,
        barThickness: 12
      }
    ]
  };

  const horizontalBarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: "y", // Horizonal setting for Chart.js!
    plugins: { legend: { display: false } },
    scales: {
      x: { border: { dash: [4, 4] }, grid: { color: "#f1f5f9" }, ticks: { font: { size: 9 } } },
      y: { grid: { display: false }, ticks: { font: { size: 9, weight: "bold" } } }
    }
  };

  // Reusable columns specs
  const firColumns = [
    {
      header: "Crime Number",
      key: "CrimeNo",
      render: (row) => (
        <span 
          onClick={() => navigate(`/fir-details/${row.CaseMasterID}`)}
          className="font-bold text-primary hover:underline cursor-pointer block"
        >
          {row.CrimeNo}
        </span>
      )
    },
    {
      header: "Crime Type",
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
    { header: "Officer Name", key: "PoliceOfficer", render: (row) => row.PoliceOfficer.Name },
    {
      header: "Status",
      key: "CaseStatus",
      render: (row) => <StatusChip status={row.CaseStatus} />
    },
    { header: "Registered Date", key: "CrimeRegisteredDate", className: "text-right" }
  ];

  // Extraction of counts for cards
  const openCasesCount = analytics?.caseStatusDistribution.find(s => s.status === "Open")?.count || 0;
  const closedCasesCount = analytics?.caseStatusDistribution.find(s => s.status === "Closed")?.count || 0;
  const csFiledCount = (analytics?.caseStatusDistribution.find(s => s.status === "Chargesheet Filed")?.count || 0) + (analytics?.caseStatusDistribution.find(s => s.status === "Pending Trial")?.count || 0);
  const pendingInvestigationCount = analytics?.caseStatusDistribution.find(s => s.status === "Under Investigation")?.count || 0;

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <PageHeader 
        title="Executive Control Dashboard" 
        subtitle="Operational command center overview of Karnataka Police case registries and threat analytics."
      />

      {/* Filter panel */}
      <FilterPanel filters={filters} onFilterChange={setFilters} />

      {/* KPI Cards: Phase 2 requires 6 specific ones */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        <StatCard
          label="Total FIRs"
          value={analytics?.totalFiltered ?? stats?.totalFIRs}
          icon={FiFileText}
          subtext="total query caseload"
          trend="+4.8%"
          trendDirection="up"
          tone="info"
        />
        <StatCard
          label="Open Cases"
          value={openCasesCount}
          icon={FiClock}
          subtext="immediate actions required"
          trend="+2%"
          trendDirection="up"
          tone="danger"
        />
        <StatCard
          label="Closed Cases"
          value={closedCasesCount}
          icon={FiArchive}
          subtext="investigations resolved"
          trend="+3.1%"
          trendDirection="up"
          tone="success"
        />
        <StatCard
          label="Chargesheets Filed"
          value={csFiledCount}
          icon={FiCheckCircle}
          subtext="filed in sessions courts"
          trend="+1.4%"
          trendDirection="up"
          tone="info"
        />
        <StatCard
          label="Pending Investigation"
          value={pendingInvestigationCount}
          icon={FiActivity}
          subtext="ongoing investigation beats"
          trend="-2.4%"
          trendDirection="down"
          tone="warning"
        />
        <StatCard
          label="High Risk Districts"
          value="4 Regions"
          icon={FiAlertTriangle}
          subtext="exceeding threshold bounds"
          trend="Stable"
          trendDirection="neutral"
          tone="danger"
        />
      </div>

      {/* Visual Chart Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Crime Trend */}
        <Card 
          title="Monthly Crime Trend" 
          subtitle="Timeline tracking monthly registered FIR counts."
          className="h-[340px]"
        >
          <div className="h-60 mt-2">
            <Line data={lineChartData} options={lineChartOptions} />
          </div>
        </Card>

        {/* Crime Category Doughnut */}
        <Card 
          title="Crime Category Distribution" 
          subtitle="Breakdown of registered files by major heads."
          className="h-[340px]"
        >
          <div className="h-60 mt-2">
            <Doughnut data={categoryDoughnutData} options={categoryDoughnutOptions} />
          </div>
        </Card>

        {/* Case Status Pie */}
        <Card 
          title="Case Status Ratio" 
          subtitle="Operational resolution splits."
          className="h-[340px]"
        >
          <div className="h-60 mt-2">
            <Pie data={statusPieData} options={statusPieOptions} />
          </div>
        </Card>

        {/* District Count Horizontal Bar */}
        <Card 
          title="District-wise Crime Count" 
          subtitle=" caserates across major Karnataka municipal zones."
          className="h-[340px]"
        >
          <div className="h-60 mt-2">
            <Bar data={horizontalBarData} options={horizontalBarOptions} />
          </div>
        </Card>
      </div>

      {/* Recent FIRs & Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Table */}
        <Card
          title="Recent Registered FIR Ledger"
          subtitle="Latest case masters synchronized under filters."
          className="lg:col-span-2 overflow-x-auto"
          actions={
            <Link 
              to="/fir-search" 
              className="text-xs font-bold text-accent flex items-center gap-0.5 hover:text-accent-hover"
            >
              <span>Search Database</span>
              <FiSearch className="h-3.5 w-3.5" />
            </Link>
          }
        >
          <DataTable 
            columns={firColumns} 
            data={recentFIRs} 
            loading={loading}
            emptyMessage="No incidents matched your query."
          />
        </Card>

        {/* Live log feed */}
        <Card 
          title="Control Room Live Feed" 
          subtitle="Command console log activity audit."
          className="flex flex-col justify-between"
        >
          <div className="space-y-4">
            {activities.slice(0, 5).map((act) => {
              const borderColors = {
                danger: "border-status-red bg-status-red/10 text-status-red",
                success: "border-status-green bg-status-green/10 text-status-green",
                info: "border-status-blue bg-status-blue/10 text-status-blue",
                warning: "border-status-amber bg-status-amber/10 text-status-amber",
              };
              const style = borderColors[act.type] || "border-slate-300 bg-slate-100 text-slate-600";
              
              return (
                <div key={act.id} className="flex gap-3 text-xs leading-normal">
                  <div className={`h-2.5 w-2.5 rounded-full shrink-0 border-2 mt-1.5 ${style}`} />
                  <div className="space-y-0.5">
                    <div className="flex justify-between items-center gap-2">
                      <span className="font-semibold text-slate-800">{act.action}</span>
                      <span className="text-[9px] text-textlight">{act.time}</span>
                    </div>
                    <p className="text-textgray text-[11px] leading-relaxed">{act.details}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-center flex items-center justify-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            <FiActivity className="h-3.5 w-3.5 text-accent animate-pulse" />
            <span>CONSOLE INTELLIGENCE DISPATCH ONLINE</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
