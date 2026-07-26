import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getFIRDetails } from "../services/firService";

// Common Components
import PageHeader from "../components/common/PageHeader";
import Card from "../components/common/Card";
import Loader from "../components/common/Loader";
import Badge from "../components/common/Badge";
import StatusChip from "../components/common/StatusChip";
import Button from "../components/common/Button";

import { 
  FiFileText, 
  FiCalendar, 
  FiUser, 
  FiMapPin, 
  FiArrowLeft,
  FiUserCheck,
  FiFileMinus,
  FiChevronDown,
  FiChevronUp,
  FiBookOpen,
  FiActivity,
  FiCompass
} from "react-icons/fi";

// Leaflet Map Components
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export default function FIRDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [fir, setFir] = useState(null);

  // Expandable sections toggler
  const [expanded, setExpanded] = useState({
    summary: true,
    personnel: true,
    legal: true,
    timeline: true,
    map: true
  });

  const toggleSection = (sec) => {
    setExpanded(prev => ({ ...prev, [sec]: !prev[sec] }));
  };

  useEffect(() => {
    getFIRDetails(id)
      .then((data) => {
        setFir(data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <Loader text="Loading dossier records..." />;
  }

  if (!fir) {
    return (
      <div className="space-y-6 fade-in font-sans">
        <PageHeader title="FIR Case Dossier" breadcrumbs={[{ label: "Search", to: "/fir-search" }, { label: "Details" }]} />
        <Card>
          <div className="text-center py-12 space-y-4">
            <FiFileMinus className="h-12 w-12 text-slate-300 mx-auto" />
            <div>
              <h3 className="font-bold text-slate-800 text-sm">FIR Record Not Found</h3>
              <p className="text-xs text-textgray mt-1">The requested CaseMaster identifier does not exist inside our active database.</p>
            </div>
            <Button variant="outline" onClick={() => navigate("/fir-search")}>
              Return to Database Search
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // Dynamic Case Timeline Events
  const timelineEvents = [
    { title: "Incident Occurred", desc: `Crime committed between ${fir.IncidentFromDate} and ${fir.IncidentToDate}`, date: fir.IncidentFromDate.split(" ")[0], done: true },
    { title: "FIR Registered", desc: `Official complaint filed and Case No ${fir.CaseNo} generated.`, date: fir.CrimeRegisteredDate, done: true },
    { title: "Officer Assigned", desc: `${fir.PoliceOfficer.Designation} ${fir.PoliceOfficer.Name} (ID: ${fir.PolicePersonID}) assigned as chief investigator.`, date: fir.CrimeRegisteredDate, done: true }
  ];

  if (fir.ChargesheetDetails) {
    timelineEvents.push({
      title: "Chargesheet Submitted",
      desc: `Chargesheet No: ${fir.ChargesheetDetails.ChargesheetNo} filed by ${fir.ChargesheetDetails.FiledByOfficer} in court.`,
      date: fir.ChargesheetDetails.FiledDate,
      done: true
    });
  }

  if (fir.CaseStatus === "Closed") {
    timelineEvents.push({
      title: "Case Disposed / Closed",
      desc: "Final action report filed and records closed in CID central server.",
      date: fir.ChargesheetDetails ? fir.ChargesheetDetails.FiledDate : fir.CrimeRegisteredDate,
      done: true
    });
  } else {
    timelineEvents.push({
      title: "Current Status",
      desc: `Case currently tagged as: ${fir.CaseStatus}. Investigation ongoing.`,
      date: "Active",
      done: false
    });
  }

  // Status timeline steps progress tracking
  const steps = [
    { name: "FIR Registered", done: true },
    { name: "Under Investigation", done: ["Under Investigation", "Chargesheet Filed", "Pending Trial", "Closed"].includes(fir.CaseStatus) },
    { name: "Chargesheet Filed", done: ["Chargesheet Filed", "Pending Trial", "Closed"].includes(fir.CaseStatus) },
    { name: "Court Trial", done: ["Pending Trial", "Closed"].includes(fir.CaseStatus) },
    { name: "Disposed / Closed", done: fir.CaseStatus === "Closed" }
  ];

  return (
    <div className="space-y-6 fade-in font-sans text-xs text-textgray">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <PageHeader 
          title={`FIR Case Dossier: ${fir.CrimeNo}`} 
          subtitle={`Inspect legal filings and operational telemetry parameters for Case No: ${fir.CaseNo}.`}
          breadcrumbs={[{ label: "Search", to: "/fir-search" }, { label: fir.CrimeNo }]}
        />
        <Button
          variant="outline"
          onClick={() => navigate("/fir-search")}
          icon={FiArrowLeft}
          className="self-start sm:self-center"
        >
          Back to Search
        </Button>
      </div>

      {/* Meta grid summary banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-white border border-slate-200 p-4 rounded-xl shadow-card">
        <div>
          <span className="text-[10px] text-textlight font-bold uppercase tracking-wider block">Major Head Category</span>
          <strong className="text-slate-800 text-[13px] block mt-0.5">{fir.CrimeMajorHead}</strong>
          <span className="text-[9px] text-textlight">({fir.CrimeMinorHead})</span>
        </div>
        <div>
          <span className="text-[10px] text-textlight font-bold uppercase tracking-wider block">Police Station Name</span>
          <strong className="text-slate-800 text-[13px] block mt-0.5">{fir.PoliceStation.Name}</strong>
          <span className="text-[9px] text-textlight">{fir.District}, Karnataka</span>
        </div>
        <div>
          <span className="text-[10px] text-textlight font-bold uppercase tracking-wider block">Offence Gravity</span>
          <div className="mt-1">
            <Badge variant={fir.GravityOffence === "Heinous" ? "danger" : "info"}>
              {fir.GravityOffence}
            </Badge>
          </div>
        </div>
        <div>
          <span className="text-[10px] text-textlight font-bold uppercase tracking-wider block">Case Status</span>
          <div className="mt-1">
            <StatusChip status={fir.CaseStatus} />
          </div>
        </div>
      </div>

      {/* Status Timeline progress bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-card">
        <h4 className="font-bold text-slate-800 text-xs mb-4 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
          <FiActivity className="h-4.5 w-4.5 text-primary" />
          <span>Investigation status timeline</span>
        </h4>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-2">
          {steps.map((step, idx) => (
            <React.Fragment key={idx}>
              <div className="flex items-center gap-2.5">
                <div className={`h-6 w-6 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 border ${
                  step.done 
                    ? "bg-status-green border-status-green text-white" 
                    : "bg-slate-100 border-slate-300 text-slate-400"
                }`}>
                  {idx + 1}
                </div>
                <div>
                  <span className={`font-bold block ${step.done ? "text-slate-800" : "text-slate-400"}`}>
                    {step.name}
                  </span>
                </div>
              </div>
              {idx < steps.length - 1 && (
                <div className={`hidden md:block flex-1 h-0.5 ${
                  steps[idx + 1].done ? "bg-status-green" : "bg-slate-200"
                }`} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Accordions */}
      <div className="space-y-4">
        
        {/* SECTION 1: Case Summary */}
        <div className="bg-white border border-slate-200 shadow-card rounded-xl overflow-hidden">
          <button 
            onClick={() => toggleSection("summary")} 
            className="w-full px-5 py-3.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between font-bold text-slate-800"
          >
            <span className="flex items-center gap-2">
              <FiFileText className="h-4.5 w-4.5 text-primary" />
              <span>Case summary & facts narrative</span>
            </span>
            {expanded.summary ? <FiChevronUp className="h-4.5 w-4.5" /> : <FiChevronDown className="h-4.5 w-4.5" />}
          </button>
          
          {expanded.summary && (
            <div className="p-5 space-y-4 animate-fadeIn">
              <div>
                <span className="font-bold text-slate-700 uppercase text-[9px] tracking-wider block mb-1">Brief Facts of Crime:</span>
                <p className="p-3 bg-slate-50 border border-slate-200 rounded-lg leading-relaxed italic text-slate-700">
                  "{fir.BriefFacts}"
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="font-bold text-slate-700 uppercase text-[9px] tracking-wider block mb-1">Incident date:</span>
                  <div className="p-2 border border-slate-200 rounded-lg space-y-1">
                    <div>From: <strong>{fir.IncidentFromDate}</strong></div>
                    <div>To: <strong>{fir.IncidentToDate}</strong></div>
                  </div>
                </div>
                <div>
                  <span className="font-bold text-slate-700 uppercase text-[9px] tracking-wider block mb-1">Registration date:</span>
                  <div className="p-2 border border-slate-200 rounded-lg">
                    Registered On: <strong>{fir.CrimeRegisteredDate}</strong>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* SECTION 2: Incident Roster Personnel */}
        <div className="bg-white border border-slate-200 shadow-card rounded-xl overflow-hidden">
          <button 
            onClick={() => toggleSection("personnel")} 
            className="w-full px-5 py-3.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between font-bold text-slate-800"
          >
            <span className="flex items-center gap-2">
              <FiUser className="h-4.5 w-4.5 text-primary" />
              <span>Incident Roster Personnel</span>
            </span>
            {expanded.personnel ? <FiChevronUp className="h-4.5 w-4.5" /> : <FiChevronDown className="h-4.5 w-4.5" />}
          </button>
          
          {expanded.personnel && (
            <div className="p-5 space-y-4 animate-fadeIn">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Complainants */}
                <div>
                  <span className="font-bold text-slate-700 uppercase text-[9px] tracking-wider block mb-2 border-b border-slate-100 pb-1">Complainant(s):</span>
                  <div className="space-y-2">
                    {fir.Complainants.map((c, idx) => (
                      <div key={idx} className="bg-slate-50 border border-slate-200/80 p-2.5 rounded-lg">
                        <strong className="text-slate-800 block">{c.Name}</strong>
                        <span className="text-[10px] text-textlight block mt-0.5">
                          Age: {c.Age} • {c.Gender} • Relation: {c.RelationshipToVictim}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Victims */}
                <div>
                  <span className="font-bold text-slate-700 uppercase text-[9px] tracking-wider block mb-2 border-b border-slate-100 pb-1">Victim(s):</span>
                  <div className="space-y-2">
                    {fir.Victims.map((v, idx) => (
                      <div key={idx} className="bg-slate-50 border border-slate-200/80 p-2.5 rounded-lg">
                        <strong className="text-slate-800 block">{v.Name}</strong>
                        <span className="text-[10px] text-textlight block mt-0.5">
                          Age: {v.Age} • {v.Gender}
                        </span>
                        {v.Address && <span className="text-[9px] text-textlight block mt-1 leading-snug">{v.Address}</span>}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Accused with bail status flag */}
                <div>
                  <span className="font-bold text-slate-700 uppercase text-[9px] tracking-wider block mb-2 border-b border-slate-100 pb-1">Accused details:</span>
                  <div className="space-y-2">
                    {fir.Accused.map((a, idx) => (
                      <div key={idx} className="bg-slate-50 border border-slate-200/80 p-2.5 rounded-lg flex justify-between items-start gap-2">
                        <div>
                          <strong className="text-slate-800 block">{a.Name}</strong>
                          <span className="text-[10px] text-textlight block mt-0.5">
                            Age: {a.Age} • {a.Gender}
                          </span>
                          {a.Address && <span className="text-[9px] text-textlight block mt-1 leading-snug">{a.Address}</span>}
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold shrink-0 uppercase tracking-wide ${
                          a.Status === "Arrested" ? "bg-green-100 text-status-green border border-green-200" :
                          a.Status === "Absconding" ? "bg-red-100 text-status-red border border-red-200" :
                          "bg-amber-100 text-status-amber border border-amber-200"
                        }`}>
                          {a.Status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* SECTION 3: IPC Acts, Officers and Police Station */}
        <div className="bg-white border border-slate-200 shadow-card rounded-xl overflow-hidden">
          <button 
            onClick={() => toggleSection("legal")} 
            className="w-full px-5 py-3.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between font-bold text-slate-800"
          >
            <span className="flex items-center gap-2">
              <FiBookOpen className="h-4.5 w-4.5 text-primary" />
              <span>Investigation units & IPC sections</span>
            </span>
            {expanded.legal ? <FiChevronUp className="h-4.5 w-4.5" /> : <FiChevronDown className="h-4.5 w-4.5" />}
          </button>
          
          {expanded.legal && (
            <div className="p-5 space-y-4 animate-fadeIn">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Station */}
                <div className="space-y-2 border border-slate-200 p-3 rounded-lg bg-slate-50/50">
                  <span className="font-bold text-slate-700 uppercase text-[9px] tracking-wider block">Police Station Details</span>
                  <div className="space-y-1">
                    <strong className="text-slate-800 block text-xs">{fir.PoliceStation.Name}</strong>
                    <div>District: <strong>{fir.District}</strong></div>
                    <div>Station ID: <strong>{fir.PoliceStationID}</strong></div>
                  </div>
                </div>

                {/* Officer */}
                <div className="space-y-2 border border-slate-200 p-3 rounded-lg bg-slate-50/50">
                  <span className="font-bold text-slate-700 uppercase text-[9px] tracking-wider block">Assigned CID Officer</span>
                  <div className="space-y-1">
                    <strong className="text-slate-800 block text-xs">{fir.PoliceOfficer.Name}</strong>
                    <div>Designation: <strong>{fir.PoliceOfficer.Designation}</strong></div>
                    <div>Officer Person ID: <strong>{fir.PolicePersonID}</strong></div>
                  </div>
                </div>

                {/* IPC Acts */}
                <div className="space-y-2 border border-slate-200 p-3 rounded-lg bg-slate-50/50 flex flex-col justify-between">
                  <div>
                    <span className="font-bold text-slate-700 uppercase text-[9px] tracking-wider block mb-2">Applicable IPC Sections</span>
                    <div className="flex flex-wrap gap-1.5">
                      {fir.ApplicableIPCActs.map((act, idx) => (
                        <Badge key={idx} variant="neutral">{act}</Badge>
                      ))}
                      {fir.ApplicableSections.map((sec, idx) => (
                        <Badge key={idx} variant="info">{sec}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Judicial / Chargesheet info */}
              <div className="border border-slate-200 p-4 rounded-lg bg-slate-50">
                <span className="font-bold text-slate-700 uppercase text-[9px] tracking-wider block mb-3">Court Filings & Chargesheet progress</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-textgray">
                  <div>
                    <span className="text-[10px] text-textlight font-bold block uppercase mb-1">Assigned Trial Court:</span>
                    <strong className="text-slate-800 flex items-center gap-1">
                      <FiFileText className="h-4 w-4 text-slate-500" />
                      {fir.Court}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-textlight font-bold block uppercase mb-1">Chargesheet Details:</span>
                    {fir.ChargesheetDetails ? (
                      <div className="bg-emerald-100/60 border border-emerald-300 text-emerald-800 p-3 rounded-lg space-y-1">
                        <div>Chargesheet No: <strong>{fir.ChargesheetDetails.ChargesheetNo}</strong></div>
                        <div>Filed Date: <strong>{fir.ChargesheetDetails.FiledDate}</strong></div>
                        <div>Filed By Officer: <strong>{fir.ChargesheetDetails.FiledByOfficer}</strong></div>
                      </div>
                    ) : (
                      <div className="bg-amber-100/60 border border-amber-300 text-amber-800 p-3 rounded-lg font-bold">
                        Pending. Final report has not been submitted.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* SECTION 4: Case Chronology Timeline */}
        <div className="bg-white border border-slate-200 shadow-card rounded-xl overflow-hidden">
          <button 
            onClick={() => toggleSection("timeline")} 
            className="w-full px-5 py-3.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between font-bold text-slate-800"
          >
            <span className="flex items-center gap-2">
              <FiCalendar className="h-4.5 w-4.5 text-primary" />
              <span>Case Chronology Timeline</span>
            </span>
            {expanded.timeline ? <FiChevronUp className="h-4.5 w-4.5" /> : <FiChevronDown className="h-4.5 w-4.5" />}
          </button>
          
          {expanded.timeline && (
            <div className="p-5 animate-fadeIn">
              <div className="relative border-l border-slate-200 pl-5 ml-2.5 space-y-5">
                {timelineEvents.map((evt, idx) => (
                  <div key={idx} className="relative">
                    {/* Circle bullet */}
                    <span className={`absolute -left-[27px] top-0.5 h-3.5 w-3.5 rounded-full border-2 bg-white ${
                      evt.done ? "border-status-green" : "border-status-blue"
                    }`} />
                    
                    <div className="space-y-0.5">
                      <div className="flex justify-between items-center">
                        <strong className="text-slate-800 font-bold">{evt.title}</strong>
                        <span className="text-[10px] text-textlight font-mono font-bold bg-slate-100 px-2 py-0.5 rounded">
                          {evt.date}
                        </span>
                      </div>
                      <p className="text-textgray text-[11px] leading-relaxed">{evt.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* SECTION 5: Location Map */}
        <div className="bg-white border border-slate-200 shadow-card rounded-xl overflow-hidden">
          <button 
            onClick={() => toggleSection("map")} 
            className="w-full px-5 py-3.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between font-bold text-slate-800"
          >
            <span className="flex items-center gap-2">
              <FiCompass className="h-4.5 w-4.5 text-primary" />
              <span>Incident Geographical Location Map</span>
            </span>
            {expanded.map ? <FiChevronUp className="h-4.5 w-4.5" /> : <FiChevronDown className="h-4.5 w-4.5" />}
          </button>
          
          {expanded.map && (
            <div className="p-5 animate-fadeIn space-y-3">
              <div className="flex justify-between items-center text-[10px] uppercase font-bold text-textlight">
                <span>GPS Coordinates: {fir.Latitude.toFixed(6)}, {fir.Longitude.toFixed(6)}</span>
                <span>Zoom Level: 14</span>
              </div>
              
              <div className="h-64 border border-slate-200 rounded-lg overflow-hidden relative">
                <MapContainer 
                  center={[fir.Latitude, fir.Longitude]} 
                  zoom={14} 
                  scrollWheelZoom={false}
                  style={{ width: "100%", height: "100%" }}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <CircleMarker
                    center={[fir.Latitude, fir.Longitude]}
                    radius={10}
                    pathOptions={{
                      fillColor: fir.GravityOffence === "Heinous" ? "#EF4444" : "#2E86DE",
                      fillOpacity: 0.8,
                      color: "#FFFFFF",
                      weight: 2
                    }}
                  >
                    <Popup>
                      <div className="text-[10px] font-sans">
                        <strong className="text-slate-800">{fir.CrimeNo}</strong>
                        <p className="text-textgray mt-0.5">{fir.PoliceStation.Name}</p>
                      </div>
                    </Popup>
                  </CircleMarker>
                </MapContainer>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
