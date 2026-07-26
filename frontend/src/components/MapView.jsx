import React, { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, Circle, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

// Helper component to center/zoom map programmatically when filters change
function MapRecenter({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, zoom, { animate: true, duration: 1 });
    }
  }, [center, zoom, map]);
  return null;
}

export default function MapView({ 
  crimes = [], 
  center = [14.5, 75.7], // Center of Karnataka
  zoom = 7,
  mode = "markers" // "markers" | "heatmap"
}) {
  
  // High-Risk District clusters for the Heatmap Overlay
  const karnatakaClusters = [
    { name: "Bengaluru Urban", lat: 12.9716, lng: 77.5946, radius: 25000, risk: "High Risk Area (Theft/Cyber Hub)", crimes: 420 },
    { name: "Mysuru", lat: 12.2958, lng: 76.6394, radius: 18000, risk: "Medium Risk Area (Burglary Spike)", crimes: 152 },
    { name: "Dakshina Kannada", lat: 12.9141, lng: 74.8560, radius: 22000, risk: "High Risk Area (Coastal/Narcotics)", crimes: 218 },
    { name: "Dharwad", lat: 15.3647, lng: 75.1240, radius: 17000, risk: "Medium Risk Area (Assault Hub)", crimes: 135 },
    { name: "Belagavi", lat: 15.8497, lng: 74.4977, radius: 15000, risk: "Low Risk Area (Domestic Disputes)", crimes: 85 },
    { name: "Kalaburagi", lat: 17.3291, lng: 76.8343, radius: 20000, risk: "High Risk Area (Robbery Hotspot)", crimes: 198 },
    { name: "Shivamogga", lat: 13.9299, lng: 75.5681, radius: 14000, risk: "Medium Risk Area (Property Theft)", crimes: 90 },
    { name: "Tumakuru", lat: 13.3379, lng: 77.1173, radius: 16000, risk: "High Risk Area (Vehicle Theft Corridor)", crimes: 112 }
  ];

  // Map status colors to hex code
  const getStatusColor = (status) => {
    if (status === "Open" || status === "Under Investigation") return "#EF4444"; // high risk red
    if (status === "Pending Trial") return "#F59E0B"; // warning orange
    return "#10B981"; // success green
  };

  return (
    <div className="w-full h-full relative" style={{ minHeight: "450px" }}>
      <MapContainer 
        center={center} 
        zoom={zoom} 
        scrollWheelZoom={true}
        style={{ width: "100%", height: "100%", borderRadius: "10px" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapRecenter center={center} zoom={zoom} />

        {/* Heatmap/Hotspot Cluster Circle Overlay */}
        {mode === "heatmap" && (
          <>
            {karnatakaClusters.map((cluster, idx) => (
              <React.Fragment key={idx}>
                {/* Outer halo */}
                <Circle
                  center={[cluster.lat, cluster.lng]}
                  radius={cluster.radius}
                  pathOptions={{ 
                    fillColor: cluster.crimes > 180 ? "#EF4444" : "#F59E0B", 
                    fillOpacity: 0.15, 
                    color: "transparent" 
                  }}
                />
                {/* Core zone */}
                <Circle
                  center={[cluster.lat, cluster.lng]}
                  radius={cluster.radius / 2.5}
                  pathOptions={{ 
                    fillColor: cluster.crimes > 180 ? "#EF4444" : "#F59E0B", 
                    fillOpacity: 0.35, 
                    color: cluster.crimes > 180 ? "#EF4444" : "#F59E0B",
                    weight: 1
                  }}
                >
                  <Popup>
                    <div className="text-xs">
                      <h4 className="font-bold text-slate-800">{cluster.name} Region</h4>
                      <p className="text-red-600 font-semibold my-0.5">{cluster.risk}</p>
                      <p className="text-slate-500">Incident Density: <strong>{cluster.crimes} crimes/sq km</strong></p>
                    </div>
                  </Popup>
                </Circle>
              </React.Fragment>
            ))}
          </>
        )}

        {/* Standard Markers Mode (plots actual case records) */}
        {mode === "markers" && 
          crimes
            .filter(c => c.Latitude && c.Longitude)
            .map((crime) => (
              <CircleMarker
                key={crime.CaseMasterID}
                center={[crime.Latitude, crime.Longitude]}
                radius={crime.GravityOffence === "Heinous" ? 7 : 5}
                pathOptions={{
                  fillColor: crime.GravityOffence === "Heinous" ? "#EF4444" : "#2563EB",
                  fillOpacity: 0.8,
                  color: "#FFFFFF",
                  weight: 1.5,
                }}
              >
                <Popup>
                  <div className="p-1 max-w-xs text-xs font-sans">
                    <div className="flex justify-between items-center gap-2 mb-1.5 pb-1 border-b border-slate-100">
                      <span className="font-bold text-slate-800">{crime.CrimeNo}</span>
                      <span 
                        className="px-1.5 py-0.5 rounded-full text-[9px] font-semibold text-white uppercase"
                        style={{ backgroundColor: getStatusColor(crime.CaseStatus) }}
                      >
                        {crime.CaseStatus}
                      </span>
                    </div>
                    
                    <div className="space-y-1 text-[11px] text-textgray">
                      <div>
                        <strong>Category:</strong> {crime.CrimeMajorHead} ({crime.CrimeMinorHead})
                      </div>
                      <div>
                        <strong>Date:</strong> {crime.CrimeRegisteredDate}
                      </div>
                      <div>
                        <strong>Station:</strong> {crime.PoliceStation.Name}, {crime.District}
                      </div>
                      <div>
                        <strong>Gravity:</strong>{" "}
                        <span className={`font-semibold ${crime.GravityOffence === "Heinous" ? "text-status-red" : "text-status-blue"}`}>
                          {crime.GravityOffence}
                        </span>
                      </div>
                      <div className="mt-1.5 pt-1.5 border-t border-slate-100 text-[10px] text-slate-500 italic">
                        "{crime.BriefFacts}"
                      </div>
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            ))
        }
      </MapContainer>

      {/* Floating Legend */}
      <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm p-3 border border-slate-200 shadow-soft rounded-lg text-xs z-[1000] font-sans">
        <h5 className="font-bold text-slate-800 mb-2">Map Legend</h5>
        {mode === "markers" ? (
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#EF4444] border border-white inline-block"></span>
              <span className="text-textgray">Heinous Offence (e.g., Murder, Robbery)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#2563EB] border border-white inline-block"></span>
              <span className="text-textgray">Non-Heinous Offence (e.g., Theft, Burglary)</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-2 italic pt-1 border-t border-slate-100">
              * Click points to view brief FIR case details
            </div>
          </div>
        ) : (
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#EF4444] opacity-70 inline-block"></span>
              <span className="text-textgray">Critical Density Zone (&gt; 180 Crimes)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#F59E0B] opacity-70 inline-block"></span>
              <span className="text-textgray">Cautionary Zone (100–180 Crimes)</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
