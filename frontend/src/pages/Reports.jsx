import React, { useEffect, useState } from "react";
import { getReportsConfig, generateReport } from "../services/reportService";

// Common Components
import PageHeader from "../components/common/PageHeader";
import Card from "../components/common/Card";
import DataTable from "../components/common/DataTable";
import Loader from "../components/common/Loader";
import Button from "../components/common/Button";

// Icons
import { FiFileText, FiPlus, FiPrinter, FiPlay, FiCheck, FiDownload, FiEye } from "react-icons/fi";

// Chart.js for Print preview
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
);

export default function Reports() {
  const [loading, setLoading] = useState(true);
  const [templates, setTemplates] = useState([]);
  const [history, setHistory] = useState([]);
  
  const [generating, setGenerating] = useState(false);
  const [activeTemplate, setActiveTemplate] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);

  const loadReportsData = async () => {
    try {
      const cfg = await getReportsConfig();
      setTemplates(cfg.templates);
      setHistory(cfg.history);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReportsData();
  }, []);

  const handleCreateReport = async (tplId) => {
    setGenerating(true);
    try {
      const newDoc = await generateReport(tplId, { officerName: "Inspector K. Patil" });
      setPreviewDoc(newDoc);
      // Reload history
      const cfg = await getReportsConfig();
      setHistory(cfg.history);
      setPreviewOpen(true);
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
    }
  };

  const triggerPreview = (doc) => {
    setPreviewDoc(doc);
    setPreviewOpen(true);
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return <Loader text="Assembling secure Report Workspace..." />;
  }

  // Pre-process mock chart inside preview modal
  const previewChartData = {
    labels: ["Bengaluru", "Mysuru", "Dakshina Kannada", "Dharwad", "Kalaburagi"],
    datasets: [{
      label: "Caseload Intensity",
      data: [420, 152, 218, 135, 198],
      backgroundColor: "#1F4E79",
      borderRadius: 2,
      barThickness: 18
    }]
  };

  const docColumns = [
    { header: "Document ID", key: "id", render: (row) => <span className="font-mono text-slate-400 font-semibold">{row.id}</span> },
    {
      header: "Dossier Name",
      key: "name",
      render: (row) => (
        <div className="flex items-center gap-2">
          <FiFileText className="h-4 w-4 text-primary shrink-0" />
          <strong className="text-slate-800 truncate max-w-[240px]">{row.name}</strong>
        </div>
      )
    },
    { header: "Report Frame", key: "type" },
    { header: "Generated Date", key: "generated_date" },
    { header: "Compiled By", key: "generated_by" },
    { header: "File Size", key: "size", render: (row) => <span className="font-mono text-[10px] text-slate-400">{row.size || "1.2 MB"}</span> },
    {
      header: "Dossier Actions",
      key: "actions",
      className: "text-right",
      render: (row) => (
        <div className="flex justify-end gap-1.5">
          <Button
            size="sm"
            variant="outline"
            onClick={() => triggerPreview(row)}
            icon={FiEye}
          >
            Review
          </Button>
          <a
            href="#download"
            onClick={(e) => {
              e.preventDefault();
              alert(`Report file ${row.id} downloaded to local storage!`);
            }}
            className="px-2 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 hover:text-slate-800 rounded-lg flex items-center justify-center transition-colors shrink-0"
            title="Download PDF"
          >
            <FiDownload className="h-3.5 w-3.5" />
          </a>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 fade-in font-sans text-xs text-textgray">
      {/* Header */}
      <PageHeader 
        title="Intelligence Reports & Dossier Workspace" 
        subtitle="Access compiled legal records directories, select structured AI templates, and sign off official police reviews."
        breadcrumbs={[{ label: "Reports" }]}
      />

      {/* Reports Template cards grid (Phase 3 requires cards for: Weekly, Monthly, District, Category, Officer, Custom) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((tpl) => (
          <div 
            key={tpl.id}
            className="bg-white border border-slate-200 shadow-card rounded-xl p-5 flex flex-col justify-between transition-all hover:shadow-soft"
          >
            <div>
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold text-slate-800 text-[13px] leading-tight">{tpl.name}</h4>
                <span className="px-2 py-0.5 bg-primary/5 text-primary border border-primary/10 rounded font-semibold tracking-wider text-[9px] uppercase">
                  {tpl.frequency}
                </span>
              </div>
              <p className="text-[11px] text-textlight leading-relaxed my-2">
                {tpl.desc}
              </p>
              <div className="text-[10px] text-slate-400 mt-1">
                Scope: <strong>{tpl.scope}</strong>
              </div>
            </div>

            <div className="mt-4 pt-3.5 border-t border-slate-100 flex gap-2">
              <Button
                variant="primary"
                onClick={() => handleCreateReport(tpl.id)}
                disabled={generating}
                icon={FiPlay}
                className="flex-1 justify-center text-[10px]"
              >
                {generating ? "Compiling..." : "Compile AI Report"}
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* History DataTable logs */}
      <Card title="Compiled Document Registry" subtitle="Historical record audits of previously compiled police summaries.">
        <DataTable 
          columns={docColumns} 
          data={history} 
          emptyMessage="No documents compiled in local CID session history."
        />
      </Card>

      {/* Full screen Professional PDF Preview modal */}
      {previewOpen && previewDoc && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-soft border border-slate-200/80 w-full max-w-3xl max-h-[90vh] overflow-y-auto z-10 flex flex-col justify-between animate-fadeIn">
            
            {/* Header controls (Hidden during print) */}
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between sticky top-0 z-10 print:hidden">
              <div className="flex items-center gap-2">
                <FiFileText className="h-5 w-5 text-status-green animate-pulse" />
                <div>
                  <h3 className="font-bold text-sm">Dossier PDF Review Workspace</h3>
                  <p className="text-[10px] text-slate-400">Official CID Security Clearance: Level 3</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button 
                  variant="primary" 
                  size="sm" 
                  onClick={handlePrint}
                  icon={FiPrinter}
                >
                  Print Report
                </Button>
                <button 
                  onClick={() => setPreviewOpen(false)}
                  className="text-slate-400 hover:text-white p-1.5 hover:bg-slate-800 rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            </div>

            {/* Print document sheet */}
            <div className="p-8 space-y-6 print:p-0 print:text-black">
              
              {/* Official Seal and Header block */}
              <div className="flex justify-between items-start border-b-2 border-slate-900 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="h-7 w-7 bg-slate-900 text-white flex items-center justify-center text-[10px] font-bold rounded-lg print:border print:border-black">KSP</span>
                    <span className="font-bold text-xs uppercase tracking-wider text-slate-800 print:text-black">Karnataka State Police Department</span>
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 uppercase">{previewDoc.name}</h2>
                  <p className="text-[9px] text-textgray font-bold tracking-wider uppercase">
                    DOCUMENT CLASSIFICATION: CONFIDENTIAL // LAW ENFORCEMENT OFFICIALS ONLY
                  </p>
                </div>
                <div className="text-right text-[11px] text-textgray space-y-0.5">
                  <div><strong>Document ID:</strong> {previewDoc.id}</div>
                  <div><strong>Date Compiled:</strong> {previewDoc.generated_date}</div>
                  <div><strong>Compiled By:</strong> {previewDoc.generated_by}</div>
                </div>
              </div>

              {/* Statistical review panels */}
              <div className="grid grid-cols-3 gap-4 border border-slate-200 p-4 rounded-xl text-xs bg-slate-50 print:bg-transparent print:border-black">
                <div>
                  <span className="text-[9px] text-slate-400 font-bold block uppercase">Plotted Database</span>
                  <strong>1,000 cases analysed</strong>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 font-bold block uppercase">Analysis accuracy</span>
                  <strong>94.2% AI Precision</strong>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 font-bold block uppercase">Jurisdiction</span>
                  <strong>State of Karnataka</strong>
                </div>
              </div>

              {/* AI Narrative Analysis and directives */}
              <div className="space-y-4 text-xs text-slate-800 leading-relaxed">
                <div className="space-y-1.5">
                  <h4 className="font-bold text-slate-900 text-xs border-b border-slate-200 pb-1 uppercase tracking-wider">
                    1. Executive AI Analysis Summary
                  </h4>
                  <p className="print:text-black">
                    The forecasting algorithm recalibration indicates a critical increase in property offenses near metropolitan ring roads. Clustered neural models predict a 22% surge in cyber fraud cases following local salary credit cycles. Police departments are advised to deploy localized interceptors.
                  </p>
                </div>

                {/* Supporting Chart inside PDF preview! */}
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-900 text-xs border-b border-slate-200 pb-1 uppercase tracking-wider">
                    2. Localized Caseload Intensity Chart
                  </h4>
                  <div className="h-44 border border-slate-200 rounded-lg p-2.5 bg-slate-50/50 print:border-black print:bg-white">
                    <Bar 
                      data={previewChartData} 
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                        scales: { x: { ticks: { font: { size: 8 } } }, y: { ticks: { font: { size: 8 } } } }
                      }} 
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h4 className="font-bold text-slate-900 text-xs border-b border-slate-200 pb-1 uppercase tracking-wider">
                    3. AI Tactical Dispatch Directive Orders
                  </h4>
                  <p className="print:text-black">
                    - **Bengaluru East Division**: Deploy 4 night beats near transit corridors.
                    <br />
                    - **Coastal Beat Sections**: Increase maritime perimeters between 11 PM and 3 AM.
                  </p>
                </div>
              </div>

              {/* Signature block */}
              <div className="pt-12 flex justify-between text-xs text-slate-700 border-t border-dashed border-slate-200 mt-8 print:text-black print:border-black">
                <div className="text-center w-44">
                  <div className="h-10 border-b border-slate-300 print:border-black"></div>
                  <div className="mt-1.5 font-bold">QuickML RAG Engine</div>
                  <div className="text-[10px] text-slate-400">Res-Net Autogenerated seal</div>
                </div>
                <div className="text-center w-44">
                  <div className="h-10 border-b border-slate-300 print:border-black"></div>
                  <div className="mt-1.5 font-bold">Director General of Police</div>
                  <div className="text-[10px] text-slate-400">Official CID signature</div>
                </div>
              </div>
            </div>

            {/* Footer buttons (Hidden during print) */}
            <div className="bg-slate-50 px-6 py-3.5 border-t border-slate-200 flex justify-end gap-2 rounded-b-xl print:hidden">
              <Button
                variant="outline"
                onClick={() => setPreviewOpen(false)}
              >
                Close Preview
              </Button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
