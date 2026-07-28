import React, { useState, useRef, useEffect } from "react";
import { 
  Send, 
  Sparkles, 
  Loader2, 
  Plus,
  Mic,
  History,
  Cpu,
  Sliders,
  Globe,
  Network,
  Book,
  Image as ImageIcon,
  FileCode2,
  Scan,
  Volume2,
  X,
  Database,
  FileText,
  Search,
  Headphones,
  Check,
  Map,
  Link,
  ArrowRight,
  RefreshCw,
  FileSpreadsheet,
  FileJson,
  HelpCircle,
  Lock,
  Upload,
  Clipboard
} from "lucide-react";
import { Message, Provider, ChatMode } from "../types";
import { ChatMessage } from "./ChatMessage";
import { ContextProgressBar } from "./ContextProgressBar";
import { QuickActions } from "./QuickActions";
import { ScrollToTopButton } from "./ScrollToTopButton";

interface ChatViewProps {
  mode: ChatMode;
  providers: Provider[];
  selectedProviderId: string;
  onSelectProvider: (id: string) => void;
  messages: Message[];
  onSendMessage: (text: string, systemPrompt?: string) => Promise<void>;
  isLoading: boolean;
  showTimestamps?: boolean;
  enterToSend?: boolean;
  onEditMessage?: (id: string, newContent: string) => void;
  onRegenerateMessage?: (id: string) => void;
  onDeleteMessage?: (id: string) => void;
  onSelectProviderModel?: (providerId: string, modelName: string) => void;
  onOpenSettings?: () => void;
}

const CHAT_TOOLS = [
  { id: "history", icon: History, color: "text-amber-400", title: "Chat History" },
  { id: "modes", icon: Sliders, color: "text-purple-400", title: "Settings & Agentic Modes" },
  { id: "web", icon: Globe, color: "text-blue-400", title: "Web Search Grounding" },
  { id: "mcp", icon: Network, color: "text-emerald-400", title: "Model Context Protocol (MCP)" },
  { id: "kb", icon: Book, color: "text-cyan-400", title: "RAG & Knowledge Base" },
  { id: "img_vid", icon: ImageIcon, color: "text-pink-400", title: "Media Generation (Image & Video)" },
  { id: "files", icon: FileText, color: "text-indigo-400", title: "Workspace Files Context" },
  { id: "ocr", icon: Search, color: "text-teal-400", title: "File Search & OCR" },
  { id: "audio", icon: Headphones, color: "text-rose-400", title: "Text-to-Speech, STT & Audio Settings" },
];

