import React, { useEffect, useState } from "react";
import { getAIInsightsList } from "../services/chatService";

// Common Components
import PageHeader from "../components/common/PageHeader";
import Card from "../components/common/Card";
import Loader from "../components/common/Loader";
import Badge from "../components/common/Badge";

// Icons
import { FiTrendingUp, FiAlertTriangle, FiCheckCircle, FiShield, FiTrendingDown, FiServer } from "react-icons/fi";

// Chart.js
import { Line, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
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
  Tooltip,
  Legend,
  Filler
);

export default function Patterns() {
  const [loading, setLoading] = useState(true);
  const [insights, setInsights] = useState([]);

  useEffect(() => {
    getAIInsightsList()
      .then(setInsights)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <Loader text="Analyzing CID Pattern Databases..." />;
  }

  // Multi chart configs for mini plots
  const chartConfigs = {
    "Weekend Vehicle Theft Spike": {
      labels: ["M", "T", "W", "T", "F", "S", "S"],
      data: [12, 14, 10, 15, 25, 28, 26],
      color: "#EF4444",
      bg: "rgba(239, 68, 68, 0.05)"
    },
    "Salary Day Cyber Frauds": {
      labels: ["20-22", "23-25", "26-27", "28-30", "1-3", "4-6", "7-10"],
      data: [5, 6, 8, 19, 21, 18, 7],
      color: "#3B82F6",
      bg: "rgba(59, 130, 246, 0.05)"
    },
    "Late Evening Robbery Peaks": {
      labels: ["4PM", "6PM", "8PM", "10PM", "12AM", "2AM", "4AM"],
      data: [2, 3, 12, 22, 18, 4, 1],
      color: "#F59E0B",
      bg: "rgba(245, 158, 11, 0.05)"
    },
    "Housebreaking in Dharwad Hubs": {
      labels: ["Jan", "Mar", "May", "Jul", "Sep", "Nov", "Dec"],
      data: [4, 5, 12, 15, 18, 9, 3],
      color: "#8B5CF6",
      bg: "rgba(139, 92, 246, 0.05)"
    }
  };

  // Additional sections: Repeat Offender Analysis, Police Station Observations, Officer Workload Summary
  const staticObservations = [
    {
      title: "Repeat Offender Cluster (Hubballi)",
      desc: "Criminal matching algorithms flag 3 individuals with identical modus-operandi operating in Hubballi central bazaar subdivisions.",
      confidence: 89,
      severity: "High",
      recommendation: "Issue immediate physical verification orders under Section 110 of CrPC."
    },
    {
      title: "Hebbal Police Station Observation",
      desc: "Factual text logs indicate high correlation of passenger luggage snatching near ring-road flyovers during airport drop-offs.",
      confidence: 91,
      severity: "Medium",
      recommendation: "Deploy a static interceptor vehicle near flyover junctions between 11 PM and 2 AM."
    },
    {
      title: "Bengaluru East Officer Workload Piles",
      desc: "CID data logs highlight pending chargesheet submissions climbing by 14% due to forensic verification backlogs.",
      confidence: 86,
      severity: "Low",
      recommendation: "Provide administrative helpdesk shifts and automate preliminary draft reviews."
    }
  ];

  return (
    <div className="space-y-6 fade-in font-sans text-xs text-textgray">
      {/* Header */}
      <PageHeader 
        title="AI Crime Pattern Discovery" 
        subtitle="LLM RAG-generated correlation matrices, Repeat Offender cluster alerts, and station operational audits."
        breadcrumbs={[{ label: "Pattern Discovery" }]}
      />

      {/* Grid of Dynamic AI Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {insights.map((ins) => {
          const cfg = chartConfigs[ins.title] || { labels: ["M", "T", "W", "T", "F"], data: [2, 4, 6, 8, 10], color: "#2E86DE", bg: "rgba(46, 134, 222, 0.05)" };
          
          const plotData = {
            labels: cfg.labels,
            datasets: [{
              data: cfg.data,
              borderColor: cfg.color,
              backgroundColor: cfg.bg,
              fill: true,
              borderWidth: 1.5,
              tension: 0.35,
              pointRadius: 2
            }]
          };

          const plotOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              x: { grid: { display: false }, ticks: { font: { size: 8 } } },
              y: { border: { dash: [4, 4] }, grid: { color: "#f1f5f9" }, ticks: { font: { size: 8 } } }
            }
          };

          return (
            <Card 
              key={ins.id}
              title={ins.title}
              subtitle={`${ins.category} • Generated ${ins.generated_time}`}
              actions={
                <div className="flex items-center gap-1.5">
                  <Badge variant={ins.risk_level === "High" ? "danger" : "warning"}>
                    {ins.risk_level} Risk
                  </Badge>
                  <span className="font-bold text-primary bg-primary/5 px-2 py-0.5 border border-primary/10 rounded">
                    {ins.confidence}% Conf.
                  </span>
                </div>
              }
            >
              <div className="space-y-4">
                <p className="leading-relaxed text-slate-700">
                  {ins.description}
                </p>

                {/* Plot chart */}
                <div className="h-32 border border-slate-100 rounded-lg p-2 bg-slate-50/50">
                  <Line data={plotData} options={plotOptions} />
                </div>

                {/* Recommendation box */}
                <div className="bg-primary-lightest border border-primary/20 text-primary p-3 rounded-lg flex items-start gap-2">
                  <FiShield className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block uppercase text-[9px] tracking-wider font-bold">AI Recommended Action Directive:</strong>
                    <p className="mt-0.5 leading-snug">{ins.recommendation}</p>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Horizontal split observations */}
      <Card title="Station Audits & Workload Observation Logs" subtitle="Non-charting observations computed from textual FIR narratives.">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {staticObservations.map((obs, idx) => (
            <div key={idx} className="border border-slate-200 p-4 rounded-xl flex flex-col justify-between hover:shadow-card transition-all bg-slate-50/50">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-bold text-slate-800 text-xs">{obs.title}</h4>
                  <Badge variant={obs.severity === "High" ? "danger" : obs.severity === "Medium" ? "warning" : "success"}>
                    {obs.confidence}% Conf
                  </Badge>
                </div>
                <p className="leading-relaxed text-textgray text-[11px] mb-3">
                  {obs.desc}
                </p>
              </div>
              <div className="bg-white border border-slate-200 p-2.5 rounded-lg text-[10px] text-textgray italic border-l-2 border-l-primary">
                <strong>Directive:</strong> "{obs.recommendation}"
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
