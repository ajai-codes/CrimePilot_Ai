import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";

const THEME_COLORS = [
  "#1E3A8A", // Navy Blue
  "#2563EB", // Blue
  "#10B981", // Success Green
  "#F59E0B", // Warning Orange
  "#EF4444", // Danger Red
  "#8B5CF6", // Purple
  "#EC4899", // Pink
  "#06B6D4", // Cyan
  "#14B8A6", // Teal
  "#64748B", // Slate
];

// Custom styled tooltip
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-slate-200 p-2.5 shadow-soft rounded-lg text-xs">
        <p className="font-semibold text-slate-700 mb-1">{label}</p>
        {payload.map((p, i) => (
          <div key={i} className="flex items-center gap-2 text-textgray">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color || p.fill }}></span>
            <span>{p.name}: <strong className="text-slate-800">{p.value}</strong></span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

// 1. Line Chart: Monthly Incident Trend
export function MonthlyTrendLineChart({ data = [] }) {
  return (
    <div className="w-100 h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
          <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey="count"
            name="FIR Registrations"
            stroke="#1E3A8A"
            strokeWidth={2.5}
            activeDot={{ r: 6 }}
            dot={{ r: 3, strokeWidth: 1 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

// 2. Bar Chart: District Crime Count
export function DistrictBarChart({ data = [] }) {
  // Sort or slice top 10 if too many
  const displayData = data.slice(0, 10);
  
  return (
    <div className="w-100 h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={displayData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="district" stroke="#94a3b8" fontSize={10} tickLine={false} />
          <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="count" name="FIR Count" fill="#2563EB" radius={[4, 4, 0, 0]} barSize={28}>
            {displayData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={index === 0 ? "#1E3A8A" : "#2563EB"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// 3. Pie Chart: Crime Distribution
export function CrimeDistributionPieChart({ data = [] }) {
  // Take top 6 categories, group rest in Other
  let displayData = [...data].sort((a, b) => b.count - a.count);
  if (displayData.length > 6) {
    const top = displayData.slice(0, 5);
    const otherCount = displayData.slice(5).reduce((acc, curr) => acc + curr.count, 0);
    displayData = [...top, { category: "Other Categories", count: otherCount }];
  }

  return (
    <div className="w-100 h-64 flex flex-col sm:flex-row items-center justify-center">
      <div className="w-full sm:w-1/2 h-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={displayData}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={75}
              paddingAngle={3}
              dataKey="count"
              nameKey="category"
            >
              {displayData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={THEME_COLORS[index % THEME_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="w-full sm:w-1/2 flex flex-col justify-center gap-1.5 px-4 text-xs">
        {displayData.map((d, i) => (
          <div key={i} className="flex items-center justify-between text-textgray">
            <div className="flex items-center gap-1.5 truncate">
              <span className="h-2.5 w-2.5 rounded-sm shrink-0" style={{ backgroundColor: THEME_COLORS[i % THEME_COLORS.length] }}></span>
              <span className="truncate">{d.category}</span>
            </div>
            <span className="font-semibold text-slate-800">{d.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// 4. Area Chart: Prediction Trend (Next Week Forecast)
export function PredictionTrendAreaChart({ data = [] }) {
  return (
    <div className="w-100 h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#EF4444" stopOpacity={0.2}/>
              <stop offset="95%" stopColor="#EF4444" stopOpacity={0.0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
          <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="predicted_count"
            name="Expected Crimes"
            stroke="#EF4444"
            fillOpacity={1}
            fill="url(#colorCount)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// 5. Donut Chart: Case Status Distribution
export function CaseStatusDonutChart({ data = [] }) {
  const statusColors = {
    "Open": "#EF4444",               // Red for open risk
    "Under Investigation": "#F59E0B", // Orange warning
    "Chargesheet Filed": "#2563EB",   // Blue Info
    "Closed": "#10B981",              // Green Success
    "Pending Trial": "#8B5CF6",       // Purple
  };

  return (
    <div className="w-100 h-64 flex flex-col sm:flex-row items-center justify-center">
      <div className="w-full sm:w-1/2 h-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={75}
              paddingAngle={2}
              dataKey="count"
              nameKey="status"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={statusColors[entry.status] || THEME_COLORS[index % THEME_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="w-full sm:w-1/2 flex flex-col justify-center gap-2 px-4 text-xs">
        {data.map((d, i) => (
          <div key={i} className="flex items-center justify-between text-textgray">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: statusColors[d.status] || THEME_COLORS[i % THEME_COLORS.length] }}></span>
              <span>{d.status}</span>
            </div>
            <span className="font-semibold text-slate-800">{d.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
