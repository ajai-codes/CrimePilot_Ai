import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Sparkles } from "lucide-react";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Cell 
} from "recharts";
import { useNavigate } from "react-router-dom";

export default function ChatBox({ 
  suggestions = [], 
  messages = [], 
  onSendMessage, 
  isTyping = false 
}) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  const handleSend = (text) => {
    const query = text || input;
    if (!query.trim()) return;
    onSendMessage(query);
    if (!text) setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] border border-slate-200 bg-white rounded-xl overflow-hidden shadow-sm">
      {/* Header */}
      <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-white">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-semibold text-sm">CrimePilot AI Copilot</h3>
            <p className="text-[10px] text-slate-400">Natural Language Intelligence & Prediction Agent</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-0.5 bg-slate-800 text-slate-300 rounded text-[10px] font-semibold">
          <Sparkles className="h-3 w-3 text-amber-400" />
          <span>LLM-COPILOT V3</span>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/50">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-4">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-800 text-sm">How can I assist you with crime analytics?</h4>
              <p className="text-xs text-textgray mt-1">
                You can ask questions about recorded crimes, monthly trends, predictive hotspots, or request patrol updates from the Karnataka Police database.
              </p>
            </div>
          </div>
        ) : (
          messages.map((m, idx) => {
            const isAI = m.sender === "ai";
            return (
              <div 
                key={idx} 
                className={`flex gap-3 max-w-3xl ${isAI ? "mr-auto" : "ml-auto flex-row-reverse"}`}
              >
                {/* Avatar */}
                <div 
                  className={`h-8 w-8 rounded-full shrink-0 flex items-center justify-center border text-xs font-semibold ${
                    isAI 
                      ? "bg-slate-900 text-white border-slate-900" 
                      : "bg-primary/10 text-primary border-primary/20"
                  }`}
                >
                  {isAI ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                </div>

                {/* Content Panel */}
                <div 
                  className={`p-4 rounded-xl shadow-card text-xs leading-relaxed space-y-3 ${
                    isAI 
                      ? "bg-white text-slate-800 border border-slate-200/80 rounded-tl-none" 
                      : "bg-primary text-white rounded-tr-none"
                  }`}
                >
                  {/* Text (Supports simple markdown formatting) */}
                  <div className="whitespace-pre-wrap font-sans">
                    {/* Render simple headings, bullets, bolding */}
                    {m.text.split("\n").map((line, lIdx) => {
                      if (line.startsWith("### ")) {
                        return <h4 key={lIdx} className="font-bold text-slate-800 text-sm mt-3 mb-1.5 first:mt-0">{line.replace("### ", "")}</h4>;
                      }
                      if (line.startsWith("- ") || line.startsWith("• ")) {
                        const content = line.substring(2);
                        // Process simple bold parts inside bullet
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
                      // Process bold parts inside paragraph
                      const boldParts = line.split("**");
                      return (
                        <p key={lIdx} className={line.trim() === "" ? "h-2" : "my-1"}>
                          {boldParts.map((part, pIdx) => 
                            pIdx % 2 === 1 ? <strong key={pIdx} className={isAI ? "font-bold text-slate-800" : "font-bold"}>{part}</strong> : part
                          )}
                        </p>
                      );
                    })}
                  </div>

                  {/* Render Chart Content */}
                  {isAI && m.type === "chart" && m.chartData && (
                    <div className="w-full h-32 mt-3 pt-3 border-t border-slate-100">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={m.chartData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                          <XAxis dataKey="name" fontSize={9} stroke="#94a3b8" />
                          <YAxis fontSize={9} stroke="#94a3b8" />
                          <Bar dataKey="value" fill="#1E3A8A" radius={[2, 2, 0, 0]}>
                            {m.chartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={index === 0 ? "#1E3A8A" : "#3B82F6"} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {/* Render Predictions Hotspots */}
                  {isAI && m.type === "predictions" && m.data && (
                    <div className="mt-3 grid grid-cols-1 gap-2 pt-3 border-t border-slate-100">
                      {m.data.slice(0, 3).map((item, idx) => (
                        <div key={idx} className="bg-slate-50 border border-slate-200 p-2 rounded-lg flex items-center justify-between text-[11px]">
                          <div>
                            <div className="font-bold text-slate-800">{item.area}</div>
                            <div className="text-[10px] text-textgray">{item.primary_threat}</div>
                          </div>
                          <div className="text-right">
                            <span className={`px-1.5 py-0.5 rounded-full font-semibold text-[9px] ${
                              item.risk_level === "High" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"
                            }`}>
                              {item.risk_level} Risk
                            </span>
                            <div className="text-[10px] text-slate-400 mt-0.5">{item.confidence}% Confidence</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Render action redirects */}
                  {isAI && m.type === "action" && m.actionPath && (
                    <button
                      onClick={() => navigate(m.actionPath)}
                      className="mt-2.5 px-3 py-1.5 w-full bg-primary text-white text-center font-semibold rounded-lg hover:bg-primary-dark transition-colors duration-150 block"
                    >
                      {m.actionLabel || "View Dashboard"}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}

        {/* Typing Loader */}
        {isTyping && (
          <div className="flex gap-3 max-w-md mr-auto">
            <div className="h-8 w-8 rounded-full bg-slate-900 text-white shrink-0 flex items-center justify-center border border-slate-900 text-xs">
              <Bot className="h-4 w-4" />
            </div>
            <div className="bg-white border border-slate-200/80 p-4 rounded-xl rounded-tl-none shadow-card text-xs flex items-center gap-1.5 py-3">
              <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
              <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
              <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions Slider */}
      {suggestions.length > 0 && (
        <div className="px-5 py-2.5 bg-slate-100 border-t border-slate-200 flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-none">
          <span className="text-[10px] text-slate-400 font-semibold self-center mr-1">Suggestions:</span>
          {suggestions.map((s, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(s)}
              className="px-3 py-1 text-[11px] bg-white border border-slate-200 text-textgray rounded-full hover:border-primary hover:text-primary transition-colors hover:shadow-card font-medium"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input Tray */}
      <div className="p-3 bg-white border-t border-slate-200 flex gap-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask a question about FIRs, hotspots, or patrol schedules..."
          rows={1}
          className="flex-1 resize-none border border-slate-200 rounded-lg py-2 px-3 focus:outline-none focus:border-primary text-xs leading-relaxed max-h-16"
        />
        <button
          onClick={() => handleSend()}
          disabled={!input.trim()}
          className="px-4 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors duration-150 flex items-center justify-center disabled:bg-slate-200 disabled:text-slate-400 shrink-0"
        >
          <Send className="h-4.5 w-4.5" />
        </button>
      </div>
    </div>
  );
}
