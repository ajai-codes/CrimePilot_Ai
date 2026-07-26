import React, { useState, useEffect } from "react";
import { askAICopilot } from "../services/firService";
import { 
  getConversationHistory, 
  getRecentQuestions, 
  getPinnedQueries, 
  getAIInsightsList,
  pinQuery,
  deleteSession,
  createNewChatSession 
} from "../services/chatService";
import { useAuth } from "../context/AuthContext";

// Common Components
import PageHeader from "../components/common/PageHeader";
import Loader from "../components/common/Loader";
import ChatBox from "../components/chat/ChatBox";
import Card from "../components/common/Card";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";

// Icons
import { 
  FiMessageSquare, 
  FiPlus, 
  FiBookmark, 
  FiTrash2, 
  FiDownload, 
  FiCopy, 
  FiCpu, 
  FiUser, 
  FiZap,
  FiSearch,
  FiCalendar,
  FiEdit,
  FiCheck,
  FiX,
  FiPrinter,
  FiFileText
} from "react-icons/fi";

export default function Chat() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const [recentQuestions, setRecentQuestions] = useState([]);
  const [pinnedQueries, setPinnedQueries] = useState([]);
  const [insights, setInsights] = useState([]);
  
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [activeSession, setActiveSession] = useState("sess-1");

  // Filter & Rename States
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("all"); // all | today | yesterday | week
  const [editingSessionId, setEditingSessionId] = useState(null);
  const [editTitleInput, setEditTitleInput] = useState("");

  // Export Preview States
  const [exportOpen, setExportOpen] = useState(false);

  const loadChatData = async () => {
    try {
      const hist = await getConversationHistory();
      const recent = await getRecentQuestions();
      const pinned = await getPinnedQueries();
      const ins = await getAIInsightsList();
      
      setHistory(hist);
      setRecentQuestions(recent);
      setPinnedQueries(pinned);
      setInsights(ins.slice(0, 3)); // Top 3 insights

      // Load initial message
      setMessages([
        {
          id: "m-init",
          sender: "ai",
          text: `Welcome, ${user?.name || "Inspector K. Patil"}. I am connected to the KSP CaseMaster datastore. \n\nYou can query incident velocities, ask for weekly hotspot trends, or search records using natural language.`,
          timestamp: new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }),
          type: "text"
        }
      ]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChatData();
  }, []);

  const handleSendMessage = async (text) => {
    const userMsg = {
      id: `msg-${Date.now()}`,
      sender: "user",
      text,
      timestamp: new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }),
      type: "text"
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setIsTyping(true);

    try {
      // Send message history down to enable context-aware queries
      const response = await askAICopilot(text, updatedMessages);
      const aiMsg = {
        id: `msg-${Date.now() + 1}`,
        sender: "ai",
        text: response.text,
        timestamp: new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }),
        type: response.type,
        chartData: response.chartData,
        data: response.data,
        actionLabel: response.actionLabel,
        actionPath: response.actionPath
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [
        ...prev,
        {
          id: `msg-${Date.now() + 2}`,
          sender: "ai",
          text: "Passcode validation or catalog search failed. Please repeat your prompt.",
          timestamp: new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }),
          type: "text"
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleNewChat = async () => {
    setLoading(true);
    try {
      const sess = await createNewChatSession("New Investigation Query");
      setActiveSession(sess.id);
      setMessages([
        {
          id: "m-new",
          sender: "ai",
          text: "New secure workspace initiated. How can I assist you with your current case files?",
          timestamp: new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }),
          type: "text"
        }
      ]);
      const hist = await getConversationHistory();
      setHistory(hist);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handlePinToggle = async (id, currentPinned) => {
    try {
      const updated = await pinQuery(id, !currentPinned);
      setHistory(updated);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteSession = async (id) => {
    try {
      const updated = await deleteSession(id);
      setHistory(updated);
      if (activeSession === id) {
        setActiveSession(updated[0]?.id || "");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleStartRename = (id, currentTitle) => {
    setEditingSessionId(id);
    setEditTitleInput(currentTitle);
  };

  const handleSaveRename = (id) => {
    setHistory(prev =>
      prev.map(h => (h.id === id ? { ...h, title: editTitleInput } : h))
    );
    setEditingSessionId(null);
  };

  // Filter logic on conversation history
  const filteredHistory = history.filter(h => {
    // Search query matches title
    const matchesSearch = h.title.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Date ranges
    if (!matchesSearch) return false;
    if (dateFilter === "all") return true;

    const todayStr = new Date().toISOString().split("T")[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    if (dateFilter === "today") return h.date === todayStr;
    if (dateFilter === "yesterday") return h.date === yesterdayStr;
    
    if (dateFilter === "week") {
      const diffTime = Math.abs(new Date(todayStr) - new Date(h.date));
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 7;
    }
    
    return true;
  });

  const copyMessageToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert("Message content copied to CID clipboard!");
  };

  const downloadMessageAsTxt = (msg) => {
    const blob = new Blob([msg.text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `CID_Report_${msg.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <Loader text="Synchronizing secure AI assistant modules..." />;
  }

  return (
    <div className="space-y-6 fade-in font-sans text-xs text-textgray">
      {/* Header */}
      <div className="flex justify-between items-center">
        <PageHeader 
          title="KSP AI Crime Assistant" 
          subtitle="Conversational interface querying state crime databases, mapping predictions and dispatches."
          breadcrumbs={[{ label: "AI Copilot" }]}
        />
        <Button
          variant="outline"
          onClick={() => setExportOpen(true)}
          icon={FiPrinter}
          className="bg-white shrink-0"
        >
          Export Conversation PDF
        </Button>
      </div>

      {/* Main 12-column grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Panel: Conversation History & pinned queries */}
        <div className="lg:col-span-3 space-y-4">
          <Button
            variant="primary"
            onClick={handleNewChat}
            icon={FiPlus}
            className="w-full justify-center py-2.5"
          >
            New secure Chat
          </Button>

          {/* Date and Text Search history filters */}
          <Card title="Search History" subtitle="Filter logs by keyword or date.">
            <div className="space-y-2">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                  <FiSearch className="h-3.5 w-3.5" />
                </div>
                <input
                  type="text"
                  placeholder="Search sessions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="block w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded bg-slate-50 text-[11px] text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-primary"
                />
              </div>

              <div className="flex items-center gap-1.5 border border-slate-200 rounded px-2 bg-slate-50 text-slate-600">
                <FiCalendar className="h-3.5 w-3.5 shrink-0" />
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="bg-transparent py-1 text-[10px] font-bold text-slate-700 focus:outline-none w-full cursor-pointer"
                >
                  <option value="all">All Dates</option>
                  <option value="today">Today</option>
                  <option value="yesterday">Yesterday</option>
                  <option value="week">Last 7 Days</option>
                </select>
              </div>
            </div>
          </Card>

          {/* Pinned Queries */}
          <Card title="Pinned Queries" subtitle="Important saved case files.">
            <div className="space-y-2">
              {pinnedQueries.map(p => (
                <button
                  key={p.id}
                  onClick={() => handleSendMessage(p.query)}
                  className="w-full text-left p-2 border border-slate-200 rounded-lg hover:border-primary hover:bg-slate-50/50 transition-all font-semibold text-slate-800 text-[11px] block truncate"
                  title={p.query}
                >
                  {p.title}
                </button>
              ))}
            </div>
          </Card>

          {/* Conversation history lists */}
          <Card title="Investigation Sessions" subtitle="Recent conversation threads.">
            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {filteredHistory.map(h => (
                <div 
                  key={h.id} 
                  className={`p-2.5 border rounded-lg flex items-center justify-between gap-2 transition-all ${
                    activeSession === h.id 
                      ? "border-primary bg-primary/5 text-primary" 
                      : "border-slate-200 hover:border-slate-400 bg-white"
                  }`}
                >
                  {editingSessionId === h.id ? (
                    <div className="flex-1 flex gap-1 items-center">
                      <input
                        type="text"
                        value={editTitleInput}
                        onChange={(e) => setEditTitleInput(e.target.value)}
                        className="flex-1 px-1 border border-primary text-[10px] font-semibold text-slate-800 focus:outline-none"
                      />
                      <button onClick={() => handleSaveRename(h.id)} className="p-0.5 text-status-green">
                        <FiCheck className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => setEditingSessionId(null)} className="p-0.5 text-status-red">
                        <FiX className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setActiveSession(h.id);
                        handleSendMessage(`Reload previous logs for: ${h.title}`);
                      }}
                      className="flex-1 text-left truncate font-semibold text-[11px] text-slate-800"
                    >
                      {h.title}
                    </button>
                  )}

                  {editingSessionId !== h.id && (
                    <div className="shrink-0 flex items-center gap-1">
                      <button
                        onClick={() => handleStartRename(h.id, h.title)}
                        className="p-1 hover:bg-slate-100 text-slate-400 hover:text-primary rounded transition-colors"
                        title="Rename session"
                      >
                        <FiEdit className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => handlePinToggle(h.id, h.pinned)}
                        className={`p-1 hover:bg-slate-100 rounded transition-colors ${h.pinned ? "text-status-amber" : "text-slate-400"}`}
                        title={h.pinned ? "Unpin query" : "Pin query"}
                      >
                        <FiBookmark className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteSession(h.id)}
                        className="p-1 hover:bg-red-50 text-slate-400 hover:text-status-red rounded transition-colors"
                        title="Delete thread"
                      >
                        <FiTrash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Panel: Chat interface and insights cards */}
        <div className="lg:col-span-9 space-y-4">
          
          {/* Top AI Insight Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {insights.map((ins) => (
              <div 
                key={ins.id}
                className="bg-white border border-slate-200 rounded-xl p-4 shadow-card hover:shadow-soft duration-200 transition-all flex flex-col justify-between"
              >
                <div className="flex justify-between items-start mb-1.5">
                  <span className="text-[9px] font-bold text-textlight uppercase">{ins.category}</span>
                  <Badge variant={ins.risk_level === "High" ? "danger" : "warning"}>
                    {ins.risk_level} Risk
                  </Badge>
                </div>
                <h4 className="font-bold text-slate-800 text-[11px] leading-tight line-clamp-2">
                  {ins.title}
                </h4>
                <p className="text-[10px] text-textgray mt-1 leading-snug line-clamp-2 italic">
                  "{ins.description}"
                </p>
                <div className="mt-3 pt-2 border-t border-slate-100 flex justify-between items-center text-[9px] text-slate-400">
                  <span>Conf: <strong>{ins.confidence}%</strong></span>
                  <span>{ins.generated_time}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Secure chat interface box */}
          <ChatBox
            suggestions={recentQuestions}
            messages={messages}
            onSendMessage={handleSendMessage}
            isTyping={isTyping}
            actionsRender={(msg) => {
              if (msg.sender === "ai") {
                return (
                  <div className="flex items-center gap-1 text-[10px] text-slate-400 font-bold self-end border-t border-slate-100 pt-1.5 mt-2.5 w-full justify-end">
                    <button 
                      onClick={() => copyMessageToClipboard(msg.text)}
                      className="flex items-center gap-0.5 hover:text-primary transition-colors px-1.5 py-0.5 rounded hover:bg-slate-50"
                    >
                      <FiCopy className="h-3 w-3" />
                      <span>Copy</span>
                    </button>
                    <button 
                      onClick={() => downloadMessageAsTxt(msg)}
                      className="flex items-center gap-0.5 hover:text-primary transition-colors px-1.5 py-0.5 rounded hover:bg-slate-50"
                    >
                      <FiDownload className="h-3 w-3" />
                      <span>Download</span>
                    </button>
                  </div>
                );
              }
              return null;
            }}
          />
        </div>

      </div>

      {/* Export Conversation Summary preview modal */}
      {exportOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-soft border border-slate-200/80 w-full max-w-2xl max-h-[90vh] overflow-y-auto z-10 flex flex-col justify-between animate-fadeIn">
            
            {/* Header */}
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between sticky top-0 z-10 print:hidden">
              <div className="flex items-center gap-2">
                <FiFileText className="h-5 w-5 text-status-green" />
                <div>
                  <h3 className="font-bold text-sm">Conversation Summary Dossier</h3>
                  <p className="text-[10px] text-slate-400">Clearance Clearance: level 3</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button 
                  variant="primary" 
                  size="sm" 
                  onClick={() => window.print()}
                  icon={FiPrinter}
                >
                  Print Summary
                </Button>
                <button 
                  onClick={() => setExportOpen(false)}
                  className="text-slate-400 hover:text-white p-1.5 hover:bg-slate-800 rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            </div>

            {/* Document sheet */}
            <div className="p-8 space-y-6 print:p-0 print:text-black">
              
              {/* Header seal */}
              <div className="flex justify-between items-start border-b-2 border-slate-900 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="h-7 w-7 bg-slate-900 text-white flex items-center justify-center text-[10px] font-bold rounded-lg">KSP</span>
                    <span className="font-bold text-xs uppercase tracking-wider text-slate-800">KSP Intelligence Branch</span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 uppercase">AI Assistant Dialog Log</h2>
                  <p className="text-[9px] text-textgray font-bold tracking-wider uppercase">
                    CLASSIFICATION: INTERNAL USE ONLY // AUDIT TRAIL LOG
                  </p>
                </div>
                <div className="text-right text-[10px] text-textgray space-y-0.5">
                  <div><strong>Session ID:</strong> {activeSession}</div>
                  <div><strong>Compiled Date:</strong> {new Date().toLocaleDateString()}</div>
                  <div><strong>Compiled By:</strong> {user?.name || "CID Inspector"}</div>
                </div>
              </div>

              {/* Message loop logs */}
              <div className="space-y-4 text-xs text-slate-800">
                {messages.map((m, idx) => (
                  <div key={idx} className={`p-3 rounded-lg border ${m.sender === "ai" ? "bg-slate-50 border-slate-200" : "bg-white border-slate-100"}`}>
                    <div className="flex justify-between items-center mb-1 font-bold text-[9px] uppercase tracking-wider">
                      <span className={m.sender === "ai" ? "text-primary" : "text-slate-500"}>
                        {m.sender === "ai" ? "AI Copilot Response" : "Officer Query"}
                      </span>
                      <span className="text-slate-400">{m.timestamp}</span>
                    </div>
                    <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>
                  </div>
                ))}
              </div>

              {/* Signatures */}
              <div className="pt-10 flex justify-between text-xs text-slate-700 border-t border-dashed border-slate-200 mt-8 print:text-black">
                <div className="text-center w-40">
                  <div className="h-8 border-b border-slate-300"></div>
                  <div className="mt-1 font-bold">Investigating Officer</div>
                  <div className="text-[9px] text-slate-400">Signature stamp</div>
                </div>
                <div className="text-center w-40">
                  <div className="h-8 border-b border-slate-300"></div>
                  <div className="mt-1 font-bold">QuickML Audit Stamp</div>
                  <div className="text-[9px] text-slate-400">Res-Net seal validation</div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-slate-50 px-6 py-3.5 border-t border-slate-200 flex justify-end gap-2 rounded-b-xl print:hidden">
              <Button variant="outline" onClick={() => setExportOpen(false)}>
                Close Preview
              </Button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
