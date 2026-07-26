import React, { useEffect, useState } from "react";
import { getPredictionsSummary, getForecastTimeline } from "../services/predictionService";

// Common Components
import PageHeader from "../components/common/PageHeader";
import StatCard from "../components/common/StatCard";
import Card from "../components/common/Card";
import DataTable from "../components/common/DataTable";
import Badge from "../components/common/Badge";
import Loader from "../components/common/Loader";

// Icons
import { FiCpu, FiAlertTriangle, FiTrendingUp, FiActivity, FiShield, FiCheckCircle } from "react-icons/fi";

// Chart.js
import { Line, Bar, Doughnut } from "react-chartjs-2";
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

export default function Prediction() {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [forecast, setForecast] = useState([]);

  const loadPredictionData = async () => {
    try {
      const sum = await getPredictionsSummary();
      const fore = await getForecastTimeline();
      setSummary(sum);
      setForecast(fore);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPredictionData();
  }, []);

  if (loading || !summary) {
    return <Loader text="Calculating AI Projections & Projections..." />;
  }

  // 1. Monthly Forecast (Daily clustered Bar chart next week: Current Avg vs. Predicted)
  const forecastLabels = forecast.map((f) => f.day);
  const predictedValues = forecast.map((f) => f.predicted_count);
  const currentValues = forecast.map((f) => f.current_average);

  const forecastBarData = {
    labels: forecastLabels,
    datasets: [
      {
        label: "Historical Average",
        data: currentValues,
        backgroundColor: "#1F4E79",
        borderRadius: 2,
        barThickness: 12
      },
      {
        label: "AI Predicted Count",
        data: predictedValues,
        backgroundColor: "#EF4444",
        borderRadius: 2,
        barThickness: 12
      }
    ]
  };

  const forecastBarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: { boxWidth: 8, font: { size: 9, weight: "bold" } }
      }
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 9 } } },
      y: { border: { dash: [4, 4] }, grid: { color: "#f1f5f9" }, ticks: { font: { size: 9 } } }
    }
  };

  // 2. Area Risk Trend (Line chart of risk scores by district)
  const distNames = summary.district_predictions.map(d => d.district.replace(" Urban", ""));
  const riskScores = summary.district_predictions.map(d => d.risk_score);
  const riskTrendData = {
    labels: distNames,
    datasets: [{
      label: "Risk Index Score",
      data: riskScores,
      borderColor: "#EF4444",
      backgroundColor: "rgba(239, 68, 68, 0.05)",
      fill: true,
      borderWidth: 2,
      tension: 0.35
    }]
  };

  // 3. Crime Growth (Horizontal bar chart of growth percentage by district)
  const growthRates = summary.district_predictions.map(d => d.growth);
  const growthBarData = {
    labels: distNames,
    datasets: [{
      label: "Expected Growth Rate (%)",
      data: growthRates,
      backgroundColor: "#2E86DE",
      borderRadius: 2,
      barThickness: 10
    }]
  };

  const growthBarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: "y",
    plugins: { legend: { display: false } },
    scales: {
      x: { border: { dash: [4, 4] }, grid: { color: "#f1f5f9" }, ticks: { font: { size: 9 } } },
      y: { grid: { display: false }, ticks: { font: { size: 9, weight: "bold" } } }
    }
  };

  // 4. Prediction Confidence (Donut chart representation)
  const confChartData = {
    labels: ["Model Confidence", "Uncertainty Margin"],
    datasets: [{
      data: [summary.summary.confidence_rating, 100 - summary.summary.confidence_rating],
      backgroundColor: ["#10B981", "#E2E8F0"],
      borderWidth: 1
    }]
  };

  const donutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: { boxWidth: 8, font: { size: 9, weight: "bold" } }
      }
    },
    cutout: "75%"
  };

  // Prediction table columns specs
  const predictionColumns = [
    { header: "District Division", key: "district", render: (row) => <strong className="text-slate-800">{row.district}</strong> },
    { header: "Current Month Cases", key: "current_cases", render: (row) => <span>{row.current_cases} cases</span> },
    { header: "AI Predicted Cases", key: "predicted_cases", render: (row) => <strong className="text-slate-800">{row.predicted_cases} cases</strong> },
    {
      header: "Growth Rate",
      key: "growth",
      render: (row) => (
        <span className={`font-bold ${row.growth > 8 ? "text-status-red" : "text-status-blue"}`}>
          +{row.growth}%
        </span>
      )
    },
    {
      header: "Risk Score Index",
      key: "risk_score",
      render: (row) => (
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-800 w-8">{row.risk_score}/100</span>
          <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden hidden sm:block">
            <div 
              className={`h-full rounded-full ${
                row.risk_score > 85 ? "bg-status-red" :
                row.risk_score > 70 ? "bg-status-amber" :
                "bg-status-green"
              }`}
              style={{ width: `${row.risk_score}%` }}
            ></div>
          </div>
        </div>
      )
    },
    {
      header: "AI Confidence Score",
      key: "confidence",
      render: (row) => (
        <span className="px-2 py-0.5 border border-emerald-200 bg-emerald-50 text-status-green font-bold rounded">
          {row.confidence}% Conf.
        </span>
      )
    }
  ];

  return (
    <div className="space-y-6 fade-in font-sans text-xs text-textgray">
      {/* Header */}
      <div className="flex justify-between items-center">
        <PageHeader 
          title="AI Crime Forecasting & Predictions" 
          subtitle="Model outputs predicting localized threat velocities, crime counts, and cluster growths."
          breadcrumbs={[{ label: "Predictions" }]}
        />
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white rounded-lg font-semibold shadow-soft shrink-0">
          <FiCpu className="h-4.5 w-4.5 text-status-amber animate-pulse" />
          <span>QuickML Engine Active</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Weekly Predicted Crimes"
          value={`${summary.summary.expected_cases_next_week} cases`}
          icon={FiTrendingUp}
          subtext="Expected state incidents next wk"
          tone="danger"
        />
        <StatCard
          label="High Risk Districts"
          value={`${summary.summary.high_risk_districts} Regions`}
          icon={FiAlertTriangle}
          subtext="Exceeding threshold bounds"
          tone="danger"
        />
        <StatCard
          label="Expected State Growth"
          value={`+${summary.summary.growth_rate_state}%`}
          icon={FiActivity}
          subtext="Compared to historical average"
          tone="warning"
        />
        <StatCard
          label="Average Confidence Index"
          value={`${summary.summary.confidence_rating}%`}
          icon={FiShield}
          subtext="Model prediction reliability"
          tone="success"
        />
      </div>

      {/* Predictive Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Clustered daily forecast comparison */}
        <Card 
          title="Daily Forecast Next Week" 
          subtitle="Comparison of predicted weekly case count vs. historical daily average."
          className="h-[340px]"
        >
          <div className="h-56 mt-2">
            <Bar data={forecastBarData} options={forecastBarOptions} />
          </div>
        </Card>

        {/* Area Risk Line index */}
        <Card 
          title="Area Risk Index Trend" 
          subtitle="District-wise compiled risk score ratings out of 100."
          className="h-[340px]"
        >
          <div className="h-56 mt-2">
            <Line data={riskTrendData} options={{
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

        {/* Growth Rate horizontal bar */}
        <Card 
          title="Crime Growth Rates by District" 
          subtitle="Expected percentage increase in criminal filings."
          className="h-[340px]"
        >
          <div className="h-56 mt-2">
            <Bar data={growthBarData} options={growthBarOptions} />
          </div>
        </Card>

        {/* Confidence donut */}
        <Card 
          title="Prediction Engine Confidence" 
          subtitle="Model uncertainty margin calculation."
          className="h-[340px]"
        >
          <div className="h-56 mt-2">
            <Doughnut data={confChartData} options={donutOptions} />
          </div>
        </Card>

      </div>

      {/* AI Summary card explainer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card 
          title="AI Summary Directive" 
          subtitle="Forecasting parameters and dispatch orders."
          className="lg:col-span-1 bg-slate-900 border-none text-white flex flex-col justify-between"
        >
          <div className="space-y-4">
            <p className="leading-relaxed text-slate-400">
              The forecasting model recalibration indicates a critical increase in property offenses near metropolitan ring roads. It is recommended to deploy beat staff vehicles at high-risk commercial divisions.
            </p>
            <div className="p-3 bg-white/5 border border-white/10 rounded-lg text-slate-300">
              <strong className="block text-status-amber text-[9px] uppercase tracking-wider mb-1 font-bold">Operational Order:</strong>
              Patrol Recommendations have been dispatched to Bengaluru Urban beat units for Whitefield Metro grids.
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800 text-[9px] text-slate-500 font-semibold uppercase flex items-center gap-1.5">
            <FiCheckCircle className="h-4 w-4 text-slate-500 shrink-0" />
            <span>Telemetry Calibrated August Cycle</span>
          </div>
        </Card>

        {/* Predictions DataTable */}
        <Card 
          title="Hotspot Predictions Matrix" 
          subtitle="District-level forecast outputs."
          className="lg:col-span-2 overflow-x-auto"
        >
          <DataTable 
            columns={predictionColumns} 
            data={summary.district_predictions} 
            emptyMessage="No predictions compiled."
          />
        </Card>
      </div>

    </div>
  );
}
