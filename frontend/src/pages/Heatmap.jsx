import React, { useEffect, useState } from "react";
import { getHeatmapPoints } from "../services/firService";

// Common Components
import PageHeader from "../components/common/PageHeader";
import Card from "../components/common/Card";
import FilterPanel from "../components/common/FilterPanel";
import Loader from "../components/common/Loader";
import MapView from "../components/heatmap/MapView";

// Icons
import { FiLayers, FiRadio, FiAlertTriangle, FiCheckCircle } from "react-icons/fi";

const DISTRICT_COORDS = {
  "Bengaluru Urban": { center: [12.9716, 77.5946], zoom: 11 },
  "Mysuru": { center: [12.2958, 76.6394], zoom: 11 },
  "Dakshina Kannada": { center: [12.9141, 74.8560], zoom: 11 },
  "Dharwad": { center: [15.3647, 75.1240], zoom: 11 },
  "Belagavi": { center: [15.8497, 74.4977], zoom: 11 },
  "Kalaburagi": { center: [17.3291, 76.8343], zoom: 11 },
  "Shivamogga": { center: [13.9299, 75.5681], zoom: 11 },
  "Tumakuru": { center: [13.3379, 77.1173], zoom: 11 }
};

export default function Heatmap() {
  const [loading, setLoading] = useState(true);
  const [points, setPoints] = useState([]);
  const [mapMode, setMapMode] = useState("markers"); // "markers" | "heatmap"
  
  const [filters, setFilters] = useState({
    district: "All",
    category: "All",
    gravity: "All",
    status: "All",
    startDate: "",
    endDate: "",
  });

  const [mapCenter, setMapCenter] = useState([14.5, 75.7]);
  const [mapZoom, setMapZoom] = useState(7);

  const loadPoints = async () => {
    setLoading(true);
    try {
      const pts = await getHeatmapPoints(filters);
      setPoints(pts);

      if (filters.district && DISTRICT_COORDS[filters.district]) {
        const config = DISTRICT_COORDS[filters.district];
        setMapCenter(config.center);
        setMapZoom(config.zoom);
      } else {
        setMapCenter([14.5, 75.7]);
        setMapZoom(7);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPoints();
  }, [filters]);

  const heinousCount = points.filter(p => p.gravity === "Heinous").length;
  const nonHeinousCount = points.filter(p => p.gravity === "Non-Heinous").length;

  return (
    <div className="space-y-6 fade-in font-sans">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <PageHeader 
          title="Geographical Hotspot Workspace" 
          subtitle="Interactive GIS dashboard mapping spatial densities, crime occurrences, and patrol perimeters."
          breadcrumbs={[{ label: "Heatmap" }]}
        />

        {/* Map Mode Selection */}
        <div className="flex items-center bg-white border border-slate-200 p-1 rounded-lg shadow-sm shrink-0 self-start sm:self-center">
          <button
            onClick={() => setMapMode("markers")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              mapMode === "markers"
                ? "bg-primary text-white"
                : "text-textgray hover:text-slate-800"
            }`}
          >
            <FiRadio className="h-3.5 w-3.5" />
            <span>Incident Markers</span>
          </button>
          <button
            onClick={() => setMapMode("heatmap")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              mapMode === "heatmap"
                ? "bg-primary text-white"
                : "text-textgray hover:text-slate-800"
            }`}
          >
            <FiLayers className="h-3.5 w-3.5" />
            <span>Hotspot Heatmap</span>
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      <FilterPanel filters={filters} onFilterChange={setFilters} />

      {/* Map Content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="lg:col-span-3 h-[500px] p-2 relative overflow-hidden flex flex-col justify-between">
          {loading ? (
            <Loader text="Assembling spatial coordinates..." />
          ) : (
            <MapView points={points} mode={mapMode} center={mapCenter} zoom={mapZoom} />
          )}
        </Card>

        {/* Sidebar Info Summary */}
        <div className="space-y-4">
          <Card title="Spatial Query metrics" subtitle="Telemetry summary of plotted locations.">
            <div className="space-y-3.5 text-xs text-textgray">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <span>Mapped Cases</span>
                <strong className="text-slate-800 text-[13px]">{points.length}</strong>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#EF4444]"></span>
                  Heinous Cases
                </span>
                <strong className="text-status-red text-[13px]">{heinousCount}</strong>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#2E86DE]"></span>
                  Non-Heinous Cases
                </span>
                <strong className="text-accent text-[13px]">{nonHeinousCount}</strong>
              </div>
              <div className="flex justify-between items-center">
                <span>Active Target</span>
                <strong className="text-slate-800 font-bold truncate max-w-[120px]">
                  {filters.district === "All" ? "All Karnataka" : filters.district}
                </strong>
              </div>
            </div>
          </Card>

          <Card title="Model Insights" className="bg-primary-lightest border border-primary/20 text-xs">
            <div className="flex gap-2.5 text-primary">
              <FiAlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold mb-1">Spatial Clump Analytics</h4>
                <p className="leading-relaxed text-[11px] text-textgray">
                  Regions showing high overlays of multiple Heinous crime files are flagged as Critical hotspots. Beat units are scheduled to increase patrols in these sectors.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
