import React, { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, Circle, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

// Recenter helper component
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
  points = [], 
  center = [14.5, 75.7], 
  zoom = 7, 
  mode = "markers" 
}) {
  
  // Clustered high density coordinates mapping
  const regionalClusters = [
    { name: "Bengaluru Urban Region", lat: 12.9716, lng: 77.5946, radius: 25000, risk: "CRITICAL DENSITY", cases: 420 },
    { name: "Mysuru Division", lat: 12.2958, lng: 76.6394, radius: 18000, risk: "MODERATE DENSITY", cases: 152 },
    { name: "Dakshina Kannada Region", lat: 12.9141, lng: 74.8560, radius: 22000, risk: "CRITICAL DENSITY", cases: 218 },
    { name: "Dharwad Subdivision", lat: 15.3647, lng: 75.1240, radius: 17000, risk: "MODERATE DENSITY", cases: 135 },
    { name: "Belagavi Division", lat: 15.8497, lng: 74.4977, radius: 15000, risk: "LOW DENSITY", cases: 85 },
    { name: "Kalaburagi District Hub", lat: 17.3291, lng: 76.8343, radius: 20000, risk: "CRITICAL DENSITY", cases: 198 },
    { name: "Shivamogga Subdivision", lat: 13.9299, lng: 75.5681, radius: 14000, risk: "MODERATE DENSITY", cases: 90 },
    { name: "Tumakuru Corridor", lat: 13.3379, lng: 77.1173, radius: 16000, risk: "CRITICAL DENSITY", cases: 112 }
  ];

  return (
    <div className="w-full h-full relative" style={{ minHeight: "440px" }}>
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

        {/* Heatmap Overlay */}
        {mode === "heatmap" && 
          regionalClusters.map((c, idx) => (
            <React.Fragment key={idx}>
              {/* Outer halo */}
              <Circle
                center={[c.lat, c.lng]}
                radius={c.radius}
                pathOptions={{
                  fillColor: c.cases > 180 ? "#EF4444" : "#F59E0B",
                  fillOpacity: 0.15,
                  color: "transparent"
                }}
              />
              {/* Inner focus core */}
              <Circle
                center={[c.lat, c.lng]}
                radius={c.radius / 2.5}
                pathOptions={{
                  fillColor: c.cases > 180 ? "#EF4444" : "#F59E0B",
                  fillOpacity: 0.35,
                  color: c.cases > 180 ? "#EF4444" : "#F59E0B",
                  weight: 1
                }}
              >
                <Popup>
                  <div className="text-xs font-sans">
                    <h4 className="font-bold text-slate-800">{c.name}</h4>
                    <p className="text-red-600 font-bold my-0.5">{c.risk}</p>
                    <p className="text-slate-500">Incident Velocity: <strong>{c.cases} crimes/sq km</strong></p>
                  </div>
                </Popup>
              </Circle>
            </React.Fragment>
          ))
        }

        {/* Markers Mode */}
        {mode === "markers" && 
          points.map((p) => (
            <CircleMarker
              key={p.id}
              center={[p.lat, p.lng]}
              radius={p.gravity === "Heinous" ? 7 : 5}
              pathOptions={{
                fillColor: p.gravity === "Heinous" ? "#EF4444" : "#2E86DE",
                fillOpacity: 0.8,
                color: "#FFFFFF",
                weight: 1.5
              }}
            >
              <Popup>
                <div className="p-1.5 max-w-xs text-[11px] font-sans text-textgray space-y-1">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-1.5 mb-1.5 font-bold text-slate-800">
                    <span className="text-primary">{p.crimeNo}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[8px] text-white uppercase ${
                      p.status === "Open" ? "bg-status-red" : 
                      p.status === "Closed" ? "bg-status-green" : 
                      "bg-status-amber"
                    }`}>
                      {p.status}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <div>Category: <strong className="text-slate-800">{p.category}</strong></div>
                    <div>Station: <strong className="text-slate-800">{p.station}</strong></div>
                    <div>District: <strong className="text-slate-800">{p.district}</strong></div>
                    <div>Officer: <strong className="text-slate-800">{p.officer}</strong></div>
                    <div>Registered: <strong className="text-slate-800">{p.date}</strong></div>
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          ))
        }
      </MapContainer>

      {/* Floating Legend */}
      <div className="absolute bottom-4 right-4 bg-white/95 p-3 border border-slate-200 shadow-soft rounded-lg text-xs z-[1000] font-sans">
        <h5 className="font-bold text-slate-800 mb-2">Operational Legend</h5>
        {mode === "markers" ? (
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#EF4444] border border-white inline-block"></span>
              <span className="text-textgray">Heinous Offence (e.g., Assault, Murder)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#2E86DE] border border-white inline-block"></span>
              <span className="text-textgray">Non-Heinous Offence (e.g., Theft, Fraud)</span>
            </div>
          </div>
        ) : (
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#EF4444] opacity-75 inline-block"></span>
              <span className="text-textgray">Critical Hotspot (&gt; 180 Crimes)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#F59E0B] opacity-75 inline-block"></span>
              <span className="text-textgray">Medium Density (100–180 Crimes)</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
