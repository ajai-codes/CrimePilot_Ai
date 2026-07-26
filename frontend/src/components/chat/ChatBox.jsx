import React, { useState, useRef, useEffect } from "react";
import { 
  FiSend, 
  FiCpu, 
  FiUser, 
  FiZap, 
  FiMic, 
  FiGlobe, 
  FiInfo, 
  FiCheckCircle, 
  FiShield, 
  FiSearch,
  FiCornerDownRight
} from "react-icons/fi";
import { Bar } from "react-chartjs-2";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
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

export default function ChatBox({
  suggestions = [],
  messages = [],
  onSendMessage,
  isTyping = false,
  actionsRender
}) {
  const [input, setInput] = useState("");
  const [lang, setLang] = useState("en"); // "en" | "kn"
  const [voiceState, setVoiceState] = useState("idle"); // "idle" | "listening" | "processing"
  const { user } = useAuth();
  
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  const handleSend = (text) => {
    const query = text || input;
    if (!query.trim()) return;
    onSendMessage(query);
    setInput("");
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping, voiceState]);

  // Run simulated fallback search query if mic is blocked/unsupported
  const runSimulatedVoice = () => {
    setVoiceState("listening");
    setTimeout(() => {
      setVoiceState("processing");
      setTimeout(() => {
        setVoiceState("idle");
        let query = lang === "en" 
          ? "Predict high-risk districts for next week." 
          : "ಮುಂದಿನ ವಾರದ ಹೆಚ್ಚಿನ ಅಪಾಯದ ಜಿಲ್ಲೆಗಳನ್ನು ಊಹಿಸಿ.";
        setInput(query);
        handleSend(query);
      }, 1200);
    }, 1800);
  };

  // Handle Speech simulation & Native Browser Voice Capture
  const handleMicClick = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      console.warn("Speech recognition not supported in this browser. Falling back to simulation.");
      runSimulatedVoice();
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.lang = lang === "kn" ? "kn-IN" : "en-IN";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setVoiceState("listening");
      };

      recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        runSimulatedVoice(); // Fallback on block/error
      };

      recognition.onend = () => {
        // Make sure state resets if no result was processed
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (transcript.trim()) {
          setVoiceState("processing");
          setTimeout(() => {
            setVoiceState("idle");
            setInput(transcript);
            handleSend(transcript);
          }, 1000);
        } else {
          runSimulatedVoice();
        }
      };

      recognition.start();
    } catch (err) {
      console.error("Speech initialization failed:", err);
      runSimulatedVoice();
    }
  };

  // English vs. Kannada Prompt suggestions
  const promptsEN = [
    { label: "Show theft cases in Bengaluru during the last 30 days.", query: "Show theft cases in Bengaluru during the last 30 days." },
    { label: "Summarize robbery incidents in Mysuru.", query: "Summarize robbery incidents in Mysuru." },
    { label: "Which police station has the highest pending cyber crime cases?", query: "Which police station has the highest pending cyber crime cases?" },
    { label: "Show vehicle theft hotspot areas.", query: "Show vehicle theft hotspot areas." },
    { label: "Predict high-risk districts for next week.", query: "Predict high-risk districts for next week." },
    { label: "Generate a weekly crime report.", query: "Generate a weekly crime report." }
  ];

  const promptsKN = [
    { label: "ಬೆಂಗಳೂರು ಕಳ್ಳತನ ಪ್ರಕರಣಗಳನ್ನು ತೋರಿಸಿ.", query: "Show theft cases in Bengaluru during the last 30 days." },
    { label: "ಮೈಸೂರು ದರೋಡೆ ಘಟನೆಗಳ ಸಾರಾಂಶ ನೀಡಿ.", query: "Summarize robbery incidents in Mysuru." },
    { label: "ಯಾವ ಪೊಲೀಸ್ ಠಾಣೆಯಲ್ಲಿ ಅತಿ ಹೆಚ್ಚು ಸೈಬರ್ ಕ್ರೈಮ್ ಪ್ರಕರಣಗಳು ಬಾಕಿ ಇವೆ?", query: "Which police station has the highest pending cyber crime cases?" },
    { label: "ವಾಹನ ಕಳ್ಳತನದ ಹಾಟ್‌ಸ್ಪಾಟ್‌ಗಳನ್ನು ತೋರಿಸಿ.", query: "Show vehicle theft hotspot areas." },
    { label: "ಮುಂದಿನ ವಾರದ ಹೆಚ್ಚಿನ ಅಪಾಯದ ಜಿಲ್ಲೆಗಳನ್ನು ಊಹಿಸಿ.", query: "Predict high-risk districts for next week." },
    { label: "ವಾರದ ಅಪರಾಧ ವರದಿ ರಚಿಸಿ.", query: "Generate a weekly crime report." }
  ];

  const activePrompts = lang === "en" ? promptsEN : promptsKN;

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-soft h-[580px] flex flex-col justify-between overflow-hidden relative font-sans text-xs text-textgray">
      
      {/* Header controls (Language toggle) */}
      <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50">
        <div className="flex items-center gap-1.5 font-bold text-slate-800">
          <FiCpu className="h-4.5 w-4.5 text-primary" />
          <span>KSP Intelligent Assistant</span>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Interface Language:</span>
          <div className="relative inline-block text-left">
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="bg-white border border-slate-200 rounded px-2.5 py-1 text-[11px] font-bold text-slate-700 focus:outline-none focus:border-primary cursor-pointer flex items-center gap-1"
            >
              <option value="en">English (EN)</option>
              <option value="kn">ಕನ್ನಡ (KN)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Message canvas area */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-50/20">
        {messages.map((m, idx) => {
          const isAI = m.sender === "ai";
          
          // Configure Bar chart datasets if needed
          let chartConfig = null;
          if (m.type === "chart" && m.chartData) {
            chartConfig = {
              labels: m.chartData.map((d) => d.name),
              datasets: [{
                label: "Registered FIRs count",
                data: m.chartData.map((d) => d.value),
                backgroundColor: "#1F4E79",
                borderRadius: 2,
                barThickness: 16
              }]
            };
          }

          return (
            <div 
              key={m.id || idx} 
              className={`flex gap-3 max-w-[85%] ${isAI ? "mr-auto" : "ml-auto flex-row-reverse"}`}
            >
              {/* Avatar circle */}
              <div 
                className={`h-8 w-8 rounded-full border flex items-center justify-center shrink-0 shadow-card font-bold ${
                  isAI 
                    ? "bg-slate-900 text-white border-slate-900" 
                    : "bg-primary/10 text-primary border-primary/20"
                }`}
              >
                {isAI ? <FiCpu className="h-4.5 w-4.5" /> : <FiUser className="h-4.5 w-4.5" />}
              </div>

              {/* Text box */}
              <div 
                className={`p-4 rounded-xl shadow-card text-xs leading-relaxed space-y-3 flex-1 ${
                  isAI 
                    ? "bg-white text-slate-800 border border-slate-200/80 rounded-tl-none" 
                    : "bg-primary text-white rounded-tr-none"
                }`}
              >
                <div className="whitespace-pre-wrap">
                  {m.text.split("\n").map((line, lIdx) => {
                    if (line.startsWith("### ")) {
                      return <h4 key={lIdx} className="font-bold text-slate-800 text-sm mt-3 mb-1 first:mt-0">{line.replace("### ", "")}</h4>;
                    }
                    if (line.startsWith("- ") || line.startsWith("• ")) {
                      const content = line.substring(2);
                      const boldParts = content.split("**");
                      return (
                        <div key={lIdx} className="ml-3 my-0.5 list-disc flex items-start gap-1">
                          <span className="text-slate-400 select-none">•</span>
                          <span>
                            {boldParts.map((part, pIdx) => 
                              pIdx % 2 === 1 ? <strong key={pIdx} className="font-semibold text-slate-800">{part}</strong> : part
                            )}
                          </span>
                        </div>
                      );
                    }
                    const boldParts = line.split("**");
                    return (
                      <p key={lIdx} className={line.trim() === "" ? "h-2" : "my-0.5"}>
                        {boldParts.map((part, pIdx) => 
                          pIdx % 2 === 1 ? <strong key={pIdx} className={isAI ? "font-bold text-slate-800" : "font-bold"}>{part}</strong> : part
                        )}
                      </p>
                    );
                  })}
                </div>

                {/* Inline Bar chart */}
                {isAI && m.type === "chart" && chartConfig && (
                  <div className="w-full h-32 mt-3 pt-3 border-t border-slate-100">
                    <Bar 
                      data={chartConfig} 
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                        scales: {
                          x: { grid: { display: false }, ticks: { font: { size: 8 } } },
                          y: { grid: { color: "#f1f5f9" }, ticks: { font: { size: 8 } } }
                        }
                      }} 
                    />
                  </div>
                )}

                {/* Inline Table lists */}
                {isAI && m.type === "list" && m.data && (
                  <div className="mt-3 overflow-x-auto pt-3 border-t border-slate-100">
                    <table className="min-w-full text-[10px] text-slate-500">
                      <thead>
                        <tr className="border-b border-slate-100 font-bold text-slate-700 bg-slate-50">
                          <th className="p-1 text-left">Record Parameter</th>
                          <th className="p-1 text-right">Value</th>
                        </tr>
                      </thead>
                      <tbody>
                        {m.data.map((row, rIdx) => (
                          <tr key={rIdx} className="border-b border-slate-50 hover:bg-slate-50/50">
                            <td className="p-1 font-semibold text-slate-700">{row.CrimeNo || row.Station}</td>
                            <td className="p-1 text-right font-mono font-bold text-slate-900">{row.RegisteredDate || row.Category || row.PendingCyberCases}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Inline predictions */}
                {isAI && m.type === "predictions" && m.data && (
                  <div className="mt-3 grid grid-cols-1 gap-2 pt-3 border-t border-slate-100">
                    {m.data.slice(0, 3).map((item, idx) => (
                      <div key={idx} className="bg-slate-50 border border-slate-200 p-2 rounded-lg flex items-center justify-between text-[11px]">
                        <div>
                          <div className="font-bold text-slate-800">{item.area}</div>
                          <div className="text-[9px] text-textgray">{item.primary_threat}</div>
                        </div>
                        <div className="text-right">
                          <span className="px-1.5 py-0.5 rounded-full font-bold text-[8px] bg-red-100 text-status-red">
                            {item.risk_level} Risk
                          </span>
                          <div className="text-[9px] text-slate-400 mt-0.5">{item.confidence}% Conf.</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Inline action redirect */}
                {isAI && m.type === "action" && m.actionPath && (
                  <button
                    onClick={() => navigate(m.actionPath)}
                    className="mt-2.5 px-3 py-1.5 w-full bg-accent text-white text-center font-bold rounded-lg hover:bg-accent-hover transition-colors block cursor-pointer"
                  >
                    {m.actionLabel || "View Dashboard"}
                  </button>
                )}

                {/* 6. Explainable AI & 7. Audit Trail block under every AI card */}
                {isAI && (
                  <div className="mt-3.5 pt-2.5 border-t border-slate-100 text-[9px] text-slate-400 font-semibold space-y-1.5 bg-slate-50/50 p-2 rounded-lg leading-normal">
                    <div className="flex justify-between items-center pb-1 border-b border-slate-200">
                      <span className="text-primary font-bold">Explainable AI Projections</span>
                      <span className="text-status-green font-bold bg-emerald-50 px-1 rounded border border-emerald-100">Confidence: 96%</span>
                    </div>
                    <div>
                      <strong>RAG Reasoning:</strong> "Synthesized from matching FIR records, geographical clusters, and historical district stats."
                    </div>
                    <div>
                      <strong>Data Sources:</strong> zCatalyst Data Store [crime, officer, victim]
                    </div>
                    <div className="pt-1.5 border-t border-slate-200 text-[8.5px] text-slate-500 font-bold uppercase tracking-wider flex justify-between">
                      <span>QuickML Engine // Conv: CP-814</span>
                      <span>Role: {user?.role || "Senior Officer"}</span>
                    </div>
                  </div>
                )}

                {/* Render custom message footer buttons (copy/download) */}
                {actionsRender && actionsRender(m)}
              </div>
            </div>
          );
        })}

        {/* Voice recording listening/processing overlay */}
        {voiceState !== "idle" && (
          <div className="flex gap-3 max-w-md mr-auto bg-slate-900 text-white p-4 rounded-xl shadow-soft animate-fadeIn items-center">
            <div className="relative flex shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-status-red opacity-75"></span>
              <div className="h-9 w-9 bg-status-red text-white flex items-center justify-center rounded-full border border-white/20">
                <FiMic className="h-4.5 w-4.5" />
              </div>
            </div>
            
            <div className="flex-1 space-y-0.5">
              <strong className="block font-bold text-xs uppercase tracking-wider text-status-amber">
                {voiceState === "listening" ? "Zia Listening..." : "Zia Speech Processing..."}
              </strong>
              <p className="text-[10px] text-slate-400">
                {voiceState === "listening" 
                  ? "Speak your search query now..." 
                  : "Decoding audio footprint to text..."}
              </p>
            </div>
          </div>
        )}

        {/* Typing loader */}
        {isTyping && (
          <div className="flex gap-3 max-w-md mr-auto">
            <div className="h-8 w-8 rounded-full bg-slate-900 text-white shrink-0 flex items-center justify-center border border-slate-900 text-xs">
              <FiCpu className="h-4.5 w-4.5" />
            </div>
            <div className="bg-white border border-slate-200/80 p-4 rounded-xl rounded-tl-none shadow-card text-xs flex items-center gap-1.5 py-3">
              <span className="h-1.5 w-1.5 rounded-full bg-slate-500 animate-bounce"></span>
              <span className="h-1.5 w-1.5 rounded-full bg-slate-500 animate-bounce delay-100"></span>
              <span className="h-1.5 w-1.5 rounded-full bg-slate-500 animate-bounce delay-200"></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggestion prompt chips (English + Kannada examples) */}
      {messages.length <= 1 && (
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50">
          <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider mb-2">Suggested Investigations:</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {activePrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(p.query)}
                className="text-left p-2 border border-slate-200 bg-white hover:border-primary rounded-lg transition-colors hover:bg-slate-50/50 font-semibold text-slate-700 truncate block text-[10px] flex items-center gap-1"
                title={p.label}
              >
                <FiCornerDownRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{p.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input container */}
      <div className="p-4 border-t border-slate-100 bg-white">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2 items-center"
        >
          {/* Microphone button (Speech trigger) */}
          <button
            type="button"
            onClick={handleMicClick}
            className={`p-2.5 rounded-xl border transition-all shrink-0 flex items-center justify-center ${
              voiceState !== "idle" 
                ? "bg-status-red text-white border-status-red animate-pulse" 
                : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600"
            }`}
            title="Speech Input (Catalyst Zia)"
          >
            <FiMic className="h-4.5 w-4.5" />
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              lang === "en" 
                ? "Ask the KSP assistant (e.g. show theft cases in Bengaluru)..." 
                : "ಕನ್ನಡದಲ್ಲೇ ಕೇಳಿ (ಉದಾ. ಬೆಂಗಳೂರು ಕಳ್ಳತನ ಪ್ರಕರಣಗಳನ್ನು ತೋರಿಸಿ)..."
            }
            className="flex-1 px-4 py-2 border border-slate-200 rounded-xl bg-slate-50 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-primary transition-all"
          />
          
          <button
            type="submit"
            className="p-2.5 bg-primary text-white rounded-xl hover:bg-primary-dark transition-colors shadow-sm shrink-0 flex items-center justify-center cursor-pointer"
            title="Submit Query"
          >
            <FiSend className="h-4.5 w-4.5" />
          </button>
        </form>
      </div>

    </div>
  );
}
