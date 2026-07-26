import React, { useState } from "react";

// Common Components
import PageHeader from "../components/common/PageHeader";
import Card from "../components/common/Card";
import Badge from "../components/common/Badge";

// Icons
import { FiUsers, FiLink, FiCpu, FiUser, FiHome, FiFileText } from "react-icons/fi";

export default function NetworkAnalysis() {
  const [selectedNode, setSelectedNode] = useState(null);
  const [hoveredNode, setHoveredNode] = useState(null);

  // Seed coordinates and parameters for nodes
  const nodes = [
    { id: "case-1", label: "FIR-021/2026", type: "crime", x: 250, y: 150, details: "Whitefield Vehicle Theft Case", category: "Theft", station: "Whitefield PS" },
    { id: "case-2", label: "FIR-044/2026", type: "crime", x: 450, y: 180, details: "Mysuru Boulevard Purse Snatching", category: "Robbery", station: "Mysuru Palace Boulevard PS" },
    { id: "case-3", label: "FIR-098/2026", type: "crime", x: 350, y: 320, details: "Phishing Hack Scam", category: "Cyber Crime", station: "South CID Cell" },

    { id: "acc-1", label: "Vikram Gowda", type: "accused", x: 150, y: 100, details: "Age 34, History of repeat vehicle burglaries, Absconding.", role: "Prime Suspect", history: "4 prior offenses" },
    { id: "acc-2", label: "Mohammed Ali", type: "accused", x: 350, y: 80, details: "Age 28, Cyber logistics handler, Released on Bail.", role: "Co-conspirator", history: "1 prior offense" },
    { id: "acc-3", label: "Shiva Kumar", type: "accused", x: 550, y: 120, details: "Age 31, Robbery history, Arrested.", role: "Prime Suspect", history: "2 prior offenses" },
    { id: "acc-4", label: "Anand Raju", type: "accused", x: 350, y: 440, details: "Age 40, Money laundering facilitator, Absconding.", role: "Account Mule", history: "None" },

    { id: "vic-1", label: "Deepa M.", type: "victim", x: 180, y: 220, details: "Age 27, Vehicle owner.", role: "Complainant" },
    { id: "vic-2", label: "Aravind K.", type: "victim", x: 520, y: 260, details: "Age 45, Tourist.", role: "Victim" },
    { id: "vic-3", label: "Ramesh Rao", type: "victim", x: 220, y: 380, details: "Age 61, Retired Bank Staff.", role: "Victim" },

    { id: "st-1", label: "Whitefield PS", type: "station", x: 100, y: 280, details: "Bengaluru East Division", district: "Bengaluru Urban" },
    { id: "st-2", label: "Mysuru Palace PS", type: "station", x: 600, y: 320, details: "Heritage Boulevard Subdivision", district: "Mysuru" }
  ];

  // Links connecting the nodes
  const links = [
    { source: "acc-1", target: "case-1", type: "suspect_of" },
    { source: "vic-1", target: "case-1", type: "victim_of" },
    { source: "st-1", target: "case-1", type: "jurisdiction" },

    { source: "acc-3", target: "case-2", type: "suspect_of" },
    { source: "vic-2", target: "case-2", type: "victim_of" },
    { source: "st-2", target: "case-2", type: "jurisdiction" },

    { source: "acc-2", target: "case-3", type: "scammer" },
    { source: "acc-4", target: "case-3", type: "launderer" },
    { source: "vic-3", target: "case-3", type: "victim_of" },

    // Cross-link connections representing Repeat Offender networks!
    { source: "acc-1", target: "st-1", type: "history_at" },
    { source: "acc-2", target: "case-1", type: "vehicle_fencer" }
  ];

  const handleNodeClick = (node) => {
    setSelectedNode(node);
  };

  // Helper to determine active highlights
  const isLinked = (nodeId) => {
    if (!selectedNode && !hoveredNode) return true;
    const activeId = selectedNode?.id || hoveredNode?.id;
    if (nodeId === activeId) return true;
    return links.some(
      (l) =>
        (l.source === activeId && l.target === nodeId) ||
        (l.target === activeId && l.source === nodeId)
    );
  };

  return (
    <div className="space-y-6 fade-in font-sans text-xs text-textgray">
      {/* Header */}
      <PageHeader 
        title="Criminal Network Analysis Diagram" 
        subtitle="Graph visualizing relations between repeat offenders, victims, police divisions, and linked cases."
        breadcrumbs={[{ label: "Network Analysis" }]}
      />

      {/* Roster overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Side: SVG canvas */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-card flex flex-col justify-between h-[520px] relative overflow-hidden">
          <div className="flex justify-between items-center text-white border-b border-slate-800 pb-2 mb-2 z-10">
            <div className="flex items-center gap-1.5">
              <FiUsers className="h-4.5 w-4.5 text-primary" />
              <span className="font-bold">Entity Linkage Map</span>
            </div>
            <div className="text-[10px] text-slate-400">
              Clearance: **Level 2** • Interactive View
            </div>
          </div>

          {/* SVG Diagram Canvas */}
          <div className="flex-1 relative">
            <svg 
              className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
              viewBox="50 50 600 400"
              preserveAspectRatio="xMidYMid meet"
            >
              {/* Draw Link lines */}
              {links.map((link, idx) => {
                const sourceNode = nodes.find(n => n.id === link.source);
                const targetNode = nodes.find(n => n.id === link.target);
                if (!sourceNode || !targetNode) return null;

                const active = isLinked(link.source) && isLinked(link.target);

                return (
                  <line
                    key={idx}
                    x1={sourceNode.x}
                    y1={sourceNode.y}
                    x2={targetNode.x}
                    y2={targetNode.y}
                    stroke={active ? "#1F4E79" : "#334155"}
                    strokeWidth={active ? 1.8 : 0.8}
                    strokeDasharray={link.type === "vehicle_fencer" ? "4, 4" : "0"}
                    opacity={active ? 0.95 : 0.2}
                    className="transition-all duration-300"
                  />
                );
              })}

              {/* Draw Nodes */}
              {nodes.map((node) => {
                const active = isLinked(node.id);
                const isSelected = selectedNode?.id === node.id;
                
                // Color codes
                const color = 
                  node.type === "accused" ? "#EF4444" : // Red
                  node.type === "victim" ? "#3B82F6" :  // Blue
                  node.type === "station" ? "#94A3B8" : // Gray
                  "#10B981";                            // Green (Crime case)

                return (
                  <g 
                    key={node.id}
                    className="cursor-pointer select-none group"
                    onClick={() => handleNodeClick(node)}
                    onMouseEnter={() => setHoveredNode(node)}
                    onMouseLeave={() => setHoveredNode(null)}
                    opacity={active ? 1 : 0.25}
                  >
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isSelected ? 10 : 8}
                      fill={color}
                      stroke="#FFFFFF"
                      strokeWidth={isSelected ? 2.5 : 1.5}
                      className="transition-all duration-300 group-hover:scale-125"
                    />
                    <text
                      x={node.x}
                      y={node.y - 14}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="8.5"
                      fontWeight="bold"
                      className="drop-shadow pointer-events-none"
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Flow Legend */}
          <div className="border-t border-slate-800 pt-2.5 flex items-center justify-between text-[10px] text-slate-400 font-semibold z-10 bg-slate-900">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[#EF4444] inline-block"></span>
                <span>Accused</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[#3B82F6] inline-block"></span>
                <span>Victim</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[#10B981] inline-block"></span>
                <span>Linked Case</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[#94A3B8] inline-block"></span>
                <span>Station</span>
              </div>
            </div>
            <span>Double-click nodes to expand profiles</span>
          </div>
        </div>

        {/* Right Side: Detail Profile Card */}
        <div className="lg:col-span-4 flex">
          {selectedNode ? (
            <Card 
              title="Entity Information Dossier" 
              subtitle={`Details for ${selectedNode.label}`}
              className="w-full flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <span className="text-[10px] text-textlight font-mono font-bold">{selectedNode.id}</span>
                  <Badge variant={
                    selectedNode.type === "accused" ? "danger" : 
                    selectedNode.type === "victim" ? "info" : 
                    selectedNode.type === "station" ? "outline" : 
                    "success"
                  }>
                    {selectedNode.type.toUpperCase()}
                  </Badge>
                </div>

                <div className="space-y-3">
                  <div className="flex gap-2">
                    {selectedNode.type === "accused" && <FiUser className="h-5 w-5 text-status-red shrink-0 mt-0.5" />}
                    {selectedNode.type === "victim" && <FiUser className="h-5 w-5 text-status-blue shrink-0 mt-0.5" />}
                    {selectedNode.type === "station" && <FiHome className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />}
                    {selectedNode.type === "crime" && <FiFileText className="h-5 w-5 text-status-green shrink-0 mt-0.5" />}
                    
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm leading-tight">{selectedNode.label}</h4>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{selectedNode.details}</p>
                    </div>
                  </div>

                  {selectedNode.type === "accused" && (
                    <div className="bg-red-50 border border-red-100 rounded-lg p-2.5 text-[10px] text-slate-700">
                      <strong className="block text-status-red text-[9px] uppercase tracking-wider mb-0.5">Criminal Record:</strong>
                      Role: <strong>{selectedNode.role}</strong>
                      <br />
                      Priors: <strong>{selectedNode.history}</strong>
                    </div>
                  )}

                  {selectedNode.type === "crime" && (
                    <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-2.5 text-[10px] text-slate-700">
                      <strong className="block text-status-green text-[9px] uppercase tracking-wider mb-0.5">FIR Dossier Details:</strong>
                      Category: <strong>{selectedNode.category}</strong>
                      <br />
                      Station: <strong>{selectedNode.station}</strong>
                    </div>
                  )}

                  {selectedNode.type === "station" && (
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-[10px] text-slate-700">
                      District Unit: <strong>{selectedNode.district}</strong>
                    </div>
                  )}
                </div>

                <div className="border-t border-slate-100 pt-3">
                  <h5 className="font-bold text-slate-700 text-[10px] uppercase mb-1.5">Direct Connections:</h5>
                  <div className="space-y-1.5">
                    {links
                      .filter(l => l.source === selectedNode.id || l.target === selectedNode.id)
                      .map((l, idx) => {
                        const targetId = l.source === selectedNode.id ? l.target : l.source;
                        const targetNode = nodes.find(n => n.id === targetId);
                        
                        return (
                          <div key={idx} className="flex justify-between items-center p-2 bg-slate-50 border border-slate-150 rounded-lg hover:border-slate-300">
                            <span className="font-semibold text-slate-800">{targetNode?.label}</span>
                            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{l.type.replace("_", " ")}</span>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3.5 border-t border-slate-100 text-center">
                <span className="text-[9px] text-slate-400 font-semibold tracking-widest uppercase">KSP INTEL SECURE RECORD</span>
              </div>
            </Card>
          ) : (
            <div className="w-full border border-dashed border-slate-200 rounded-xl flex items-center justify-center p-6 text-center text-slate-400 font-semibold space-y-2 bg-slate-50/50 flex-col">
              <FiLink className="h-10 w-10 text-slate-300 animate-bounce" />
              <div>
                <h4 className="font-bold text-slate-800 text-xs">No Node Selected</h4>
                <p className="text-[10px] text-textlight mt-0.5">Click any circle in the relationship network to load its linkages.</p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