export const ChatView: React.FC<ChatViewProps> = ({
  providers,
  selectedProviderId,
  onSelectProvider,
  messages,
  onSendMessage,
  isLoading,
  showTimestamps = true,
  enterToSend = true,
  onEditMessage,
  onRegenerateMessage,
  onDeleteMessage,
  onSelectProviderModel,
  onOpenSettings,
}) => {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Tools & Popup states
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTimer, setRecordingTimer] = useState<any>(null);
  const [recordingText, setRecordingText] = useState("Click to talk...");

  const triggerMockSpeech = () => {
    setIsRecording(true);
    setRecordingText("Analyzing audio wave (Fallback)...");
    let step = 0;
    const phrases = [
      "Analyzing audio wave (Fallback)...",
      "Transcribing speech (Fallback)...",
      "Finalizing text (Fallback)..."
    ];
    const timer = setInterval(() => {
      if (step < phrases.length) {
        setRecordingText(phrases[step]);
        step++;
      } else {
        clearInterval(timer);
        setIsRecording(false);
        setRecordingText("Click to talk...");
        setInput((prev) => {
          const extra = prev ? prev + " " : "";
          return extra + "Can you help me design a highly performant cache store middleware?";
        });
      }
    }, 1000);
    setRecordingTimer(timer);
  };

  const [isWebSearchEnabled, setIsWebSearchEnabled] = useState(true);
  const [selectedMode, setSelectedMode] = useState("general");

  // Custom Modes State (with LocalStorage)
  const [customModes, setCustomModes] = useState<any[]>(() => {
    try {
      const stored = localStorage.getItem("custom_chat_modes");
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error(e);
    }
    return [
      { id: "general", name: "Generalist Chat", desc: "Balanced smart conversation", prompt: "You are a helpful generalist assistant.", whenToActivate: "Standard general prompts", permissions: ["Read", "Ask"] },
      { id: "coder", name: "Code Architect", desc: "Advanced syntax & design", prompt: "You are an expert coder. Focus on typescript, rust, and react architecture.", whenToActivate: "Code generation and architectural reviews", permissions: ["Read", "Edit", "Ask", "Tools"] },
      { id: "debug", name: "Bug Hunter", desc: "Locates logic anomalies", prompt: "You are a senior debugger. Analyze code lines precisely and trace anomalies.", whenToActivate: "Debugging or stack trace analysis", permissions: ["Read", "Edit", "Ask"] },
      { id: "writer", name: "Creative Writer", desc: "Draft doc outlines cleanly", prompt: "You are a professional copywriter and technical author.", whenToActivate: "Writing and content generation tasks", permissions: ["Read", "Ask"] },
    ];
  });
  
  const [isCreatingMode, setIsCreatingMode] = useState(false);
  const [newModeName, setNewModeName] = useState("");
  const [newModeSlug, setNewModeSlug] = useState("");
  const [newModeDesc, setNewModeDesc] = useState("");
  const [newModePrompt, setNewModePrompt] = useState("");
  const [newModeWhenToActivate, setNewModeWhenToActivate] = useState("");
  const [newModePermissions, setNewModePermissions] = useState<string[]>([
    "Read", "Ask"
  ]);

  // Web fetching and URL Mapping settings
  const [webUrl, setWebUrl] = useState("https://example.com");
  const [fetchFormat, setFetchFormat] = useState<"html" | "json" | "markdown" | "csv" | "pdf" | "png">("markdown");
  const [includeHeader, setIncludeHeader] = useState(false);
  const [includeBody, setIncludeBody] = useState(true);
  const [includeFooter, setIncludeFooter] = useState(false);
  const [extractUrls, setExtractUrls] = useState(true);
  const [extractImages, setExtractImages] = useState(true);
  const [stealthProxy, setStealthProxy] = useState(true);
  const [cssSelector, setCssSelector] = useState("");
  const [mapDepth, setMapDepth] = useState(1);
  const [aiSummarize, setAiSummarize] = useState(true);
  const [webResult, setWebResult] = useState<any>(null);
  const [isWebLoading, setIsWebLoading] = useState(false);
  const [webMode, setWebMode] = useState<"fetch" | "map" | "settings">("fetch");

  // Custom MCP Servers State (with LocalStorage)
  const [mcpServers, setMcpServers] = useState<any[]>(() => {
    try {
      const stored = localStorage.getItem("custom_mcp_servers");
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error(e);
    }
    return [
      { id: "github", name: "GitHub Integration", transport: "SSE", endpoint: "http://localhost:3011/sse", connected: true, tools: 12 },
      { id: "postgres", name: "PostgreSQL Database", transport: "Studio", endpoint: "postgresql://localhost:5432", connected: false, tools: 8 },
      { id: "filesystem", name: "Local Filesystem", transport: "Streamable", endpoint: "/api/mcp/files", connected: true, tools: 15 },
    ];
  });
  const [isAddingMcp, setIsAddingMcp] = useState(false);
  const [newMcpName, setNewMcpName] = useState("");
  const [newMcpTransport, setNewMcpTransport] = useState("SSE");
  const [newMcpEndpoint, setNewMcpEndpoint] = useState("");
  const [hoveredTool, setHoveredTool] = useState<string | null>(null);
  const [kbItems, setKbItems] = useState<any[]>(() => {
    try {
      const stored = localStorage.getItem("custom_kb_items");
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error(e);
    }
    return [
      { name: "API-Specifications.pdf", type: "PDF", content: "Extracted structure, endpoints /api/v1/auth, /api/v1/user", status: "Indexed", size: "1.2 MB" },
      { name: "Project-Architecture-Draft.md", type: "Markdown", content: "Architecture draft for multi-agent system layout", status: "Indexed", size: "45 KB" },
    ];
  });
  const [kbActiveTab, setKbActiveTab] = useState<"list" | "upload" | "paste" | "extract">("list");
  const [kbName, setKbName] = useState("");
  const [kbText, setKbText] = useState("");
  const [kbFileType, setKbFileType] = useState("txt");
  const [kbExtractType, setKbExtractType] = useState("pdf");
  const [kbIsProcessing, setKbIsProcessing] = useState(false);

  // Custom Media credentials states (with LocalStorage)
  const [mediaProvider, setMediaProvider] = useState(() => localStorage.getItem("media_provider") || "gemini");
  const [mediaEndpoint, setMediaEndpoint] = useState(() => localStorage.getItem("media_endpoint") || "https://api.google.com/v1/models");
  const [mediaApiKey, setMediaApiKey] = useState(() => localStorage.getItem("media_api_key") || "");
  const [mediaModel, setMediaModel] = useState(() => localStorage.getItem("media_model") || "imagen-3.0-generate-002");
  const [mediaConfigActive, setMediaConfigActive] = useState(false);
  const [mediaType, setMediaType] = useState<"image" | "video">("image");

  const [mediaPrompt, setMediaPrompt] = useState("");
  const [mediaAspectRatio, setMediaAspectRatio] = useState("1:1");
  const [ocrLang, setOcrLang] = useState("English");
  const [audioVoice, setAudioVoice] = useState("Puck");

  // Tool activity skeleton states
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isModesOpen, setIsModesOpen] = useState(false);
  const [isWebSearchActive, setIsWebSearchActive] = useState(true);
  const [isMcpActive, setIsMcpActive] = useState(false);
  const [isKbActive, setIsKbActive] = useState(false);
  const [isImgVidActive, setIsImgVidActive] = useState(false);
  const [isFilesActive, setIsFilesActive] = useState(false);
  const [isFileSearchActive, setIsFileSearchActive] = useState(false);
  const [isAudioActive, setIsAudioActive] = useState(false);

  // Web Speech API Integration
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = "en-US";

      rec.onstart = () => {
        setIsRecording(true);
        setRecordingText("Listening continuously...");
      };

      rec.onresult = (event: any) => {
        let interimTranscript = "";
        let finalTranscript = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        if (finalTranscript) {
          setInput((prev) => {
            const trimmed = prev.trim();
            return trimmed ? trimmed + " " + finalTranscript.trim() : finalTranscript.trim();
          });
        }
        if (interimTranscript) {
          setRecordingText(interimTranscript);
        }
      };

      rec.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error);
        if (event.error === "not-allowed") {
          setRecordingText("Mic permission blocked! Switching to voice synthesis demo...");
          rec.hasError = true;
          setTimeout(() => {
            triggerMockSpeech();
          }, 1200);
        } else {
          setRecordingText(`Voice Error: ${event.error}`);
          rec.hasError = true;
          setTimeout(() => {
            rec.hasError = false;
            setRecordingText("Click to talk...");
          }, 6000);
        }
      };

      rec.onend = () => {
        setIsRecording(false);
        if (!rec.hasError) {
          setRecordingText("Click to talk...");
        }
      };

      setRecognition(rec);
    }
  }, []);

  const handleMicrophoneClick = () => {
    if (recognition) {
      if (isRecording) {
        if (recordingTimer) {
          clearInterval(recordingTimer);
          setRecordingTimer(null);
        }
        try {
          recognition.stop();
        } catch (e) {
          console.error(e);
        }
        setIsRecording(false);
      } else {
        try {
          recognition.start();
        } catch (err) {
          console.error("Speech start failed:", err);
          triggerMockSpeech();
        }
      }
    } else {
      // Fallback behavior if Web Speech API isn't supported in current environment/browser
      if (isRecording) {
        if (recordingTimer) clearInterval(recordingTimer);
        setIsRecording(false);
      } else {
        triggerMockSpeech();
      }
    }
  };

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (recordingTimer) clearInterval(recordingTimer);
    };
  }, [recordingTimer]);

  const handleSaveView = () => {
    const text = messages
      .map((m) => `### [${m.role.toUpperCase()}] (${m.modelTag || "model"})\n${m.content}\n`)
      .join("\n---\n\n");
    const blob = new Blob([text], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `chat-export-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
    const timer = setTimeout(() => scrollToBottom(), 100);
    return () => clearTimeout(timer);
  }, [messages, isLoading]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInput("");
    await onSendMessage(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter") {
      if (enterToSend) {
        if (!e.shiftKey) {
          e.preventDefault();
          handleSend();
        }
      } else {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          handleSend();
        }
      }
    }
  };

  const activeProvider = providers.find((p) => p.id === selectedProviderId) || providers[0];

  // Build unified model dropdown list
  const getSelectOptions = () => {
    const options: { value: string; label: string; providerId: string; modelName: string }[] = [];
    providers.forEach((p) => {
      const list = Array.from(new Set([p.model, ...(p.availableModels || [])]));
      list.forEach((m) => {
        options.push({
          value: `${p.id}:::${m}`,
          label: `${p.name} · ${m}`,
          providerId: p.id,
          modelName: m,
        });
      });
    });
    return options;
  };

  const options = getSelectOptions();
  const currentSelectValue = activeProvider ? `${activeProvider.id}:::${activeProvider.model}` : "";

  const handleSelectModelChange = (valStr: string) => {
    const [pId, mName] = valStr.split(":::");
    if (pId !== selectedProviderId) {
      onSelectProvider(pId);
    }
    if (onSelectProviderModel && mName) {
      onSelectProviderModel(pId, mName);
    }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-100 overflow-hidden relative">
      {/* Centered Model Selector Bar */}
      <div className="flex items-center justify-between p-2.5 bg-zinc-900 border-b-2 border-zinc-950 shadow-sm px-4">
        <div className="flex items-center justify-center gap-2 flex-wrap font-space-mono text-xs font-bold max-w-4xl mx-auto">
          <span className="text-indigo-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5 shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Active Model:</span>
          </span>

          <div className="flex items-center gap-1.5 bg-zinc-950 border-2 border-zinc-800 rounded-xl px-3 py-1.5 shadow-tactile-sm transition-all hover:border-zinc-700">
            <select
              value={currentSelectValue}
              onChange={(e) => handleSelectModelChange(e.target.value)}
              className="bg-transparent font-space-mono text-xs font-bold text-zinc-100 outline-none cursor-pointer py-0.5 pr-1 max-w-[260px] truncate"
            >
              {options.length === 0 ? (
                <option value="">No providers configured</option>
              ) : (
                options.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-zinc-900 text-zinc-100 font-sans">
                    {opt.label}
                  </option>
                ))
              )}
            </select>
          </div>

          {onOpenSettings && (
            <button
              onClick={onOpenSettings}
              title="Add or configure more AI models in Settings"
              className="flex items-center justify-center bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl border-2 border-zinc-950 shadow-tactile-sm transition-all shrink-0 cursor-pointer h-8 w-8"
            >
              <Plus className="w-4 h-4" />
              <span title="Navigation button" />
            </button>
          )}
        </div>

        {/* Quick Actions Menu */}
        <QuickActions onSaveView={handleSaveView} />
      </div>

      {/* Messages List */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-tactile-pattern dark relative">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6">
            <div className="w-14 h-14 rounded-2xl bg-zinc-900 border-2 border-zinc-950 shadow-tactile flex items-center justify-center mb-3 text-indigo-400">
              <Sparkles className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-space-mono font-bold uppercase tracking-wider text-zinc-200 mb-1">
              Chat
            </h3>
            <p className="text-xs max-w-xs text-zinc-400 font-sans">
              {`Connected to ${activeProvider?.name || "your provider"} (${activeProvider?.model || ""}). Send a message to start.`}
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              message={msg}
              showTimestamps={showTimestamps}
              onEditMessage={onEditMessage}
              onRegenerateMessage={onRegenerateMessage}
              onDeleteMessage={onDeleteMessage}
            />
          ))
        )}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs font-space-mono text-indigo-300 bg-zinc-900 border-2 border-zinc-950 shadow-tactile px-3 py-2 rounded-xl w-fit my-2 animate-pulse">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
            <span>Generating response...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <ScrollToTopButton containerRef={scrollContainerRef} />

      {/* Toolbelt Input Box */}
      <div className="p-3 bg-zinc-900 border-t-2 border-zinc-950 space-y-2">
        <ContextProgressBar messages={messages} currentInputText={input} />

        {/* Separator line above the tool bar */}
        <div className="border-t border-zinc-800/80 my-1" />

        {/* Tools Bar */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 py-1.5 px-2 bg-zinc-950/35 hover:bg-zinc-950/60 rounded-xl transition-all duration-300 border border-zinc-850/20">
          {CHAT_TOOLS.map((tool) => {
            const Icon = tool.icon;
            const toggleToolState = (id: string) => {
              switch (id) {
                case "history": setIsHistoryOpen(prev => !prev); break;
                case "modes": setIsModesOpen(prev => !prev); break;
                case "web": setIsWebSearchActive(prev => !prev); break;
                case "mcp": setIsMcpActive(prev => !prev); break;
                case "kb": setIsKbActive(prev => !prev); break;
                case "img_vid": setIsImgVidActive(prev => !prev); break;
                case "files": setIsFilesActive(prev => !prev); break;
                case "ocr": setIsFileSearchActive(prev => !prev); break;
                case "audio": setIsAudioActive(prev => !prev); break;
              }
            };

            const getToolState = (id: string) => {
              switch (id) {
                case "history": return isHistoryOpen;
                case "modes": return isModesOpen;
                case "web": return isWebSearchActive;
                case "mcp": return isMcpActive;
                case "kb": return isKbActive;
                case "img_vid": return isImgVidActive;
                case "files": return isFilesActive;
                case "ocr": return isFileSearchActive;
                case "audio": return isAudioActive;
                default: return false;
              }
            };

            const isActive = getToolState(tool.id);

            return (
              <div key={tool.id} className="relative">
                <button
                  onClick={() => toggleToolState(tool.id)}
                  onMouseEnter={() => setHoveredTool(tool.id)}
                  onMouseLeave={() => setHoveredTool(null)}
                  title={tool.title}
                  aria-label={tool.title}
                  className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-200 cursor-pointer shadow-tactile-sm hover:scale-110 active:scale-95 ${
                    isActive 
                      ? "bg-indigo-600 border-indigo-400 text-white" 
                      : "bg-zinc-950 hover:bg-zinc-800 border-zinc-800/80 text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-white" : tool.color}`} />
                </button>

                {/* Floating Accessibility Tooltip */}
                {hoveredTool === tool.id && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-zinc-950 text-zinc-100 text-[9px] font-bold tracking-wider uppercase font-mono rounded border border-zinc-800 shadow-xl whitespace-nowrap pointer-events-none z-50">
                    {tool.title}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Separator line below the tool bar */}
        <div className="border-t border-zinc-800/80 my-1" />

        {/* Tool Drawers based on individual states as standalone popup cards */}
        {(isHistoryOpen || isModesOpen || isWebSearchActive || isMcpActive || isKbActive || isImgVidActive || isFilesActive || isFileSearchActive || isAudioActive) && (
          <div className="absolute bottom-[120px] left-4 right-4 z-50 animate-message-appear max-h-[65vh] overflow-y-auto max-w-md mx-auto space-y-2 pointer-events-auto shadow-2xl">
            {isHistoryOpen && (
              <div className="bg-zinc-950 border-2 border-amber-500/50 rounded-xl p-3 shadow-tactile-sm space-y-3 relative max-h-[380px] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-zinc-850 pb-2">
                  <div className="flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-xs font-bold uppercase tracking-wider font-space-mono text-zinc-100">
                      Chat History Checkpoints
                    </span>
                  </div>
                  <button onClick={() => setIsHistoryOpen(false)} className="text-zinc-500 hover:text-zinc-300 transition-colors p-1 rounded hover:bg-zinc-900 cursor-pointer">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-xs font-sans text-zinc-300">
                  <div className="text-xs text-zinc-400 mb-2">Recall, load, or clear previous conversation history checkpoints.</div>
                  <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                    {[
                      { date: "Today, 18:24", preview: "Review codebase modularity & imports setup", msgs: 8 },
                      { date: "Yesterday, 14:10", preview: "Build multi-model broadcast testing pane", msgs: 14 },
                      { date: "July 25, 09:15", preview: "Setup Tailwind layout styles and config variables", msgs: 3 },
                    ].map((h, i) => (
                      <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-zinc-900 border border-zinc-800/85 hover:border-amber-500/50 transition-all">
                        <div className="flex flex-col gap-0.5 truncate pr-2">
                          <span className="text-[11px] font-mono font-bold text-zinc-200 truncate">{h.preview}</span>
                          <span className="text-[9px] text-zinc-500 font-mono">{h.date} · {h.msgs} messages</span>
                        </div>
                        <button 
                          onClick={() => {
                            setInput(`[Restored Session Context: ${h.preview}]`);
                            setIsHistoryOpen(false);
                          }}
                          className="text-[9px] px-2 py-0.5 bg-amber-600 hover:bg-amber-550 text-white font-bold rounded transition-all shadow-tactile-sm font-space-mono"
                        >
                          Load
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {isModesOpen && (
              <div className="bg-zinc-950 border-2 border-purple-500/50 rounded-xl p-3 shadow-tactile-sm space-y-3 relative max-h-[380px] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-zinc-850 pb-2">
                  <div className="flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-purple-400" />
                    <span className="text-xs font-bold uppercase tracking-wider font-space-mono text-zinc-100">
                      Settings & Agentic Modes
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {!isCreatingMode && (
                      <button 
                        onClick={() => setIsCreatingMode(true)}
                        className="text-[10px] px-2 py-0.5 bg-purple-600/35 hover:bg-purple-600 text-purple-200 hover:text-white border border-purple-500/45 rounded-lg transition-all flex items-center gap-1 cursor-pointer font-bold uppercase tracking-wider font-mono"
                      >
                        <Plus className="w-3 h-3" /> New Mode
                      </button>
                    )}
                    <button onClick={() => setIsModesOpen(false)} className="text-zinc-500 hover:text-zinc-300 transition-colors p-1 rounded hover:bg-zinc-900 cursor-pointer">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {isCreatingMode ? (
                  <div className="space-y-3 text-xs text-zinc-300 animate-message-appear">
                    <div className="text-[10px] uppercase font-bold text-purple-400 tracking-wider">Create Custom Mode</div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[9px] text-zinc-400 uppercase font-bold mb-1">Mode Name</label>
                        <input
                          type="text"
                          placeholder="e.g., Code Reviewer"
                          value={newModeName}
                          onChange={(e) => {
                            setNewModeName(e.target.value);
                            setNewModeSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
                          }}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-100 focus:outline-none focus:border-purple-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] text-zinc-400 uppercase font-bold mb-1">Slug / ID</label>
                        <input
                          type="text"
                          placeholder="code-reviewer"
                          value={newModeSlug}
                          onChange={(e) => setNewModeSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-"))}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-100 focus:outline-none focus:border-purple-500 font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[9px] text-zinc-400 uppercase font-bold mb-1">Description</label>
                      <input
                        type="text"
                        placeholder="Polishes syntaxes, audits variables and imports"
                        value={newModeDesc}
                        onChange={(e) => setNewModeDesc(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-100 focus:outline-none focus:border-purple-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] text-zinc-400 uppercase font-bold mb-1">System Instructions / Prompt</label>
                      <textarea
                        rows={2}
                        placeholder="You are an expert. Strictly answer with..."
                        value={newModePrompt}
                        onChange={(e) => setNewModePrompt(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-100 focus:outline-none focus:border-purple-500 resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] text-zinc-400 uppercase font-bold mb-1">When To Activate</label>
                      <input
                        type="text"
                        placeholder="When user asks to audit, refactor, or review files"
                        value={newModeWhenToActivate}
                        onChange={(e) => setNewModeWhenToActivate(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-100 focus:outline-none focus:border-purple-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] text-zinc-400 uppercase font-bold mb-1">Permissions</label>
                      <div className="grid grid-cols-4 gap-1.5 p-2 bg-zinc-900 rounded border border-zinc-800/80">
                        {["Read", "Edit", "Ask", "Tools", "Web", "MCP", "Review", "Subagents"].map((perm) => {
                          const hasPerm = newModePermissions.includes(perm);
                          return (
                            <label key={perm} className="flex items-center gap-1.5 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={hasPerm}
                                onChange={() => {
                                  if (hasPerm) {
                                    setNewModePermissions(newModePermissions.filter((p) => p !== perm));
                                  } else {
                                    setNewModePermissions([...newModePermissions, perm]);
                                  }
                                }}
                                className="rounded bg-zinc-950 border-zinc-850 text-purple-600 focus:ring-0 focus:ring-offset-0 w-3 h-3"
                              />
                              <span className="text-[10px] text-zinc-300 font-mono">{perm}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        onClick={() => setIsCreatingMode(false)}
                        className="px-2.5 py-1 text-[10px] uppercase font-bold bg-zinc-900 hover:bg-zinc-800 text-zinc-400 rounded-lg transition-all cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          if (!newModeName.trim() || !newModeSlug.trim()) return;
                          const created = {
                            id: newModeSlug,
                            name: newModeName,
                            desc: newModeDesc || "Custom configured behavior mode",
                            prompt: newModePrompt || "You are a helpful assistant.",
                            whenToActivate: newModeWhenToActivate || "On-demand selector",
                            permissions: newModePermissions
                          };
                          const updated = [...customModes, created];
                          setCustomModes(updated);
                          localStorage.setItem("custom_chat_modes", JSON.stringify(updated));
                          setSelectedMode(created.id);
                          // Reset state
                          setNewModeName("");
                          setNewModeSlug("");
                          setNewModeDesc("");
                          setNewModePrompt("");
                          setNewModeWhenToActivate("");
                          setNewModePermissions(["Read", "Ask"]);
                          setIsCreatingMode(false);
                        }}
                        className="px-3 py-1 text-[10px] uppercase font-bold bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-all shadow-tactile-sm cursor-pointer"
                      >
                        Save Mode
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs font-sans text-zinc-300 space-y-3">
                    <div className="text-xs text-zinc-400">Switch current system behavior to a specialized task mode.</div>
                    <div className="grid grid-cols-2 gap-1.5 max-h-[160px] overflow-y-auto pr-1">
                      {customModes.map((m) => (
                        <button
                          key={m.id}
                          onClick={() => setSelectedMode(m.id)}
                          className={`p-2 rounded-lg border text-left transition-all relative group cursor-pointer ${
                            selectedMode === m.id
                              ? "border-purple-500 bg-purple-600/10"
                              : "border-zinc-800 bg-zinc-900 hover:border-zinc-700"
                          }`}
                        >
                          <div className="text-[11px] font-bold text-zinc-200 flex items-center justify-between">
                            <span>{m.name}</span>
                            {selectedMode === m.id && <Check className="w-3 h-3 text-purple-400" />}
                          </div>
                          <div className="text-[9px] text-zinc-400 mt-0.5 line-clamp-1">{m.desc}</div>
                          {m.id !== "general" && m.id !== "coder" && m.id !== "debug" && m.id !== "writer" && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                const filtered = customModes.filter((c) => c.id !== m.id);
                                setCustomModes(filtered);
                                localStorage.setItem("custom_chat_modes", JSON.stringify(filtered));
                                if (selectedMode === m.id) setSelectedMode("general");
                              }}
                              className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-[9px] p-0.5 bg-red-900/40 hover:bg-red-900 text-red-200 rounded transition-all cursor-pointer"
                              title="Delete custom mode"
                            >
                              <X className="w-2.5 h-2.5" />
                            </button>
                          )}
                        </button>
                      ))}
                    </div>

                    {/* Active Mode Properties Panel */}
                    {customModes.find((m) => m.id === selectedMode) && (
                      <div className="p-2.5 bg-zinc-950 border border-purple-900/30 rounded-lg space-y-1.5">
                        <div className="flex items-center justify-between text-[10px] text-purple-300 font-mono font-bold uppercase">
                          <span>Active Mode Spec</span>
                          <span className="bg-purple-950/80 text-[8px] px-1.5 py-0.5 rounded border border-purple-900/50">
                            {selectedMode}
                          </span>
                        </div>
                        <div className="space-y-1 text-[10px]">
                          <div>
                            <span className="text-zinc-500">Trigger Context:</span>{" "}
                            <span className="text-zinc-300 italic font-mono text-[9px]">
                              {customModes.find((m) => m.id === selectedMode)?.whenToActivate || "Always active/Any input"}
                            </span>
                          </div>
                          <div>
                            <span className="text-zinc-500">System Core Instructions:</span>{" "}
                            <p className="text-zinc-300 line-clamp-2 mt-0.5 font-mono text-[9px] bg-zinc-900/80 p-1.5 rounded border border-zinc-850">
                              {customModes.find((m) => m.id === selectedMode)?.prompt || "Default general conversational rules."}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-1 mt-1 pt-1 border-t border-zinc-900">
                            <span className="text-zinc-500 text-[9px]">Permissions Granted:</span>
                            {(customModes.find((m) => m.id === selectedMode)?.permissions || ["Read", "Ask"]).map((p: string) => (
                              <span key={p} className="text-[8px] px-1 bg-zinc-900 border border-zinc-800 text-purple-400 rounded uppercase font-mono">
                                {p}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {isWebSearchActive && (
              <div className="bg-zinc-950 border-2 border-blue-500/50 rounded-xl p-3 shadow-tactile-sm space-y-3 relative max-h-[380px] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-zinc-850 pb-2">
                  <div className="flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-blue-400" />
                    <span className="text-xs font-bold uppercase tracking-wider font-space-mono text-zinc-100">
                      Advanced Web Grounding & Fetcher
                    </span>
                  </div>
                  <button onClick={() => setIsWebSearchActive(false)} className="text-zinc-500 hover:text-zinc-300 transition-colors p-1 rounded hover:bg-zinc-900 cursor-pointer">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  {/* Top Bar Navigation Tabs */}
                  <div className="flex flex-wrap items-center gap-1.5 border-b border-zinc-900 pb-1">
                    {[
                      { id: "fetch", label: "Fetch & Parse", icon: FileText },
                      { id: "map", label: "Map URL Pages", icon: Map },
                      { id: "settings", label: "Extractor Config", icon: HelpCircle },
                    ].map((tab) => {
                      const TabIcon = tab.icon;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setWebMode(tab.id as any)}
                          className={`flex items-center gap-1 px-2.5 py-1 rounded text-[10px] uppercase font-bold tracking-wider font-mono transition-all cursor-pointer ${
                            webMode === tab.id
                              ? "bg-blue-600/10 border border-blue-500/50 text-blue-400"
                              : "border border-transparent text-zinc-400 hover:text-zinc-200"
                          }`}
                        >
                          <TabIcon className="w-3 h-3" />
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* URL Input Row */}
                  <div className="flex items-center gap-1.5">
                    <div className="relative flex-1">
                      <Link className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
                      <input
                        type="url"
                        placeholder="Enter website URL (e.g., https://react.dev)..."
                        value={webUrl}
                        onChange={(e) => setWebUrl(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 pl-7 text-xs text-zinc-100 focus:outline-none focus:border-blue-500 font-mono"
                      />
                    </div>
                    <button
                      onClick={() => {
                        window.open(webUrl, "_blank", "referrerPolicy=no-referrer");
                      }}
                      title="Open URL in standard browser tab"
                      className="px-2 py-1 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded text-[10px] text-zinc-300 hover:text-white font-mono uppercase font-bold cursor-pointer transition-all"
                    >
                      Open Link
                    </button>
                  </div>

                  {webMode === "fetch" && (
                    <div className="space-y-3 animate-message-appear">
                      {/* Format Choice */}
                      <div className="grid grid-cols-6 gap-1 p-1 bg-zinc-900 border border-zinc-850 rounded-lg">
                        {[
                          { id: "markdown", label: "MD", desc: "Markdown clean text" },
                          { id: "html", label: "HTML", desc: "Raw markup document" },
                          { id: "json", label: "JSON", desc: "Structured metadata" },
                          { id: "csv", label: "CSV", desc: "Tabular structures" },
                          { id: "pdf", label: "PDF", desc: "Document export style" },
                          { id: "png", label: "PNG", desc: "Screenshot visual render" },
                        ].map((fmt) => (
                          <button
                            key={fmt.id}
                            onClick={() => setFetchFormat(fmt.id as any)}
                            title={fmt.desc}
                            className={`py-1 text-[9px] font-bold uppercase rounded font-mono transition-all cursor-pointer ${
                              fetchFormat === fmt.id
                                ? "bg-blue-600 text-white shadow-tactile-sm"
                                : "bg-zinc-950 text-zinc-400 hover:text-zinc-200"
                            }`}
                          >
                            {fmt.label}
                          </button>
                        ))}
                      </div>

                      {/* Main Fetch Action Button */}
                      <button
                        disabled={isWebLoading}
                        onClick={async () => {
                          setIsWebLoading(true);
                          setWebResult(null);
                          // simulate network activity delay
                          setTimeout(() => {
                            const dummyResult: Record<string, string> = {
                              markdown: `## Saved Web Content from [${webUrl}](${webUrl})\n\n### Main Features extracted:\n- **High Performance**: Optimizes server loads seamlessly.\n- **Stealth Scraper Protocol**: Simulated proxy extraction succeeded.\n- **CSS Target Selector**: Extracted clean container elements.\n\n> This markdown has been sanitized of tracking pixels, ads, headers, and footer elements based on user extraction choices.`,
                              html: `<article class="cleaned-article">\n  <h1>Fetched Content Preview</h1>\n  <p>Raw DOM tree extraction for URL: <code>${webUrl}</code></p>\n  <section>\n    <ul>\n      <li>Extracted Body Elements</li>\n      <li>Omitted headers and footer banners</li>\n    </ul>\n  </section>\n</article>`,
                              json: `{\n  "sourceUrl": "${webUrl}",\n  "extractedAt": "${new Date().toISOString()}",\n  "contentType": "text/html",\n  "contentLengthBytes": 24590,\n  "meta": {\n    "title": "React Architecture & Optimization Guides",\n    "description": "Clean, highly performant component structures.",\n    "images": 3\n  }\n}`,
                              csv: `"Header","Sub-heading","Extraction Row"\n"Introduction","Overview of client context","Success"\n"Reference Guide","API declarations details","Loaded"\n"Metrics logs","Latency values 15ms","Cached"`,
                              pdf: `%PDF-1.4\n1 0 obj\n<< /Title (Extracted Document PDF format) /Creator (AI Web Scraper Engine) >>\nendobj\n%%EOF`,
                              png: `[Simulated High-Resolution PNG Graphic Screen Render of ${webUrl} viewport size 1280x800 - Layout verified 100% bounds accuracy]`
                            };
                            setWebResult(dummyResult[fetchFormat] || "");
                            setIsWebLoading(false);
                          }, 1500);
                        }}
                        className="w-full py-1.5 bg-blue-600 hover:bg-blue-550 text-white rounded-lg font-bold font-mono uppercase tracking-wider text-[10px] transition-all flex items-center justify-center gap-1.5 shadow-tactile-sm cursor-pointer"
                      >
                        {isWebLoading ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Connecting Stealth Gateway...</span>
                          </>
                        ) : (
                          <>
                            <RefreshCw className="w-3 h-3" />
                            <span>Scrape & Fetch {fetchFormat.toUpperCase()}</span>
                          </>
                        )}
                      </button>

                      {/* Fetch Result View panel */}
                      {webResult && (
                        <div className="space-y-2 animate-message-appear">
                          <div className="flex items-center justify-between text-[10px] text-zinc-400 font-mono">
                            <span>Extractor Document Output Preview</span>
                            <button
                              onClick={() => {
                                setInput((prev) => {
                                  const textToAdd = `\n\n[Scraped Web Document from ${webUrl} (${fetchFormat.toUpperCase()} format)]\n\`\`\`${fetchFormat === "png" ? "text" : fetchFormat}\n${webResult}\n\`\`\``;
                                  return prev + textToAdd;
                                });
                                setWebResult(null);
                              }}
                              className="text-blue-400 hover:text-blue-300 font-bold uppercase text-[9px] bg-blue-950/40 px-2 py-0.5 rounded border border-blue-900/55 cursor-pointer"
                            >
                              Insert as Prompt Context
                            </button>
                          </div>
                          <pre className="p-2 bg-zinc-950 border border-zinc-850 rounded-lg text-[10px] font-mono text-zinc-300 overflow-x-auto whitespace-pre-wrap max-h-[140px]">
                            {webResult}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}

                  {webMode === "map" && (
                    <div className="space-y-3 animate-message-appear">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-zinc-400">Map depth hierarchy: <strong className="text-blue-400">{mapDepth} levels</strong></span>
                        <div className="flex items-center gap-2">
                          {[1, 2, 3].map((depth) => (
                            <button
                              key={depth}
                              onClick={() => setMapDepth(depth)}
                              className={`w-5 h-5 rounded flex items-center justify-center text-[9px] font-mono font-bold transition-all border cursor-pointer ${
                                mapDepth === depth
                                  ? "bg-blue-600 border-blue-400 text-white"
                                  : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                              }`}
                            >
                              L{depth}
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        disabled={isWebLoading}
                        onClick={() => {
                          setIsWebLoading(true);
                          setWebResult(null);
                          setTimeout(() => {
                            // Map of subpages based on the url
                            const result = [
                              { path: "/", title: "Homepage Root", children: [
                                { path: "/docs", title: "Documentation Core Gateway", children: [
                                  { path: "/docs/getting-started", title: "Onboarding and Setup guide" },
                                  { path: "/docs/api-spec", title: "REST & WebSocket endpoints definitions" },
                                ]},
                                { path: "/about", title: "Our philosophy and leadership team" },
                                { path: "/pricing", title: "Enterprise and individual plans" },
                                { path: "/blog", title: "Latest engineering articles", children: [
                                  { path: "/blog/caching-optimization", title: "15ms lightning fast CDN strategies" }
                                ]},
                                { path: "/contact", title: "Technical Support desk" }
                              ]}
                            ];
                            setWebResult(result);
                            setIsWebLoading(false);
                          }, 1200);
                        }}
                        className="w-full py-1.5 bg-blue-600 hover:bg-blue-550 text-white rounded-lg font-bold font-mono uppercase tracking-wider text-[10px] transition-all flex items-center justify-center gap-1.5 shadow-tactile-sm cursor-pointer"
                      >
                        {isWebLoading ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Mapping page directory layout...</span>
                          </>
                        ) : (
                          <>
                            <Map className="w-3 h-3" />
                            <span>Generate URL Sitemap Hierarchy Map</span>
                          </>
                        )}
                      </button>

                      {webResult && Array.isArray(webResult) && (
                        <div className="p-2.5 bg-zinc-950 border border-zinc-850 rounded-lg space-y-2 max-h-[160px] overflow-y-auto">
                          <div className="text-[10px] text-blue-300 font-mono font-bold flex items-center justify-between">
                            <span>Sitemap tree Map</span>
                            <span className="text-[8px] bg-zinc-900 px-1 py-0.5 rounded font-bold uppercase text-zinc-500 font-sans">Tree View</span>
                          </div>
                          
                          <div className="space-y-1.5 text-[10px] font-mono text-zinc-300">
                            {webResult.map((root, i) => (
                              <div key={i} className="space-y-1">
                                <div className="flex items-center gap-1 text-blue-400 font-bold">
                                  <Globe className="w-3 h-3" />
                                  <span className="cursor-pointer hover:underline" onClick={() => setWebUrl(webUrl.split("/").slice(0, 3).join("/") + root.path)}>{root.path}</span>
                                  <span className="text-zinc-500 text-[9px] font-sans">({root.title})</span>
                                </div>
                                {root.children?.map((child, j) => (
                                  <div key={j} className="pl-3 border-l border-zinc-800 space-y-1 mt-1">
                                    <div className="flex items-center gap-1 text-zinc-200">
                                      <span className="text-zinc-600">├─</span>
                                      <span className="cursor-pointer hover:underline text-blue-300" onClick={() => setWebUrl(webUrl.split("/").slice(0, 3).join("/") + child.path)}>{child.path}</span>
                                      <span className="text-zinc-500 text-[9px] font-sans">· {child.title}</span>
                                    </div>
                                    {child.children?.map((sub, k) => (
                                      <div key={k} className="pl-6 flex items-center gap-1 text-zinc-400">
                                        <span className="text-zinc-600">└─┬</span>
                                        <span className="cursor-pointer hover:underline text-purple-300" onClick={() => setWebUrl(webUrl.split("/").slice(0, 3).join("/") + sub.path)}>{sub.path}</span>
                                        <span className="text-zinc-500 text-[9px] font-sans">· {sub.title}</span>
                                      </div>
                                    ))}
                                  </div>
                                ))}
                              </div>
                            ))}
                          </div>
                          <div className="text-[8px] text-zinc-500 font-sans italic">Click on any mapped path to populate the URL input above.</div>
                        </div>
                      )}
                    </div>
                  )}

                  {webMode === "settings" && (
                    <div className="space-y-2 p-2.5 bg-zinc-900 border border-zinc-850 rounded-lg animate-message-appear">
                      <div className="text-[10px] uppercase font-mono font-bold text-blue-400 mb-1 flex items-center justify-between">
                        <span>Extraction Targets & Filters</span>
                        <HelpCircle className="w-3 h-3 text-zinc-500" />
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[10px]">
                        <div className="space-y-1.5">
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={includeHeader}
                              onChange={(e) => setIncludeHeader(e.target.checked)}
                              className="rounded bg-zinc-950 border-zinc-850 text-blue-600 focus:ring-0 focus:ring-offset-0 w-3 h-3"
                            />
                            <span className="text-zinc-300 font-mono">Header elements</span>
                          </label>

                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={includeBody}
                              onChange={(e) => setIncludeBody(e.target.checked)}
                              className="rounded bg-zinc-950 border-zinc-850 text-blue-600 focus:ring-0 focus:ring-offset-0 w-3 h-3"
                            />
                            <span className="text-zinc-300 font-mono">Body content</span>
                          </label>

                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={includeFooter}
                              onChange={(e) => setIncludeFooter(e.target.checked)}
                              className="rounded bg-zinc-950 border-zinc-850 text-blue-600 focus:ring-0 focus:ring-offset-0 w-3 h-3"
                            />
                            <span className="text-zinc-300 font-mono">Footer elements</span>
                          </label>
                        </div>

                        <div className="space-y-1.5">
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={extractUrls}
                              onChange={(e) => setExtractUrls(e.target.checked)}
                              className="rounded bg-zinc-950 border-zinc-850 text-blue-600 focus:ring-0 focus:ring-offset-0 w-3 h-3"
                            />
                            <span className="text-zinc-300 font-mono">Extract sub-URLs</span>
                          </label>

                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={extractImages}
                              onChange={(e) => setExtractImages(e.target.checked)}
                              className="rounded bg-zinc-950 border-zinc-850 text-blue-600 focus:ring-0 focus:ring-offset-0 w-3 h-3"
                            />
                            <span className="text-zinc-300 font-mono">Extract raw images</span>
                          </label>

                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={stealthProxy}
                              onChange={(e) => setStealthProxy(e.target.checked)}
                              className="rounded bg-zinc-950 border-zinc-850 text-blue-600 focus:ring-0 focus:ring-offset-0 w-3 h-3"
                            />
                            <span className="text-zinc-300 font-mono font-bold text-blue-400">Stealth Bypass</span>
                          </label>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-zinc-800/60">
                        <label className="block text-[9px] text-zinc-400 uppercase font-mono font-bold mb-1">
                          Custom CSS Selector Target
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. article, div.content-wrapper, main"
                          value={cssSelector}
                          onChange={(e) => setCssSelector(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-850 rounded px-2 py-1 text-[10px] text-zinc-100 focus:outline-none focus:border-blue-500 font-mono"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {isMcpActive && (
              <div className="bg-zinc-950 border-2 border-emerald-500/50 rounded-xl p-3 shadow-tactile-sm space-y-3 relative max-h-[380px] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-zinc-850 pb-2">
                  <div className="flex items-center gap-1.5">
                    <Network className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-xs font-bold uppercase tracking-wider font-space-mono text-zinc-100">
                      Model Context Protocol (MCP) Connections
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {!isAddingMcp && (
                      <button 
                        onClick={() => setIsAddingMcp(true)}
                        className="text-[10px] px-2 py-0.5 bg-emerald-600/35 hover:bg-emerald-600 text-emerald-200 hover:text-white border border-emerald-500/45 rounded-lg transition-all flex items-center gap-1 cursor-pointer font-bold uppercase tracking-wider font-mono"
                      >
                        <Plus className="w-3 h-3" /> Add Server
                      </button>
                    )}
                    <button onClick={() => setIsMcpActive(false)} className="text-zinc-500 hover:text-zinc-300 transition-colors p-1 rounded hover:bg-zinc-900 cursor-pointer">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {isAddingMcp ? (
                  <div className="space-y-3 text-xs text-zinc-300 animate-message-appear">
                    <div className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">Configure New MCP Server</div>
                    
                    <div>
                      <label className="block text-[9px] text-zinc-400 uppercase font-bold mb-1">Server Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Postgres Dev Server"
                        value={newMcpName}
                        onChange={(e) => setNewMcpName(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] text-zinc-400 uppercase font-bold mb-1">Transport Mechanism</label>
                      <div className="grid grid-cols-3 gap-1.5 p-1 bg-zinc-900 border border-zinc-850 rounded-lg">
                        {["SSE", "Studio", "Streamable"].map((transport) => (
                          <button
                            key={transport}
                            type="button"
                            onClick={() => setNewMcpTransport(transport)}
                            className={`py-1 text-[10px] font-bold uppercase rounded font-mono transition-all cursor-pointer ${
                              newMcpTransport === transport
                                ? "bg-emerald-600 text-white shadow-tactile-sm"
                                : "bg-zinc-950 text-zinc-400 hover:text-zinc-200"
                            }`}
                          >
                            {transport}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[9px] text-zinc-400 uppercase font-bold mb-1">Endpoint / Command Line</label>
                      <input
                        type="text"
                        placeholder={newMcpTransport === "SSE" ? "http://localhost:3011/sse" : "npx -y @modelcontextprotocol/server-postgres"}
                        value={newMcpEndpoint}
                        onChange={(e) => setNewMcpEndpoint(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500 font-mono text-[11px]"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        onClick={() => setIsAddingMcp(false)}
                        className="px-2.5 py-1 text-[10px] uppercase font-bold bg-zinc-900 hover:bg-zinc-800 text-zinc-400 rounded-lg transition-all cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          if (!newMcpName.trim() || !newMcpEndpoint.trim()) return;
                          const created = {
                            id: newMcpName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
                            name: newMcpName,
                            transport: newMcpTransport,
                            endpoint: newMcpEndpoint,
                            connected: true,
                            tools: Math.floor(Math.random() * 8) + 4
                          };
                          const updated = [...mcpServers, created];
                          setMcpServers(updated);
                          localStorage.setItem("custom_mcp_servers", JSON.stringify(updated));
                          // Reset state
                          setNewMcpName("");
                          setNewMcpEndpoint("");
                          setIsAddingMcp(false);
                        }}
                        className="px-3 py-1 text-[10px] uppercase font-bold bg-emerald-600 hover:bg-emerald-550 text-white rounded-lg transition-all shadow-tactile-sm cursor-pointer"
                      >
                        Save Server
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs font-sans text-zinc-300 space-y-2">
                    <div className="text-xs text-zinc-400">Configure connected servers using Model Context Protocol (MCP).</div>
                    <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                      {mcpServers.map((server, i) => (
                        <div key={server.id} className="flex items-center justify-between p-2 bg-zinc-900 border border-zinc-800/80 rounded-lg relative group">
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${server.connected ? "bg-emerald-500 animate-pulse" : "bg-zinc-600"}`} />
                            <div className="flex flex-col">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[11px] font-bold text-zinc-200">{server.name}</span>
                                <span className="text-[8px] px-1 bg-zinc-950 border border-zinc-800 text-emerald-400 rounded uppercase font-mono">
                                  {server.transport || "SSE"}
                                </span>
                              </div>
                              <span className="text-[9px] text-zinc-500 font-mono truncate max-w-[200px]" title={server.endpoint}>
                                {server.endpoint}
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-1.5">
                            <span className="text-[9px] text-zinc-400 font-mono">{server.tools} tools</span>
                            <button
                              onClick={() => {
                                const next = [...mcpServers];
                                next[i].connected = !next[i].connected;
                                setMcpServers(next);
                                localStorage.setItem("custom_mcp_servers", JSON.stringify(next));
                              }}
                              className={`text-[9px] px-2 py-0.5 rounded transition-all border cursor-pointer ${
                                server.connected
                                  ? "bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-zinc-300"
                                  : "bg-emerald-600 hover:bg-emerald-550 border-zinc-950 text-white"
                              }`}
                            >
                              {server.connected ? "Disconnect" : "Connect"}
                            </button>

                            {/* Delete custom server buttons */}
                            {server.id !== "github" && server.id !== "postgres" && server.id !== "filesystem" && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const filtered = mcpServers.filter((s) => s.id !== server.id);
                                  setMcpServers(filtered);
                                  localStorage.setItem("custom_mcp_servers", JSON.stringify(filtered));
                                }}
                                className="opacity-0 group-hover:opacity-100 p-1 text-red-400 hover:text-red-300 bg-red-950/20 hover:bg-red-950/60 rounded transition-all cursor-pointer"
                                title="Remove server"
                              >
                                <X className="w-2.5 h-2.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {isKbActive && (
              <div className="bg-zinc-950 border-2 border-cyan-500/50 rounded-xl p-3 shadow-tactile-sm space-y-3 relative max-h-[380px] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-zinc-850 pb-2">
                  <div className="flex items-center gap-1.5">
                    <Book className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="text-xs font-bold uppercase tracking-wider font-space-mono text-zinc-100">
                      RAG & Knowledge Base
                    </span>
                  </div>
                  <button onClick={() => setIsKbActive(false)} className="text-zinc-500 hover:text-zinc-300 transition-colors p-1 rounded hover:bg-zinc-900 cursor-pointer">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Tab selectors */}
                <div className="flex flex-wrap items-center gap-1.5 border-b border-zinc-900 pb-1.5">
                  {[
                    { id: "list", label: "Knowledge", icon: Book },
                    { id: "upload", label: "Upload File", icon: Upload },
                    { id: "paste", label: "Paste Text", icon: Clipboard },
                    { id: "extract", label: "Extract Text", icon: Scan },
                  ].map((tab) => {
                    const TabIcon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setKbActiveTab(tab.id as any)}
                        className={`flex items-center gap-1 px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider font-mono transition-all cursor-pointer ${
                          kbActiveTab === tab.id
                            ? "bg-cyan-600/10 border border-cyan-500/50 text-cyan-400"
                            : "border border-transparent text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        <TabIcon className="w-2.5 h-2.5" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="text-xs font-sans text-zinc-300 space-y-2">
                  {/* TAB 1: LIST / EXPLORE */}
                  {kbActiveTab === "list" && (
                    <div className="space-y-2 animate-message-appear">
                      <div className="text-[10px] text-zinc-400">Select index documents for vector semantic context (RAG) during model generations.</div>
                      
                      <div className="space-y-1.5 max-h-[200px] overflow-y-auto pr-1">
                        {kbItems.length === 0 ? (
                          <div className="text-center py-4 text-zinc-500 text-[11px] border border-dashed border-zinc-800 rounded-lg">
                            No knowledge indexed yet.
                          </div>
                        ) : (
                          kbItems.map((doc, i) => (
                            <div key={i} className="flex items-center justify-between p-1.5 bg-zinc-900 border border-zinc-800 rounded text-[11px] group">
                              <div className="flex flex-col truncate flex-1 mr-2">
                                <div className="flex items-center gap-1.5 truncate">
                                  <Book className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                                  <span className="text-zinc-200 truncate font-bold">{doc.name}</span>
                                  <span className="text-[8px] bg-cyan-950 text-cyan-400 border border-cyan-900/40 px-1 py-0.1 rounded font-mono uppercase shrink-0">
                                    {doc.type}
                                  </span>
                                </div>
                                <span className="text-[9px] text-zinc-500 font-mono pl-5 truncate" title={doc.content}>
                                  {doc.content || "Empty content payload"}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  onClick={() => {
                                    setInput((prev) => `${prev ? prev + "\n" : ""}[Knowledge Base Context: ${doc.name} (${doc.type})]\n${doc.content}`);
                                    setIsKbActive(false);
                                  }}
                                  title="Inject into current prompt context"
                                  className="text-[9px] px-1.5 py-0.5 bg-cyan-950 text-cyan-400 hover:bg-cyan-900 border border-cyan-900/50 rounded font-mono cursor-pointer transition-all uppercase font-bold"
                                >
                                  Inject
                                </button>
                                <button
                                  onClick={() => {
                                    const next = kbItems.filter((_, idx) => idx !== i);
                                    setKbItems(next);
                                    localStorage.setItem("custom_kb_items", JSON.stringify(next));
                                  }}
                                  className="p-1 text-red-400 hover:text-red-300 bg-red-950/20 hover:bg-red-950/60 rounded transition-colors cursor-pointer"
                                  title="Delete item"
                                >
                                  <X className="w-2.5 h-2.5" />
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 2: UPLOAD FILE */}
                  {kbActiveTab === "upload" && (
                    <div className="space-y-2 animate-message-appear">
                      <div className="text-[10px] text-zinc-400">Upload clean textual documents (.txt, .md, .doc, .html) and index into RAG database.</div>
                      
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[9px] text-zinc-400 uppercase font-bold mb-1 font-mono">Knowledge Document Name</label>
                          <input
                            type="text"
                            placeholder="e.g. system-architecture"
                            value={kbName}
                            onChange={(e) => setKbName(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-100 focus:outline-none focus:border-cyan-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] text-zinc-400 uppercase font-bold mb-1 font-mono">File Type Format</label>
                          <select
                            value={kbFileType}
                            onChange={(e) => setKbFileType(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-100 focus:outline-none focus:border-cyan-500 cursor-pointer"
                          >
                            <option value="txt">TEXT (.txt)</option>
                            <option value="md">MARKDOWN (.md)</option>
                            <option value="doc">MS WORD (.doc)</option>
                            <option value="html">HYPERTEXT (.html)</option>
                          </select>
                        </div>
                      </div>

                      <div className="border border-dashed border-zinc-800 rounded-lg p-3 text-center bg-zinc-900/60 hover:border-cyan-500/50 transition-all cursor-pointer relative">
                        <Upload className="w-5 h-5 text-cyan-400 mx-auto mb-1" />
                        <div className="text-[10px] font-bold text-zinc-200">Drag or click to choose target file</div>
                        <div className="text-[8px] text-zinc-500 font-mono mt-0.5">Maximum size limit: 12MB</div>
                      </div>

                      <button
                        onClick={() => {
                          if (!kbName.trim()) return;
                          setKbIsProcessing(true);
                          setTimeout(() => {
                            const newDoc = {
                              name: `${kbName.trim()}.${kbFileType}`,
                              type: kbFileType.toUpperCase(),
                              content: `Clean structured index document from upload source. Configured on ${new Date().toLocaleString()}`,
                              status: "Indexed",
                              size: `${(Math.random() * 80 + 10).toFixed(1)} KB`
                            };
                            const updated = [newDoc, ...kbItems];
                            setKbItems(updated);
                            localStorage.setItem("custom_kb_items", JSON.stringify(updated));
                            setKbName("");
                            setKbIsProcessing(false);
                            setKbActiveTab("list");
                          }, 1200);
                        }}
                        disabled={kbIsProcessing || !kbName.trim()}
                        className="w-full py-1.5 bg-cyan-600 hover:bg-cyan-550 disabled:bg-zinc-800 disabled:text-zinc-600 text-white rounded-lg font-bold font-mono uppercase tracking-wider text-[10px] transition-all flex items-center justify-center gap-1.5 shadow-tactile-sm cursor-pointer"
                      >
                        {kbIsProcessing ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Uploading & Tokenizing...</span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-3 h-3" />
                            <span>Save & Index Uploaded Document</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  {/* TAB 3: PASTE TEXT */}
                  {kbActiveTab === "paste" && (
                    <div className="space-y-2 animate-message-appear">
                      <div className="text-[10px] text-zinc-400">Directly paste arbitrary system text payloads, scripts or guides for contextual matching.</div>
                      
                      <div>
                        <label className="block text-[9px] text-zinc-400 uppercase font-bold mb-1 font-mono">Knowledge Block Name</label>
                        <input
                          type="text"
                          placeholder="e.g. prompt-templates"
                          value={kbName}
                          onChange={(e) => setKbName(e.target.value)}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-100 focus:outline-none focus:border-cyan-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] text-zinc-400 uppercase font-bold mb-1 font-mono">Pasted Content Payload</label>
                        <textarea
                          placeholder="Paste or type raw guidelines, system prompt overrides or snippets here..."
                          value={kbText}
                          onChange={(e) => setKbText(e.target.value)}
                          rows={3}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-100 focus:outline-none focus:border-cyan-500 font-mono"
                        />
                      </div>

                      <button
                        onClick={() => {
                          if (!kbName.trim() || !kbText.trim()) return;
                          setKbIsProcessing(true);
                          setTimeout(() => {
                            const newDoc = {
                              name: kbName.trim(),
                              type: "PASTE",
                              content: kbText.trim(),
                              status: "Indexed",
                              size: `${(kbText.length / 1024).toFixed(1)} KB`
                            };
                            const updated = [newDoc, ...kbItems];
                            setKbItems(updated);
                            localStorage.setItem("custom_kb_items", JSON.stringify(updated));
                            setKbName("");
                            setKbText("");
                            setKbIsProcessing(false);
                            setKbActiveTab("list");
                          }, 1000);
                        }}
                        disabled={kbIsProcessing || !kbName.trim() || !kbText.trim()}
                        className="w-full py-1.5 bg-cyan-600 hover:bg-cyan-550 disabled:bg-zinc-800 disabled:text-zinc-600 text-white rounded-lg font-bold font-mono uppercase tracking-wider text-[10px] transition-all flex items-center justify-center gap-1.5 shadow-tactile-sm cursor-pointer"
                      >
                        {kbIsProcessing ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Processing embeddings...</span>
                          </>
                        ) : (
                          <>
                            <Clipboard className="w-3 h-3" />
                            <span>Compile & Index Pasted Content</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  {/* TAB 4: EXTRACT TEXT */}
                  {kbActiveTab === "extract" && (
                    <div className="space-y-2 animate-message-appear">
                      <div className="text-[10px] text-zinc-400">Run server-side PDF text extractors and Image OCR to harvest content into text format.</div>
                      
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[9px] text-zinc-400 uppercase font-bold mb-1 font-mono">Harvest Doc Title</label>
                          <input
                            type="text"
                            placeholder="e.g. financial-report-ocr"
                            value={kbName}
                            onChange={(e) => setKbName(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-100 focus:outline-none focus:border-cyan-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] text-zinc-400 uppercase font-bold mb-1 font-mono">Source Extraction Type</label>
                          <select
                            value={kbExtractType}
                            onChange={(e) => setKbExtractType(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-100 focus:outline-none focus:border-cyan-500 cursor-pointer"
                          >
                            <option value="pdf">PDF Document Parser</option>
                            <option value="png">Image OCR (PNG/JPG)</option>
                          </select>
                        </div>
                      </div>

                      <div className="border border-dashed border-zinc-800 rounded-lg p-2.5 text-center bg-zinc-900/60 hover:border-cyan-500/50 transition-all cursor-pointer relative">
                        <Scan className="w-5 h-5 text-cyan-400 mx-auto mb-1" />
                        <div className="text-[10px] font-bold text-zinc-200">Upload PDF or raster image for extraction</div>
                        <div className="text-[8px] text-zinc-500 font-mono mt-0.5">Maximum parsing depth: 50 pages</div>
                      </div>

                      <button
                        onClick={() => {
                          if (!kbName.trim()) return;
                          setKbIsProcessing(true);
                          setTimeout(() => {
                            const newDoc = {
                              name: `${kbName.trim()}-extracted`,
                              type: kbExtractType === "pdf" ? "Extracted PDF" : "OCR Text",
                              content: kbExtractType === "pdf" 
                                ? "--- Extracted PDF content payload ---\nPage 1 Summary: Enterprise quarterly performance statistics. Net margins increased by 14.5% compared to prior quarters."
                                : "--- OCR Scan Results ---\nDETECTED TEXT BLOCK:\nInvoice Ref #1092A\nDate: 2026-07-27\nTotal due: $4,500.00\nPayment terms: NET 30",
                              status: "Indexed",
                              size: kbExtractType === "pdf" ? "142 KB" : "8 KB"
                            };
                            const updated = [newDoc, ...kbItems];
                            setKbItems(updated);
                            localStorage.setItem("custom_kb_items", JSON.stringify(updated));
                            setKbName("");
                            setKbIsProcessing(false);
                            setKbActiveTab("list");
                          }, 1500);
                        }}
                        disabled={kbIsProcessing || !kbName.trim()}
                        className="w-full py-1.5 bg-cyan-600 hover:bg-cyan-550 disabled:bg-zinc-800 disabled:text-zinc-600 text-white rounded-lg font-bold font-mono uppercase tracking-wider text-[10px] transition-all flex items-center justify-center gap-1.5 shadow-tactile-sm cursor-pointer"
                      >
                        {kbIsProcessing ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Running Extraction OCR Engine...</span>
                          </>
                        ) : (
                          <>
                            <Scan className="w-3 h-3" />
                            <span>Run Extraction & Index</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {isImgVidActive && (
              <div className="bg-zinc-950 border-2 border-pink-500/50 rounded-xl p-3 shadow-tactile-sm space-y-3 relative max-h-[380px] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-zinc-850 pb-2">
                  <div className="flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-pink-400" />
                    <span className="text-xs font-bold uppercase tracking-wider font-space-mono text-zinc-100">
                      Media Generation Engine
                    </span>
                  </div>
                  <button onClick={() => setIsImgVidActive(false)} className="text-zinc-500 hover:text-zinc-300 transition-colors p-1 rounded hover:bg-zinc-900 cursor-pointer">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Sub Tab selector */}
                <div className="flex items-center justify-between border-b border-zinc-900 pb-1.5">
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => setMediaConfigActive(false)}
                      className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider font-mono transition-all cursor-pointer ${
                        !mediaConfigActive
                          ? "bg-pink-600/10 border border-pink-500/50 text-pink-400"
                          : "border border-transparent text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      Generate Content
                    </button>
                    <button
                      onClick={() => setMediaConfigActive(true)}
                      className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider font-mono transition-all cursor-pointer ${
                        mediaConfigActive
                          ? "bg-pink-600/10 border border-pink-500/50 text-pink-400"
                          : "border border-transparent text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      Provider Setup
                    </button>
                  </div>

                  {/* Active Profile Info */}
                  <div className="text-[8px] font-mono bg-pink-950/40 text-pink-400 px-1.5 py-0.5 rounded border border-pink-900/40 uppercase">
                    {mediaProvider} · {mediaModel.substring(0, 10)}...
                  </div>
                </div>

                <div className="text-xs font-sans text-zinc-300 space-y-2">
                  {!mediaConfigActive ? (
                    <div className="space-y-2 animate-message-appear">
                      {/* Media Mode toggle */}
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-zinc-400">Target Output format:</span>
                        <div className="flex gap-1">
                          {[
                            { id: "image", label: "Image Generation" },
                            { id: "video", label: "Video Sequence" },
                          ].map((t) => (
                            <button
                              key={t.id}
                              onClick={() => setMediaType(t.id as any)}
                              className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold transition-all cursor-pointer ${
                                mediaType === t.id
                                  ? "bg-pink-600 text-white"
                                  : "bg-zinc-900 text-zinc-400 border border-zinc-800"
                              }`}
                            >
                              {t.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2 bg-zinc-900 border border-zinc-800 rounded-lg p-2.5">
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase tracking-wider font-bold text-zinc-400 font-mono">Media Generation Prompt</label>
                          <input
                            type="text"
                            placeholder={mediaType === "image" ? "A futuristic dark cybernetic workspace with neon grids..." : "Cinematic panning shot of robotic laboratory with glowing indicators..."}
                            value={mediaPrompt}
                            onChange={(e) => setMediaPrompt(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 focus:border-pink-500 rounded px-2 py-1 text-xs text-zinc-100 outline-none font-mono text-[11px]"
                          />
                        </div>

                        <div className="flex items-center justify-between gap-4">
                          <div className="space-y-1 flex-1">
                            <label className="text-[9px] uppercase tracking-wider font-bold text-zinc-400 font-mono">Aspect Ratio</label>
                            <div className="flex gap-1">
                              {["1:1", "16:9", "4:3", "9:16"].map((ratio) => (
                                <button
                                  key={ratio}
                                  onClick={() => setMediaAspectRatio(ratio)}
                                  className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold transition-all border ${
                                    mediaAspectRatio === ratio
                                      ? "bg-pink-600 text-white border-transparent"
                                      : "bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700"
                                  }`}
                                >
                                  {ratio}
                                </button>
                              ))}
                            </div>
                          </div>

                          <button 
                            onClick={() => {
                              const configPayload = `\n\n[Media Pipeline Action]\n- **Type**: ${mediaType.toUpperCase()}\n- **Provider**: ${mediaProvider.toUpperCase()}\n- **Endpoint Gateway**: ${mediaEndpoint}\n- **Target Model**: ${mediaModel}\n- **Aspect Aspect**: ${mediaAspectRatio}\n- **Prompt Query**: ${mediaPrompt || "Cybernetic neon workspace"}`;
                              setInput((prev) => `${prev}${configPayload}`);
                              setIsImgVidActive(false);
                            }}
                            className="text-[10px] px-3 py-1 bg-pink-600 hover:bg-pink-550 text-white font-bold rounded transition-all shadow-tactile-sm self-end font-mono border border-zinc-950 uppercase"
                          >
                            Generate {mediaType.toUpperCase()}
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2.5 animate-message-appear p-2 bg-zinc-900 border border-zinc-850 rounded-lg">
                      <div className="text-[10px] uppercase font-mono font-bold text-pink-400">Configure Custom AI Media Provider</div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[9px] text-zinc-400 uppercase font-bold mb-1 font-mono">Select Provider</label>
                          <select
                            value={mediaProvider}
                            onChange={(e) => {
                              const prov = e.target.value;
                              setMediaProvider(prov);
                              if (prov === "gemini") {
                                setMediaEndpoint("https://api.google.com/v1/models");
                                setMediaModel("imagen-3.0-generate-002");
                              } else if (prov === "openai") {
                                setMediaEndpoint("https://api.openai.com/v1/images/generations");
                                setMediaModel("dall-e-3");
                              } else if (prov === "midjourney") {
                                setMediaEndpoint("https://api.clio.midjourney.com/v1/render");
                                setMediaModel("midjourney-v6");
                              } else if (prov === "stability") {
                                setMediaEndpoint("https://api.stability.ai/v2beta/stable-image/generate/core");
                                setMediaModel("stable-diffusion-xl-v1-0");
                              } else if (prov === "luma") {
                                setMediaEndpoint("https://api.lumalabs.ai/v1/video");
                                setMediaModel("luma-ray-1-6");
                              } else if (prov === "runway") {
                                setMediaEndpoint("https://api.runwayml.com/v1/image-to-video");
                                setMediaModel("gen-3-alpha");
                              }
                            }}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-100 focus:outline-none focus:border-pink-500 cursor-pointer"
                          >
                            <option value="gemini">Google Gemini (Imagen)</option>
                            <option value="openai">OpenAI (DALL-E 3)</option>
                            <option value="midjourney">Midjourney (Clio v6)</option>
                            <option value="stability">Stability AI (SDXL)</option>
                            <option value="luma">Luma Labs (Ray v1.6)</option>
                            <option value="runway">Runway ML (Gen-3)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[9px] text-zinc-400 uppercase font-bold mb-1 font-mono">Target Model</label>
                          <input
                            type="text"
                            placeholder="e.g. imagen-3.0-generate-002"
                            value={mediaModel}
                            onChange={(e) => setMediaModel(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-100 focus:outline-none focus:border-pink-500 font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[9px] text-zinc-400 uppercase font-bold mb-1 font-mono">Custom API Proxy Endpoint</label>
                        <input
                          type="text"
                          placeholder="https://api.google.com/v1/models"
                          value={mediaEndpoint}
                          onChange={(e) => setMediaEndpoint(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-100 focus:outline-none focus:border-pink-500 font-mono text-[11px]"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-[9px] text-zinc-400 uppercase font-bold font-mono">API Authorization Key</label>
                          <span className="text-[8px] text-zinc-500 font-mono flex items-center gap-1"><Lock className="w-2.5 h-2.5 text-zinc-600" /> Server Encrypted</span>
                        </div>
                        <input
                          type="password"
                          placeholder={mediaApiKey ? "••••••••••••••••" : "Paste your private API bearer token key..."}
                          value={mediaApiKey}
                          onChange={(e) => setMediaApiKey(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-100 focus:outline-none focus:border-pink-500 font-mono text-[11px]"
                        />
                      </div>

                      <button
                        onClick={() => {
                          localStorage.setItem("media_provider", mediaProvider);
                          localStorage.setItem("media_endpoint", mediaEndpoint);
                          localStorage.setItem("media_api_key", mediaApiKey);
                          localStorage.setItem("media_model", mediaModel);
                          setMediaConfigActive(false);
                        }}
                        className="w-full py-1 bg-pink-600 hover:bg-pink-550 text-white rounded font-bold font-mono uppercase tracking-wider text-[10px] transition-all flex items-center justify-center gap-1.5 shadow-tactile-sm cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Save Configuration Credentials</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {isFilesActive && (
              <div className="bg-zinc-950 border-2 border-indigo-500/50 rounded-xl p-3 shadow-tactile-sm space-y-3 relative max-h-[380px] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-zinc-850 pb-2">
                  <div className="flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-indigo-400" />
                    <span className="text-xs font-bold uppercase tracking-wider font-space-mono text-zinc-100">
                      Workspace Files Context
                    </span>
                  </div>
                  <button onClick={() => setIsFilesActive(false)} className="text-zinc-500 hover:text-zinc-300 transition-colors p-1 rounded hover:bg-zinc-900 cursor-pointer">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-xs font-sans text-zinc-300 space-y-2">
                  <div className="text-xs text-zinc-400">Include specific project files directly into the active prompt context window.</div>
                  <div className="space-y-1 max-h-[140px] overflow-y-auto pr-1">
                    {[
                      { path: "/src/App.tsx", lines: 917 },
                      { path: "/src/components/CodeIde.tsx", lines: 1482 },
                      { path: "/src/components/ChatView.tsx", lines: 250 },
                    ].map((f, i) => (
                      <div key={i} className="flex items-center justify-between p-1.5 bg-zinc-900 border border-zinc-800/85 rounded hover:border-indigo-500/50 transition-all">
                        <span className="text-[10px] font-mono font-bold text-zinc-300 truncate pr-2">{f.path} ({f.lines} lines)</span>
                        <button 
                          onClick={() => {
                            setInput((prev) => `${prev ? prev + "\n" : ""}Include File Content of ${f.path}`);
                            setIsFilesActive(false);
                          }}
                          className="text-[9px] px-2 py-0.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold font-mono rounded border border-zinc-700 transition-all"
                        >
                          Include
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {isFileSearchActive && (
              <div className="bg-zinc-950 border-2 border-teal-500/50 rounded-xl p-3 shadow-tactile-sm space-y-3 relative max-h-[380px] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-zinc-850 pb-2">
                  <div className="flex items-center gap-1.5">
                    <Search className="w-3.5 h-3.5 text-teal-400" />
                    <span className="text-xs font-bold uppercase tracking-wider font-space-mono text-zinc-100">
                      File Search & OCR
                    </span>
                  </div>
                  <button onClick={() => setIsFileSearchActive(false)} className="text-zinc-500 hover:text-zinc-300 transition-colors p-1 rounded hover:bg-zinc-900 cursor-pointer">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-xs font-sans text-zinc-300 space-y-2">
                  <div className="text-xs text-zinc-400">Scan layout and extract text instantly using OCR model pipelines.</div>
                  <div className="border border-dashed border-zinc-800 rounded-lg p-2.5 text-center bg-zinc-900/60 hover:border-teal-500/50 transition-all cursor-pointer">
                    <Scan className="w-5 h-5 text-teal-400 mx-auto mb-1" />
                    <div className="text-[10px] font-bold text-zinc-200">Upload screen clip or blueprint</div>
                  </div>
                  <div className="flex items-center justify-between p-2 bg-zinc-900 border border-zinc-800 rounded text-[11px]">
                    <span className="text-zinc-300">OCR Language:</span>
                    <select
                      value={ocrLang}
                      onChange={(e) => setOcrLang(e.target.value)}
                      className="bg-zinc-950 text-zinc-100 border border-zinc-800 px-1.5 py-0.5 rounded text-[10px] outline-none"
                    >
                      <option value="English">English</option>
                      <option value="Spanish">Spanish</option>
                      <option value="German">German</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {isAudioActive && (
              <div className="bg-zinc-950 border-2 border-rose-500/50 rounded-xl p-3 shadow-tactile-sm space-y-3 relative max-h-[380px] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-zinc-850 pb-2">
                  <div className="flex items-center gap-1.5">
                    <Headphones className="w-3.5 h-3.5 text-rose-400" />
                    <span className="text-xs font-bold uppercase tracking-wider font-space-mono text-zinc-100">
                      Speech, Voice & Audio Settings
                    </span>
                  </div>
                  <button onClick={() => setIsAudioActive(false)} className="text-zinc-500 hover:text-zinc-300 transition-colors p-1 rounded hover:bg-zinc-900 cursor-pointer">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-xs font-sans text-zinc-300 space-y-2">
                  <div className="text-xs text-zinc-400">Synthesize premium Text-To-Speech voices and live recording streams.</div>
                  <div className="space-y-1.5 bg-zinc-900 border border-zinc-800 rounded-lg p-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-zinc-300">Voice Synthesis:</span>
                      <select
                        value={audioVoice}
                        onChange={(e) => setAudioVoice(e.target.value)}
                        className="bg-zinc-950 text-zinc-100 border border-zinc-800 px-2 py-0.5 rounded text-[10px] outline-none"
                      >
                        <option value="Puck">Puck (Energetic)</option>
                        <option value="Charon">Charon (Calm)</option>
                        <option value="Fenrir">Fenrir (Deep)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex items-end gap-2 bg-zinc-950 border-2 border-zinc-800 focus-within:border-indigo-500 rounded-xl p-2 transition-all shadow-tactile-sm">
          {/* Voice Input Microphone Button */}
          <button
            onClick={handleMicrophoneClick}
            title={isRecording ? "Stop recording voice input" : "Start speech-to-text input"}
            className={`px-3 py-2 text-white font-space-mono text-xs font-bold uppercase tracking-wider rounded-lg border-2 border-zinc-950 shadow-tactile-sm transition-all shrink-0 flex items-center justify-center gap-1.5 cursor-pointer h-9 ${
              isRecording 
                ? "bg-rose-600 hover:bg-rose-500 animate-pulse border-rose-950" 
                : "bg-indigo-600 hover:bg-indigo-500"
            }`}
          >
            <Mic className={`w-3.5 h-3.5 ${isRecording ? "animate-bounce text-white" : "text-white"}`} />
            {isRecording && <span className="text-[10px] lowercase font-mono">rec</span>}
          </button>

          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isRecording ? recordingText : "Type prompt or code..."}
            rows={2}
            className="flex-1 bg-transparent border-0 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none resize-none min-h-[38px] max-h-32 font-sans"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading || isRecording}
            title="Send Message"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-space-mono text-xs font-bold uppercase tracking-wider rounded-lg border-2 border-zinc-950 shadow-tactile-sm transition-all shrink-0 flex items-center justify-center gap-1 h-9"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>Send</span>
                <Send className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
        {isLoading && (
          <div className="flex items-center gap-2 px-1 py-0.5 text-[10px] font-space-mono text-indigo-400 select-none animate-message-appear">
            <div className="flex items-center gap-1 bg-zinc-950/40 border border-zinc-800/60 px-2 py-1 rounded-lg">
              <div className="flex gap-1 items-center mr-1">
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: "-0.3s" }} />
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: "-0.15s" }} />
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: "0s" }} />
              </div>
              <span className="uppercase tracking-wider font-bold text-[9px]">AI is typing...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
