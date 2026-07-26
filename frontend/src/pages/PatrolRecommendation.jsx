import React, { useEffect, useState } from "react";
import { getPatrolRecommendations, dispatchPatrol } from "../services/recommendationService";

// Common Components
import PageHeader from "../components/common/PageHeader";
import StatCard from "../components/common/StatCard";
import Card from "../components/common/Card";
import Badge from "../components/common/Badge";
import Loader from "../components/common/Loader";
import Button from "../components/common/Button";

// Icons
import { FiClock, FiUsers, FiSend, FiCheckCircle, FiCompass, FiShield } from "react-icons/fi";

// Leaflet Map Components
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

// Recenter Map Helper
function MapRecenter({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, zoom, { animate: true, duration: 1 });
    }
  }, [center, zoom, map]);
  return null;
}

export default function PatrolRecommendation() {
  const [loading, setLoading] = useState(true);
  const [recommendations, setRecommendations] = useState([]);
  const [mapCenter, setMapCenter] = useState([14.5, 75.7]);
  const [mapZoom, setMapZoom] = useState(7);

  const loadRecommendations = async () => {
    try {
      const data = await getPatrolRecommendations();
      setRecommendations(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecommendations();
  }, []);

  const handleDispatch = async (id) => {
    try {
      await dispatchPatrol(id);
      // Reload list
      const updated = await getPatrolRecommendations();
      setRecommendations(updated);
    } catch (e) {
      console.error(e);
    }
  };

  const handleFocusLocation = (lat, lng) => {
    setMapCenter([lat, lng]);
    setMapZoom(12);
  };

  if (loading) {
    return <Loader text="Computing AI Patrol Routes..." />;
  }

  const highPriorityCount = recommendations.filter(r => r.priority === "High").length;
  const totalOfficers = recommendations.reduce((sum, r) => sum + r.officers_required, 0);

  return (
    <div className="space-y-6 fade-in font-sans text-xs text-textgray">
      {/* Header */}
      <PageHeader 
        title="AI Patrol Dispatch & Recommendations" 
        subtitle="Roster recommendations matching predicted hotspots, recommended squad sizes, and patrol shifts."
        breadcrumbs={[{ label: "Patrol Dispatch" }]}
      />

      {/* Stats summary banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          label="Total Recommended Beats"
          value={`${recommendations.length} Sectors`}
          icon={FiCompass}
          subtext="Model generated shifts"
          tone="info"
        />
        <StatCard
          label="High Priority Zones"
          value={`${highPriorityCount} Sectors`}
          icon={FiShield}
          subtext="Immediate beats required"
          tone="danger"
        />
        <StatCard
          label="Total Officers Required"
          value={`${totalOfficers} Officers`}
          icon={FiUsers}
          subtext="CID staff deployment capacity"
          tone="success"
        />
        <StatCard
          label="Average Model Reliability"
          value="91% Precision"
          icon={FiCheckCircle}
          subtext="Historical dispatch hitrate"
          tone="info"
        />
      </div>

      {/* Main split grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Side: Recommendation cards */}
        <div className="lg:col-span-5 space-y-4 max-h-[580px] overflow-y-auto pr-1">
          {recommendations.map((patrol) => (
            <div 
              key={patrol.id}
              onClick={() => handleFocusLocation(patrol.lat, patrol.lng)}
              className={`bg-white border cursor-pointer border-slate-200 shadow-card rounded-xl p-4.5 flex flex-col justify-between transition-all hover:shadow-soft border-l-4 duration-200 ${
                patrol.dispatched ? "border-l-status-green bg-emerald-50/5" :
                patrol.priority === "High" ? "border-l-status-red" :
                "border-l-status-amber"
              }`}
            >
              <div>
                <div className="flex justify-between items-start mb-1.5">
                  <div>
                    <span className="text-[10px] text-textlight font-bold font-mono tracking-wider">{patrol.id}</span>
                    <h3 className="font-bold text-slate-800 text-[14px] leading-tight mt-0.5">{patrol.area}</h3>
                    <span className="text-[10px] text-textlight block mt-0.5">{patrol.district}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="font-bold text-primary bg-primary/5 px-1.5 py-0.5 border border-primary/10 rounded text-[9px]">
                      {patrol.confidence}% Conf.
                    </span>
                    <Badge variant={patrol.priority === "High" ? "danger" : "warning"}>
                      {patrol.priority}
                    </Badge>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 py-2 border-y border-slate-100 my-2.5 text-[10px] bg-slate-50 p-2 rounded-lg">
                  <div className="flex items-center gap-1.5 text-textgray">
                    <FiClock className="h-4 w-4 text-slate-400" />
                    <div>
                      <div className="text-[9px] uppercase font-bold text-textlight">Shift Frame</div>
                      <strong className="text-slate-800 font-semibold">{patrol.recommended_time}</strong>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-textgray">
                    <FiUsers className="h-4 w-4 text-slate-400" />
                    <div>
                      <div className="text-[9px] uppercase font-bold text-textlight">Staff Size</div>
                      <strong className="text-slate-800 font-semibold">{patrol.officers_required} Officers</strong>
                    </div>
                  </div>
                </div>

                <div className="space-y-0.5 leading-normal mt-2">
                  <span className="font-bold text-slate-700 text-[9px] uppercase tracking-wider block">AI Rationale:</span>
                  <p className="italic text-slate-600 font-medium">
                    "{patrol.reason}"
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-3.5 pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[9px] text-textlight font-semibold">
                  Target: <strong>{patrol.crime_type}</strong>
                </span>

                {patrol.dispatched ? (
                  <span className="flex items-center gap-1 font-bold text-status-green">
                    <FiCheckCircle className="h-4.5 w-4.5" />
                    Deployed
                  </span>
                ) : (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDispatch(patrol.id);
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 bg-primary text-white font-bold rounded-lg hover:bg-primary-dark transition-colors shadow-sm cursor-pointer"
                  >
                    <FiSend className="h-3 w-3" />
                    <span>Dispatch Roster</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Right Side: Interactive Leaflet map container */}
        <div className="lg:col-span-7 h-[580px] border border-slate-200 shadow-card rounded-xl overflow-hidden relative">
          <MapContainer 
            center={mapCenter} 
            zoom={mapZoom} 
            scrollWheelZoom={true}
            style={{ width: "100%", height: "100%" }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            <MapRecenter center={mapCenter} zoom={mapZoom} />

            {recommendations.map((patrol) => {
              // Custom priority coloring for Leaflet circle markers
              const color = patrol.priority === "High" ? "#EF4444" : 
                            patrol.priority === "Medium" ? "#F59E0B" : 
                            "#2E86DE";

              return (
                <CircleMarker
                  key={patrol.id}
                  center={[patrol.lat, patrol.lng]}
                  radius={12}
                  pathOptions={{
                    fillColor: color,
                    fillOpacity: 0.75,
                    color: "#FFFFFF",
                    weight: 2
                  }}
                >
                  <Popup>
                    <div className="p-1.5 max-w-xs text-[11px] font-sans text-textgray space-y-1.5">
                      <div className="flex justify-between items-center border-b border-slate-100 pb-1 mb-1 font-bold text-slate-800">
                        <span className="text-primary">{patrol.id}</span>
                        <span className={`px-1.5 py-0.2 rounded text-[8px] text-white uppercase ${
                          patrol.priority === "High" ? "bg-status-red" : "bg-status-amber"
                        }`}>
                          {patrol.priority} Priority
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        <div>Location: <strong className="text-slate-800">{patrol.area}</strong></div>
                        <div>Target Type: <strong className="text-slate-800">{patrol.crime_type}</strong></div>
                        <div>Shift Time: <strong className="text-slate-800">{patrol.recommended_time}</strong></div>
                        <div>Staff Deployed: <strong className="text-slate-800">{patrol.officers_required} Officers</strong></div>
                        <div className="italic border-t border-slate-50 pt-1 mt-1 leading-snug">"{patrol.reason}"</div>
                      </div>
                      
                      {patrol.dispatched ? (
                        <div className="text-center font-bold text-status-green mt-1 flex items-center justify-center gap-0.5 bg-emerald-50 py-1 rounded">
                          <FiCheckCircle className="h-3.5 w-3.5" />
                          <span>Roster Deployed</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleDispatch(patrol.id)}
                          className="w-full mt-1.5 py-1.5 bg-primary text-white text-center font-bold rounded hover:bg-primary-dark transition-colors"
                        >
                          Dispatch Units
                        </button>
                      )}
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>

          {/* Floating Map Legend */}
          <div className="absolute bottom-4 right-4 bg-white/95 p-3 border border-slate-200 shadow-soft rounded-lg text-xs z-[1000] font-sans space-y-1.5">
            <h5 className="font-bold text-slate-800 mb-1 border-b border-slate-100 pb-1 uppercase tracking-wider text-[9px]">Priority Index</h5>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#EF4444] border border-white inline-block"></span>
              <span>High Priority Beat (Red)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#F59E0B] border border-white inline-block"></span>
              <span>Medium Priority Beat (Amber)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#2E86DE] border border-white inline-block"></span>
              <span>Low Priority Beat (Blue)</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
