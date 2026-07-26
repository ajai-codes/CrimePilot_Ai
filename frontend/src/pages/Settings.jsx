import React, { useState } from "react";

// Common Components
import PageHeader from "../components/common/PageHeader";
import Card from "../components/common/Card";
import Button from "../components/common/Button";

// Icons
import { FiSettings, FiActivity, FiServer, FiLock, FiSliders, FiDatabase } from "react-icons/fi";

export default function Settings() {
  const [catalystMode, setCatalystMode] = useState(false);
  const [autoSync, setAutoSync] = useState(true);
  const [syncInterval, setSyncInterval] = useState(15);
  const [savedMessage, setSavedMessage] = useState("");

  const handleSave = (e) => {
    e.preventDefault();
    setSavedMessage("Workstation configuration updated successfully!");
    setTimeout(() => setSavedMessage(""), 3000);
  };

  return (
    <div className="space-y-6 fade-in font-sans">
      {/* Page Header */}
      <PageHeader 
        title="Console System Settings" 
        subtitle="Configure visual dashboards, database sync profiles, and secure workspace credentials."
        breadcrumbs={[{ label: "Settings" }]}
      />

      {/* Main Settings Grids */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sync Settings Form */}
        <div className="md:col-span-2">
          <Card 
            title="Operational Terminal Configurations" 
            subtitle="Manage backend database sync settings."
          >
            <form onSubmit={handleSave} className="space-y-5 text-xs text-textgray">
              {savedMessage && (
                <div className="bg-emerald-50 border border-emerald-200 text-status-green p-3 rounded-lg font-bold">
                  {savedMessage}
                </div>
              )}

              {/* API Connection Profile */}
              <div className="space-y-2 border-b border-slate-100 pb-4">
                <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                  <FiServer className="h-4 w-4 text-slate-400" />
                  Database Connection Profile
                </h4>
                <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg mt-2">
                  <div>
                    <strong className="text-slate-800 block text-xs">Zoho Catalyst Serverless Backend</strong>
                    <span className="text-[10px] text-textlight block mt-0.5">
                      Toggle to switch from local mock files to Zoho Catalyst live cloud services.
                    </span>
                  </div>
                  <div className="relative inline-flex items-center cursor-pointer select-none">
                    <input 
                      type="checkbox"
                      checked={catalystMode}
                      onChange={(e) => setCatalystMode(e.target.checked)}
                      className="sr-only peer"
                      id="catalyst-toggle"
                    />
                    <label 
                      htmlFor="catalyst-toggle"
                      className="w-9 h-5 bg-slate-300 rounded-full peer peer-focus:ring-1 peer-focus:ring-primary peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"
                    />
                  </div>
                </div>
              </div>

              {/* Automatic sync */}
              <div className="space-y-2 border-b border-slate-100 pb-4">
                <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                  <FiActivity className="h-4 w-4 text-slate-400" />
                  Live Sync Configurations
                </h4>
                
                <div className="flex items-center justify-between py-2">
                  <div>
                    <span className="font-semibold text-slate-700 block">Auto-Sync Telemetry</span>
                    <span className="text-[10px] text-textlight block">Maintain constant polling updates from police server grid.</span>
                  </div>
                  <input 
                    type="checkbox"
                    checked={autoSync}
                    onChange={(e) => setAutoSync(e.target.checked)}
                    className="h-4 w-4 rounded text-primary focus:ring-primary border-slate-300 bg-slate-50"
                  />
                </div>

                {autoSync && (
                  <div className="flex items-center justify-between py-2 animate-fadeIn">
                    <div>
                      <span className="font-semibold text-slate-700 block">Caseload Polling Rate</span>
                      <span className="text-[10px] text-textlight block">Interval time: {syncInterval} seconds.</span>
                    </div>
                    <input 
                      type="range"
                      min="5"
                      max="60"
                      step="5"
                      value={syncInterval}
                      onChange={(e) => setSyncInterval(parseInt(e.target.value))}
                      className="w-32 accent-primary"
                    />
                  </div>
                )}
              </div>

              {/* Security parameters */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                  <FiLock className="h-4 w-4 text-slate-400" />
                  Terminal Security Sessions
                </h4>
                <div className="flex items-center justify-between py-2">
                  <div>
                    <span className="font-semibold text-slate-700 block">Idle Disconnect Session Timer</span>
                    <span className="text-[10px] text-textlight block">Log off user workstation automatically after 15 mins of inactivity.</span>
                  </div>
                  <span className="font-mono bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-[10px] text-slate-600">
                    Active
                  </span>
                </div>
              </div>

              {/* Buttons */}
              <div className="pt-2">
                <Button 
                  type="submit" 
                  variant="primary"
                  icon={FiSettings}
                >
                  Save Configuration
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* Database Inspections */}
        <div className="md:col-span-1">
          <Card 
            title="State Database Health" 
            subtitle="Database telemetry audit reports."
          >
            <div className="space-y-4 text-xs text-textgray">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <FiDatabase className="h-4 w-4 text-primary shrink-0" />
                <div>
                  <div className="font-semibold text-slate-800">Database Engine</div>
                  <div className="text-[10px] text-textlight">SQLite // Zoho Catalyst Datastore</div>
                </div>
              </div>
              
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <FiSliders className="h-4 w-4 text-primary shrink-0" />
                <div>
                  <div className="font-semibold text-slate-800">Operational Mode</div>
                  <div className="text-[10px] text-textlight">{catalystMode ? "CATALYST CLOUD ACTIVE" : "MOCK DISK STORAGE ACTIVE"}</div>
                </div>
              </div>

              <div className="p-3.5 bg-slate-900 text-white rounded-lg space-y-1.5 text-[10px] leading-relaxed">
                <span className="text-status-green font-bold uppercase tracking-wider block">Terminal Health Status</span>
                Connection latency: **12ms**
                <br />
                Security Audit Log: **Active**
                <br />
                Workstation ID: **CP-KSP-CID-8**
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
