import React, { useState, useEffect } from "react";
import {
  X,
  Plus,
  Edit2,
  Trash2,
  Key,
  Globe,
  Cpu,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Search,
  Check,
  Clock,
  Layers,
  Settings,
  Bot,
  Info,
  Download,
  Upload,
  Palette,
  Type,
  Code2,
  ShieldCheck,
  Zap,
  ExternalLink,
  Copy,
  Chrome,
  Puzzle,
} from "lucide-react";
import { Provider, AppSettings } from "../types";

export interface Preset {
  id: string;
  name: string;
  baseUrl: string;
  model: string;
  availableModels: string[];
  isGemini?: boolean;
  getKeyUrl?: string;
  compatibility?: string;
  fetchPattern?: string;
  shortDesc?: string;
}

export const PRESETS: Preset[] = [
  {
    id: "gemini",
    name: "Google Gemini",
    baseUrl: "https://generativelanguage.googleapis.com",
    model: "gemini-3.6-flash",
    availableModels: ["gemini-3.6-flash", "gemini-3.1-pro-preview", "gemini-3.1-flash-lite"],
    isGemini: true,
    getKeyUrl: "https://aistudio.google.com/app/apikey",
    compatibility: "Google Gemini Native / OpenAI compatible endpoint routing",
    shortDesc: "Google AI Studio Developer API",
    fetchPattern: `curl "https://generativelanguage.googleapis.com/v1beta/models?key=\${YOUR_API_KEY}"`
  },
  {
    id: "openai",
    name: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o-mini",
    availableModels: ["gpt-4o-mini", "gpt-4o", "gpt-4-turbo", "o1-mini"],
    getKeyUrl: "https://platform.openai.com/api-keys",
    compatibility: "Official OpenAI Chat Completions",
    shortDesc: "Industry-standard OpenAI GPT series",
    fetchPattern: `curl "https://api.openai.com/v1/models" \\\n  -H "Authorization: Bearer \${YOUR_API_KEY}"`
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    model: "google/gemini-2.5-flash",
    availableModels: ["google/gemini-2.5-flash", "deepseek/deepseek-chat", "meta-llama/llama-3.3-70b-instruct:free", "anthropic/claude-3.5-sonnet"],
    getKeyUrl: "https://openrouter.ai/workspaces/default/keys",
    compatibility: "OpenAI Chat Completions Compatible",
    shortDesc: "Unified API gateway for 100s of open & closed source models",
    fetchPattern: `# Default - text models only\ncurl "https://openrouter.ai/api/v1/models?output_modalities=text" \\\n  -H "Authorization: Bearer \${YOUR_API_KEY}"\n\n# Image generation models only\ncurl "https://openrouter.ai/api/v1/models?output_modalities=image" \\\n  -H "Authorization: Bearer \${YOUR_API_KEY}"\n\n# Text and image models\ncurl "https://openrouter.ai/api/v1/models?output_modalities=text,image" \\\n  -H "Authorization: Bearer \${YOUR_API_KEY}"\n\n# All models regardless of modality\ncurl "https://openrouter.ai/api/v1/models?output_modalities=all" \\\n  -H "Authorization: Bearer \${YOUR_API_KEY}"`
  },
  {
    id: "kilocode",
    name: "KiloCode",
    baseUrl: "https://api.kilo.ai/api/gateway",
    model: "kilo/llama-3.1-70b",
    availableModels: ["kilo/llama-3.1-70b", "kilo/llama-3.1-8b"],
    getKeyUrl: "https://app.kilo.ai/profile",
    compatibility: "OpenAI Chat Completions Compatible",
    shortDesc: "Kilo AI high-throughput API gateway",
    fetchPattern: `# All models regardless of modality\ncurl "GET https://api.kilo.ai/api/gateway/models" \\\n  -H "Authorization: Bearer \${YOUR_API_KEY}"`
  },
  {
    id: "opencode",
    name: "OpenCode",
    baseUrl: "https://opencode.ai/zen/v1",
    model: "opencode/zen-coder",
    availableModels: ["opencode/zen-coder", "opencode/zen-base"],
    getKeyUrl: "https://opencode.ai/auth",
    compatibility: "OpenAI Chat Completions Compatible",
    shortDesc: "OpenCode Zen coding model catalog",
    fetchPattern: `# All models regardless of modality\ncurl "GET https://opencode.ai/zen/v1/models" \\\n  -H "Authorization: Bearer \${YOUR_API_KEY}"`
  },
  {
    id: "groq",
    name: "Groq",
    baseUrl: "https://api.groq.com/openai/v1",
    model: "llama-3.3-70b-versatile",
    availableModels: ["llama-3.3-70b-versatile", "llama-3.1-8b-instant", "mixtral-8x7b-32768"],
    getKeyUrl: "https://console.groq.com/keys",
    compatibility: "OpenAI Chat Completions Compatible",
    shortDesc: "LPU Inference Engine for ultra-fast Llama/Mistral models",
    fetchPattern: `curl "https://api.groq.com/openai/v1/models" \\\n  -H "Authorization: Bearer \${YOUR_API_KEY}"`
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    baseUrl: "https://api.deepseek.com",
    model: "deepseek-chat",
    availableModels: ["deepseek-chat", "deepseek-reasoner"],
    getKeyUrl: "https://platform.deepseek.com/api_keys",
    compatibility: "OpenAI Chat Completions Compatible",
    shortDesc: "DeepSeek-V3 and DeepSeek-R1 models",
    fetchPattern: `curl "https://api.deepseek.com/models" \\\n  -H "Authorization: Bearer \${YOUR_API_KEY}"`
  },
  {
    id: "together",
    name: "Together AI",
    baseUrl: "https://api.together.xyz/v1",
    model: "meta-llama/Llama-3-70b-chat-hf",
    availableModels: ["meta-llama/Llama-3-70b-chat-hf", "mistralai/Mixtral-8x7B-Instruct-v0.1"],
    getKeyUrl: "https://api.together.ai/settings/api-keys",
    compatibility: "OpenAI Chat Completions Compatible",
    shortDesc: "Decentralized high-performance serverless endpoints",
    fetchPattern: `curl "https://api.together.xyz/v1/models" \\\n  -H "Authorization: Bearer \${YOUR_API_KEY}"`
  },
  {
    id: "ollama",
    name: "Ollama (Local)",
    baseUrl: "http://localhost:11434/v1",
    model: "llama3.2",
    availableModels: ["llama3.2", "mistral", "codellama", "qwen2.5-coder"],
    getKeyUrl: "https://github.com/ollama/ollama",
    compatibility: "OpenAI Chat Completions Compatible",
    shortDesc: "Locally running offline model orchestration",
    fetchPattern: `curl "http://localhost:11434/v1/models"`
  },
  {
    id: "puter",
    name: "Puter AI",
    baseUrl: "https://api.puter.com/puterai/openai/v1",
    model: "gpt-4o-mini",
    availableModels: ["gpt-4o-mini", "gpt-4o", "claude-3-5-sonnet", "meta-llama-3-1-8b-instruct"],
    getKeyUrl: "https://puter.com/dashboard/#account",
    compatibility: "OpenAI Chat Completions Compatible",
    shortDesc: "Puter AI hosting and microservices cloud platform",
    fetchPattern: `# All models regardless of modality\ncurl "GET https://api.puter.com/puterai/chat/models/details"`
  }
];

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  providers: Provider[];
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
  onSaveProvider: (provider: Omit<Provider, "id"> & { id?: string }) => void;
  onDeleteProvider: (id: string) => void;
  onExportData?: () => void;
  onImportData?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  providers,
  settings,
  onUpdateSettings,
  onSaveProvider,
  onDeleteProvider,
  onExportData,
  onImportData,
}) => {
  const [activeTab, setActiveTab] = useState<"general" | "ai" | "about" | "chrome">("general");

  // Selected Preset documentation helper state
  const [selectedPresetId, setSelectedPresetId] = useState<string>("openrouter");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  // General Settings State
  const [selectedTheme, setSelectedTheme] = useState<"charcoal" | "obsidian" | "cyber" | "slate" | "midnight" | "pitch" | "onyx">(
    settings.theme || "charcoal"
  );
  const [selectedFontSize, setSelectedFontSize] = useState<"compact" | "normal" | "spacious">(
    settings.fontSize || "normal"
  );
  const [showTimestampsState, setShowTimestampsState] = useState<boolean>(
    settings.showTimestamps ?? true
  );
  const [generalSavedMsg, setGeneralSavedMsg] = useState<string | null>(null);

  // Suggested Settings state
  const [enterToSendState, setEnterToSendState] = useState<boolean>(
    settings.enterToSend ?? true
  );
  const [temperatureState, setTemperatureState] = useState<number>(
    settings.temperature ?? 0.7
  );
  const [systemPromptState, setSystemPromptState] = useState<string>(
    settings.systemPrompt ?? "You are a helpful, precise AI assistant."
  );
  const [enableStreamingState, setEnableStreamingState] = useState<boolean>(
    settings.enableStreaming ?? true
  );

  // Synchronize state with incoming settings prop when open
  useEffect(() => {
    if (isOpen) {
      setSelectedTheme(settings.theme || "charcoal");
      setSelectedFontSize(settings.fontSize || "normal");
      setShowTimestampsState(settings.showTimestamps ?? true);
      setEnterToSendState(settings.enterToSend ?? true);
      setTemperatureState(settings.temperature ?? 0.7);
      setSystemPromptState(settings.systemPrompt ?? "You are a helpful, precise AI assistant.");
      setEnableStreamingState(settings.enableStreaming ?? true);
    }
  }, [isOpen, settings]);

  // Provider Editing State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [baseUrl, setBaseUrl] = useState("");
  const [model, setModel] = useState("");
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [newModelInput, setNewModelInput] = useState("");
  const [isBuiltInGemini, setIsBuiltInGemini] = useState(false);

  const [statusMsg, setStatusMsg] = useState<{ text: string; type: "success" | "error" | "info" } | null>(null);
  const [isFetchingModels, setIsFetchingModels] = useState(false);
  const [fetchedModels, setFetchedModels] = useState<string[]>([]);
  const [searchModelFilter, setSearchModelFilter] = useState("");

  // Endpoint Check state
  const [isCheckingUrl, setIsCheckingUrl] = useState(false);

  // Model Testing popup state
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [testSelectedModels, setTestSelectedModels] = useState<string[]>([]);
  const [testTypes, setTestTypes] = useState<string[]>(["text", "tools", "images", "reasoning"]);
  const [testResults, setTestResults] = useState<Record<string, Record<string, { status: "pending" | "running" | "success" | "error"; detail: string }>>>({});
  const [isTestingInProgress, setIsTestingInProgress] = useState(false);

  // Set selected test models to all available when opening capabilities testing
  useEffect(() => {
    if (isTestModalOpen) {
      setTestSelectedModels(availableModels);
      setTestResults({});
      setIsTestingInProgress(false);
    }
  }, [isTestModalOpen, availableModels]);

  if (!isOpen) return null;

  const handleCheckUrl = async () => {
    const urlToCheck = isBuiltInGemini ? "https://generativelanguage.googleapis.com" : baseUrl.trim();
    if (!isBuiltInGemini && !urlToCheck) {
      setStatusMsg({ text: "Please enter a Base URL / Endpoint first.", type: "error" });
      return;
    }

    setIsCheckingUrl(true);
    setStatusMsg({ text: "Checking endpoint reachability...", type: "info" });

    try {
      const res = await fetch("/api/check-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baseUrl: urlToCheck,
          apiKey: apiKey.trim(),
          isBuiltInGemini,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to check endpoint.");
      }

      if (data.reachable) {
        setStatusMsg({
          text: `✓ URL Check Succeeded! ${data.message}`,
          type: "success",
        });
      } else {
        setStatusMsg({
          text: `✗ URL Check Failed: ${data.message}`,
          type: "error",
        });
      }
    } catch (err: any) {
      setStatusMsg({
        text: `✗ URL Check Failed: ${err.message || String(err)}`,
        type: "error",
      });
    } finally {
      setIsCheckingUrl(false);
    }
  };

  const runModelDiagnostics = async () => {
    if (testSelectedModels.length === 0) {
      alert("Please select at least one model to test.");
      return;
    }
    if (testTypes.length === 0) {
      alert("Please select at least one capability to test.");
      return;
    }

    setIsTestingInProgress(true);
    
    // Initialize results matrix as running/pending
    const initialResults: typeof testResults = {};
    for (const modelName of testSelectedModels) {
      initialResults[modelName] = {};
      for (const tType of testTypes) {
        initialResults[modelName][tType] = { status: "pending", detail: "Waiting to start..." };
      }
    }
    setTestResults(initialResults);

    // Run tests sequentially for each model
    for (const modelName of testSelectedModels) {
      // Update states to running
      setTestResults(prev => {
        const copy = { ...prev };
        for (const tType of testTypes) {
          copy[modelName][tType] = { status: "running", detail: "Executing probe..." };
        }
        return copy;
      });

      try {
        const providerConfig = {
          name: name.trim() || "Test Provider",
          apiKey: apiKey.trim(),
          baseUrl: isBuiltInGemini ? "https://generativelanguage.googleapis.com" : baseUrl.trim(),
          isBuiltInGemini,
        };

        const res = await fetch("/api/test-model", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider: providerConfig,
            model: modelName,
            testTypes: testTypes
          })
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Server failed to execute capability probes.");
        }

        // Set results from server response
        setTestResults(prev => {
          const copy = { ...prev };
          for (const tType of testTypes) {
            const probeRes = data.results?.[tType];
            if (probeRes) {
              copy[modelName][tType] = {
                status: probeRes.success ? "success" : "error",
                detail: probeRes.detail
              };
            } else {
              copy[modelName][tType] = { status: "error", detail: "No data returned." };
            }
          }
          return copy;
        });

      } catch (err: any) {
        // Set all tests for this model as error
        setTestResults(prev => {
          const copy = { ...prev };
          for (const tType of testTypes) {
            copy[modelName][tType] = {
              status: "error",
              detail: err.message || String(err)
            };
          }
          return copy;
        });
      }
    }

    setIsTestingInProgress(false);
  };

  const handleEdit = (p: Provider) => {
    setEditingId(p.id);
    setName(p.name);
    setApiKey(p.apiKey || "");
    setBaseUrl(p.baseUrl);
    setModel(p.model);
    setAvailableModels(p.availableModels || [p.model]);
    setIsBuiltInGemini(!!p.isBuiltInGemini);
    setStatusMsg(null);
    setFetchedModels([]);
    setSearchModelFilter("");
  };

  const handleClearForm = () => {
    setEditingId(null);
    setName("");
    setApiKey("");
    setBaseUrl("");
    setModel("");
    setAvailableModels([]);
    setNewModelInput("");
    setIsBuiltInGemini(false);
    setStatusMsg(null);
    setFetchedModels([]);
    setSearchModelFilter("");
  };

  const handleAddAvailableModel = (modelToAdd: string) => {
    const trimmed = modelToAdd.trim();
    if (!trimmed) return;
    if (!availableModels.includes(trimmed)) {
      const updated = [...availableModels, trimmed];
      setAvailableModels(updated);
      if (!model) setModel(trimmed);
    }
  };

  const handleRemoveAvailableModel = (modelToRemove: string) => {
    const updated = availableModels.filter((m) => m !== modelToRemove);
    setAvailableModels(updated);
    if (model === modelToRemove) {
      setModel(updated[0] || "");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || (!baseUrl.trim() && !isBuiltInGemini) || (!model.trim() && availableModels.length === 0)) {
      setStatusMsg({
        text: "Please fill in Provider Name, Base URL (or Gemini built-in), and select/enter at least one Model.",
        type: "error",
      });
      return;
    }

    const defaultModel = model.trim() || availableModels[0] || "";
    const allModels = Array.from(new Set([defaultModel, ...availableModels])).filter(Boolean);

    onSaveProvider({
      id: editingId || undefined,
      name: name.trim(),
      apiKey: apiKey.trim(),
      baseUrl: isBuiltInGemini ? "https://generativelanguage.googleapis.com" : baseUrl.trim(),
      model: defaultModel,
      availableModels: allModels,
      isBuiltInGemini,
    });

    setStatusMsg({
      text: editingId ? "Provider updated successfully!" : "Provider added successfully!",
      type: "success",
    });

    handleClearForm();
  };

  const handleFetchModels = async () => {
    if (!baseUrl.trim() && !isBuiltInGemini) {
      setStatusMsg({ text: "Enter a Base URL first to fetch models.", type: "error" });
      return;
    }

    setIsFetchingModels(true);
    setStatusMsg({ text: "Fetching available models from provider...", type: "info" });
    setFetchedModels([]);

    try {
      const res = await fetch("/api/models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baseUrl: baseUrl.trim(),
          apiKey: apiKey.trim(),
          isBuiltInGemini,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to fetch models");
      }

      if (data.models && data.models.length > 0) {
        setFetchedModels(data.models);
        setStatusMsg({
          text: `Found ${data.models.length} model(s). Search and click to add to provider.`,
          type: "success",
        });
      } else {
        setStatusMsg({ text: "No models returned from provider.", type: "error" });
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setStatusMsg({ text: `Fetch failed: ${message}`, type: "error" });
    } finally {
      setIsFetchingModels(false);
    }
  };

  const applyPreset = (preset: { name: string; baseUrl: string; model: string; isGemini?: boolean; availableModels?: string[] }) => {
    setEditingId(null);
    setName(preset.name);
    setBaseUrl(preset.baseUrl);
    setModel(preset.model);
    setAvailableModels(preset.availableModels || [preset.model]);
    setIsBuiltInGemini(!!preset.isGemini);
    if (preset.isGemini) {
      setApiKey("");
    }
  };

  const filteredFetchedModels = fetchedModels.filter((m) =>
    m.toLowerCase().includes(searchModelFilter.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Top Title Bar */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800 bg-zinc-900/90">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-100">AI Studio App & Provider Settings</h2>
              <p className="text-[11px] text-zinc-400">Manage preferences, AI providers, and application metadata</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation Header Bar */}
        <div className="flex flex-wrap items-center gap-1.5 px-5 pt-3 pb-2 bg-zinc-950 border-b border-zinc-800">
          <button
            onClick={() => setActiveTab("general")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === "general"
                ? "bg-indigo-600 text-white shadow-sm font-semibold"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>General Settings</span>
          </button>

          <button
            onClick={() => setActiveTab("ai")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === "ai"
                ? "bg-indigo-600 text-white shadow-sm font-semibold"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>AI Providers & Models ({providers.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("about")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === "about"
                ? "bg-indigo-600 text-white shadow-sm font-semibold"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            <span>About App</span>
          </button>

          <button
            onClick={() => setActiveTab("chrome")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === "chrome"
                ? "bg-indigo-600 text-white shadow-sm font-semibold"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
            }`}
          >
            <Chrome className="w-3.5 h-3.5 text-indigo-400" />
            <span>Chrome Extension</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* TAB 1: GENERAL SETTINGS */}
          {activeTab === "general" && (
            <div className="space-y-5">
              {/* Theme & Visual Preferences */}
              <div className="bg-zinc-950 p-4 border border-zinc-800 rounded-2xl space-y-4">
                <h3 className="text-xs font-semibold text-zinc-200 uppercase tracking-wider flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Palette className="w-4 h-4 text-indigo-400" />
                    <span>Interface & Theme Settings</span>
                  </span>
                  {generalSavedMsg && (
                    <span className="text-[11px] text-emerald-400 font-space-mono font-bold flex items-center gap-1 animate-pulse">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {generalSavedMsg}
                    </span>
                  )}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="text-xs font-medium text-zinc-300 block mb-1">Color Theme</label>
                    <select
                      value={selectedTheme}
                      onChange={(e) => {
                        const newTheme = e.target.value as any;
                        setSelectedTheme(newTheme);
                        // Live apply theme preview
                        onUpdateSettings({
                          ...settings,
                          theme: newTheme,
                          fontSize: selectedFontSize,
                          showTimestamps: showTimestampsState,
                        });
                      }}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl text-xs px-3 py-2 text-zinc-200 focus:outline-none focus:border-indigo-500 font-sans cursor-pointer"
                    >
                      <option value="charcoal">Dark Charcoal / Zinc (Default)</option>
                      <option value="obsidian">Obsidian Pitch Night</option>
                      <option value="cyber">Midnight Cyber Blue</option>
                      <option value="slate">Slate Professional</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-zinc-300 block mb-1">Editor Font Size</label>
                    <select
                      value={selectedFontSize}
                      onChange={(e) =>
                        setSelectedFontSize(e.target.value as "compact" | "normal" | "spacious")
                      }
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl text-xs px-3 py-2 text-zinc-200 focus:outline-none focus:border-indigo-500 font-sans cursor-pointer"
                    >
                      <option value="compact">Compact (12px)</option>
                      <option value="normal">Standard (13px)</option>
                      <option value="spacious">Spacious (14px)</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80">
                  <div>
                    <label className="text-xs font-medium text-zinc-200 block">Display Message Timestamps</label>
                    <p className="text-[11px] text-zinc-400">Show human-readable time (e.g. 12:45 PM) on each message</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowTimestampsState(!showTimestampsState)}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      showTimestampsState ? "bg-indigo-600" : "bg-zinc-700"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        showTimestampsState ? "translate-x-4" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {/* Save Button for General Tab */}
                <div className="pt-3 border-t border-zinc-800 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateSettings({
                        ...settings,
                        theme: selectedTheme,
                        fontSize: selectedFontSize,
                        showTimestamps: showTimestampsState,
                        enterToSend: enterToSendState,
                        temperature: temperatureState,
                        systemPrompt: systemPromptState,
                        enableStreaming: enableStreamingState,
                      });
                      setGeneralSavedMsg("Preferences saved!");
                      setTimeout(() => setGeneralSavedMsg(null), 3000);
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-space-mono font-bold uppercase tracking-wider border-2 border-zinc-950 shadow-tactile-sm transition-all cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Save General Settings</span>
                  </button>
                </div>
              </div>

              {/* Advanced Customizations (AI & Editor Tuning) */}
              <div className="bg-zinc-950 p-4 border border-zinc-800 rounded-2xl space-y-4">
                <h3 className="text-xs font-semibold text-zinc-200 uppercase tracking-wider flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>AI Generation & Behavior Tuning</span>
                  </span>
                </h3>

                <div className="space-y-4 pt-1">
                  {/* Global System Prompt */}
                  <div>
                    <label className="text-xs font-medium text-zinc-300 block mb-1">Global System Prompt / Default Instructions</label>
                    <textarea
                      value={systemPromptState}
                      onChange={(e) => setSystemPromptState(e.target.value)}
                      rows={2}
                      placeholder="e.g. You are a helpful, precise AI assistant."
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl text-xs px-3 py-2 text-zinc-200 focus:outline-none focus:border-indigo-500 font-sans placeholder-zinc-600"
                    />
                  </div>

                  {/* Temperature Slider */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-medium text-zinc-300">Default Temperature</label>
                      <span className="text-xs font-mono font-bold text-amber-400 bg-amber-950/40 px-1.5 py-0.5 border border-amber-900/40 rounded">{temperatureState.toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="2.0"
                      step="0.1"
                      value={temperatureState}
                      onChange={(e) => setTemperatureState(parseFloat(e.target.value))}
                      className="w-full accent-indigo-600 h-1.5 bg-zinc-850 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-[9px] text-zinc-500 font-mono mt-1">
                      <span>0.1 (Focused & Deterministic)</span>
                      <span>2.0 (Creative & Random)</span>
                    </div>
                  </div>

                  {/* Enter to Send Toggle */}
                  <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80">
                    <div>
                      <label className="text-xs font-medium text-zinc-200 block">Enter key sends message</label>
                      <p className="text-[11px] text-zinc-400 font-normal">Press Enter to send, Shift+Enter for new line (recommended for fast chats)</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEnterToSendState(!enterToSendState)}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        enterToSendState ? "bg-indigo-600" : "bg-zinc-700"
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          enterToSendState ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Enable Streaming Toggle */}
                  <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80">
                    <div>
                      <label className="text-xs font-medium text-zinc-200 block">Enable Streaming Responses</label>
                      <p className="text-[11px] text-zinc-400 font-normal">Receive tokens incrementally in real-time as they are generated</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEnableStreamingState(!enableStreamingState)}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        enableStreamingState ? "bg-indigo-600" : "bg-zinc-700"
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          enableStreamingState ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Data Backup & Restore */}
              <div className="bg-zinc-950 p-4 border border-zinc-800 rounded-2xl space-y-3">
                <h3 className="text-xs font-semibold text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Download className="w-4 h-4 text-indigo-400" />
                  <span>Data Import & Export</span>
                </h3>
                <p className="text-xs text-zinc-400">
                  Backup all your configured AI providers, prompt history, and settings to a JSON file or restore a previous backup.
                </p>

                <div className="flex items-center gap-3 pt-1">
                  <button
                    onClick={onExportData}
                    className="flex-1 py-2 px-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 rounded-xl text-xs font-medium text-zinc-200 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-indigo-400" />
                    Export Workspace Data
                  </button>

                  <label className="flex-1 py-2 px-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 rounded-xl text-xs font-medium text-zinc-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-emerald-400" />
                    Import Backup File
                    <input
                      type="file"
                      accept=".json"
                      onChange={onImportData}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: AI PROVIDERS & MODELS */}
          {activeTab === "ai" && (
            <div className="space-y-5">
              {/* Active Providers List */}
              <div>
                <h3 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2 flex items-center justify-between">
                  <span>Configured AI Providers ({providers.length})</span>
                  <button
                    onClick={handleClearForm}
                    className="text-[11px] text-indigo-400 hover:underline font-normal flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add New Provider
                  </button>
                </h3>

                <div className="space-y-2">
                  {providers.length === 0 ? (
                    <div className="p-3 text-xs text-zinc-500 bg-zinc-950 rounded-xl border border-zinc-800 text-center">
                      No providers configured. Fill out the form below or select a preset.
                    </div>
                  ) : (
                    providers.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between p-3 bg-zinc-950 border border-zinc-800/80 rounded-xl hover:border-zinc-700/80 transition-colors"
                      >
                        <div className="min-w-0 flex-1 pr-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-zinc-200 truncate">{p.name}</span>
                            {p.isBuiltInGemini && (
                              <span className="text-[9px] font-mono bg-indigo-950 text-indigo-300 border border-indigo-800/60 px-1.5 py-0.5 rounded">
                                Built-in Gemini
                              </span>
                            )}
                            {p.availableModels && p.availableModels.length > 1 && (
                              <span className="text-[9px] font-mono bg-zinc-800 text-zinc-300 border border-zinc-700/60 px-1.5 py-0.5 rounded flex items-center gap-1">
                                <Layers className="w-2.5 h-2.5 text-indigo-400" />
                                {p.availableModels.length} models
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-zinc-400 font-mono truncate">
                            Default: {p.model} · {p.baseUrl}
                          </p>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleEdit(p)}
                            className="p-1.5 text-zinc-400 hover:text-indigo-300 hover:bg-zinc-800 rounded-md transition-colors"
                            title="Edit Provider"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteProvider(p.id)}
                            className="p-1.5 text-zinc-400 hover:text-rose-400 hover:bg-zinc-800 rounded-md transition-colors"
                            title="Delete Provider"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Quick Presets */}
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  Quick Presets
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PRESETS.map((preset) => {
                    const isSelected = selectedPresetId === preset.id;
                    return (
                      <button
                        type="button"
                        key={preset.id}
                        onClick={() => {
                          setSelectedPresetId(preset.id);
                          applyPreset({
                            name: preset.name,
                            baseUrl: preset.baseUrl,
                            model: preset.model,
                            isGemini: preset.isGemini,
                            availableModels: preset.availableModels,
                          });
                        }}
                        className={`p-2.5 text-left border rounded-xl text-xs transition-all cursor-pointer ${
                          isSelected
                            ? "bg-indigo-950/60 border-indigo-500/80 shadow-indigo-500/10 shadow-lg text-white"
                            : "bg-zinc-950 border-zinc-800 hover:border-zinc-700/80 text-zinc-300 hover:bg-zinc-900/40"
                        }`}
                      >
                        <div className="font-semibold flex items-center gap-1 truncate">
                          {preset.isGemini ? (
                            <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                          ) : (
                            <Bot className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                          )}
                          <span className="truncate">{preset.name}</span>
                        </div>
                        <div className="text-[10px] text-zinc-500 font-mono truncate mt-0.5">
                          {preset.model}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Preset Technical Information / Guide */}
                {(() => {
                  const activePreset = PRESETS.find((p) => p.id === selectedPresetId);
                  if (!activePreset) return null;
                  return (
                    <div className="mt-3 bg-zinc-950 border border-zinc-800/80 rounded-xl p-4 space-y-3.5 transition-all">
                      {/* Header with Title and Clickable Get Key Link */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800/60 pb-2.5">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-semibold text-zinc-200">{activePreset.name} Preset Details</span>
                            <span className="text-[9px] font-medium bg-emerald-950 text-emerald-400 border border-emerald-800/30 px-1.5 py-0.2 rounded font-mono">
                              {activePreset.compatibility || "OpenAI Compatible"}
                            </span>
                          </div>
                          {activePreset.shortDesc && (
                            <p className="text-[11px] text-zinc-400 mt-0.5">{activePreset.shortDesc}</p>
                          )}
                        </div>
                        {activePreset.getKeyUrl && (
                          <a
                            href={activePreset.getKeyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-400 hover:text-indigo-300 hover:underline cursor-pointer bg-indigo-950/40 hover:bg-indigo-950/80 px-2.5 py-1 rounded-lg border border-indigo-800/30 self-start sm:self-center shrink-0 transition-colors"
                          >
                            <span>Get API Key</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>

                      {/* Endpoint Base URL display */}
                      <div className="space-y-1">
                        <span className="block text-[10px] font-medium text-zinc-500 uppercase tracking-wider">
                          Endpoint Base URL (Required in configuration)
                        </span>
                        <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 font-mono text-[11px]">
                          <span className="text-indigo-300 truncate flex-1">{activePreset.baseUrl}</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(activePreset.baseUrl, "url")}
                            className="text-zinc-500 hover:text-zinc-300 p-0.5 transition-colors shrink-0"
                            title="Copy base URL"
                          >
                            {copiedId === "url" ? (
                              <span className="text-[10px] text-emerald-400 font-semibold">Copied!</span>
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Curl CLI model-discovery command pattern specified by user */}
                      {activePreset.fetchPattern && (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="block text-[10px] font-medium text-zinc-500 uppercase tracking-wider">
                              Discovery & Query Guide (Terminal Reference)
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy(activePreset.fetchPattern || "", "fetch")}
                              className="text-zinc-500 hover:text-indigo-400 text-[10px] font-semibold transition-colors flex items-center gap-1"
                            >
                              {copiedId === "fetch" ? (
                                <span className="text-[10px] text-emerald-400">Copied Command!</span>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy Command</span>
                                </>
                              )}
                            </button>
                          </div>
                          <pre className="bg-zinc-950 border border-zinc-900 rounded-lg p-2.5 text-[10px] font-mono text-zinc-400 overflow-x-auto whitespace-pre leading-relaxed scrollbar-thin">
                            {activePreset.fetchPattern}
                          </pre>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* Form: Add / Edit Provider */}
              <form onSubmit={handleSubmit} className="bg-zinc-950 p-4 border border-zinc-800 rounded-2xl space-y-3">
                <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2">
                  <h4 className="text-xs font-semibold text-zinc-200">
                    {editingId ? "Edit Provider" : "Add New AI Provider"}
                  </h4>
                  {editingId && (
                    <button
                      type="button"
                      onClick={handleClearForm}
                      className="text-[11px] text-zinc-400 hover:text-zinc-200"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-zinc-400 mb-1">Provider Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. OpenAI, Groq, Local Llama"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg text-xs px-3 py-2 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex items-center gap-2 my-1">
                  <input
                    type="checkbox"
                    id="check-gemini"
                    checked={isBuiltInGemini}
                    onChange={(e) => {
                      setIsBuiltInGemini(e.target.checked);
                      if (e.target.checked) {
                        setBaseUrl("https://generativelanguage.googleapis.com");
                        setModel("gemini-3.6-flash");
                        setAvailableModels(["gemini-3.6-flash", "gemini-3.1-pro-preview", "gemini-3.1-flash-lite"]);
                      }
                    }}
                    className="rounded bg-zinc-900 border-zinc-700 text-indigo-600 focus:ring-indigo-500"
                  />
                  <label htmlFor="check-gemini" className="text-xs text-zinc-300 font-medium select-none cursor-pointer">
                    Use Built-in Gemini API (Uses server environment key)
                  </label>
                </div>

                {!isBuiltInGemini && (
                  <>
                    <div>
                      <label className="block text-[11px] font-medium text-zinc-400 mb-1 flex items-center gap-1">
                        <Key className="w-3 h-3 text-zinc-500" /> API Key (Optional for local servers)
                      </label>
                      <input
                        type="password"
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder="sk-..."
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg text-xs px-3 py-2 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-zinc-400 mb-1 flex items-center gap-1">
                        <Globe className="w-3 h-3 text-zinc-500" /> Base URL / Endpoint
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={baseUrl}
                          onChange={(e) => setBaseUrl(e.target.value)}
                          placeholder="https://api.openai.com/v1"
                          className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg text-xs px-3 py-2 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 font-mono"
                        />
                        <button
                          type="button"
                          onClick={handleCheckUrl}
                          disabled={isCheckingUrl}
                          className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 text-white disabled:text-zinc-500 border border-zinc-950 rounded-lg text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5 shrink-0 shadow-tactile-sm"
                        >
                          {isCheckingUrl ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          )}
                          <span>Check</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}

                {/* Default / Primary Model Input */}
                <div>
                  <label className="block text-[11px] font-medium text-zinc-400 mb-1 flex items-center gap-1">
                    <Cpu className="w-3 h-3 text-zinc-500" /> Default Active Model
                  </label>
                  <input
                    type="text"
                    value={model}
                    onChange={(e) => {
                      setModel(e.target.value);
                      if (e.target.value && !availableModels.includes(e.target.value)) {
                        setAvailableModels([...availableModels, e.target.value]);
                      }
                    }}
                    placeholder="e.g. gpt-4o-mini, gemini-3.6-flash, llama3.2"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg text-xs px-3 py-2 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>

                {/* Multiple Saved Models for Provider */}
                <div className="space-y-1.5 pt-1">
                  <label className="block text-[11px] font-medium text-zinc-400 flex items-center justify-between">
                    <span>Selectable Saved Models for Provider ({availableModels.length})</span>
                    {availableModels.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setIsTestModalOpen(true)}
                        className="text-[11px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 hover:underline cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Test models</span>
                      </button>
                    )}
                  </label>

                  {/* Tag Chips for Available Models */}
                  <div className="flex flex-wrap gap-1.5 bg-zinc-900 p-2 rounded-xl border border-zinc-800 min-h-[38px] items-center">
                    {availableModels.length === 0 ? (
                      <span className="text-[11px] text-zinc-500 italic">No additional models saved. Fetch models or add below.</span>
                    ) : (
                      availableModels.map((m) => {
                        const isDefault = m === model;
                        return (
                          <div
                            key={m}
                            className={`flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-md border transition-colors ${
                              isDefault
                                ? "bg-indigo-950 text-indigo-300 border-indigo-700/80 font-semibold"
                                : "bg-zinc-800 text-zinc-300 border-zinc-700/60"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => setModel(m)}
                              title="Click to set as default model"
                              className="hover:underline flex items-center gap-1"
                            >
                              {isDefault && <Check className="w-3 h-3 text-indigo-400" />}
                              {m}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveAvailableModel(m)}
                              className="text-zinc-500 hover:text-rose-400 ml-1"
                              title="Remove model option"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Add Custom Model Input */}
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={newModelInput}
                      onChange={(e) => setNewModelInput(e.target.value)}
                      placeholder="Add another model tag..."
                      className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg text-xs px-3 py-1.5 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 font-mono"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddAvailableModel(newModelInput);
                          setNewModelInput("");
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        handleAddAvailableModel(newModelInput);
                        setNewModelInput("");
                      }}
                      className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 rounded-lg text-xs font-medium"
                    >
                      Add Model
                    </button>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={handleFetchModels}
                    disabled={isFetchingModels}
                    className="flex-1 py-2 px-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/60 rounded-xl text-xs font-medium text-zinc-200 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isFetchingModels ? "animate-spin text-indigo-400" : ""}`} />
                    Fetch Models from API
                  </button>

                  <button
                    type="submit"
                    className="flex-1 py-2 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors"
                  >
                    {editingId ? "Update Provider" : "Save Provider"}
                  </button>
                </div>

                {/* Status Feedback */}
                {statusMsg && (
                  <div
                    className={`p-2.5 rounded-xl text-xs flex items-center gap-2 ${
                      statusMsg.type === "success"
                        ? "bg-emerald-950/60 border border-emerald-800/60 text-emerald-300"
                        : statusMsg.type === "error"
                        ? "bg-rose-950/60 border border-rose-800/60 text-rose-300"
                        : "bg-indigo-950/60 border border-indigo-800/60 text-indigo-300"
                    }`}
                  >
                    {statusMsg.type === "success" ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    )}
                    <span>{statusMsg.text}</span>
                  </div>
                )}

                {/* Discovered Models List with Search Bar */}
                {fetchedModels.length > 0 && (
                  <div className="mt-2 space-y-2 bg-zinc-900/90 border border-zinc-800 rounded-xl p-3">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                        Discovered Models ({filteredFetchedModels.length}/{fetchedModels.length})
                      </label>
                      <span className="text-[10px] text-zinc-500">Click model to add to provider</span>
                    </div>

                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-2.5" />
                      <input
                        type="text"
                        value={searchModelFilter}
                        onChange={(e) => setSearchModelFilter(e.target.value)}
                        placeholder="Search discovered models..."
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg text-xs pl-8 pr-3 py-1.5 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 font-mono"
                      />
                      {searchModelFilter && (
                        <button
                          type="button"
                          onClick={() => setSearchModelFilter("")}
                          className="absolute right-2.5 top-2.5 text-zinc-500 hover:text-zinc-300"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    <div className="max-h-36 overflow-y-auto border border-zinc-800/80 bg-zinc-950 rounded-lg p-1.5 space-y-1">
                      {filteredFetchedModels.length === 0 ? (
                        <div className="text-[11px] text-zinc-500 p-2 text-center">No models matching "{searchModelFilter}"</div>
                      ) : (
                        filteredFetchedModels.map((m) => {
                          const isAdded = availableModels.includes(m);
                          return (
                            <button
                              type="button"
                              key={m}
                              onClick={() => {
                                handleAddAvailableModel(m);
                                if (!model) setModel(m);
                              }}
                              className={`w-full text-left px-2 py-1 rounded flex items-center justify-between text-xs font-mono transition-colors ${
                                isAdded
                                  ? "bg-indigo-950/60 text-indigo-300 hover:bg-indigo-900/60"
                                  : "hover:bg-zinc-800 text-zinc-300"
                              }`}
                            >
                              <span className="truncate">{m}</span>
                              {isAdded ? (
                                <span className="text-[10px] text-indigo-400 font-semibold shrink-0 ml-2">Added ✓</span>
                              ) : (
                                <span className="text-[10px] text-zinc-500 hover:text-indigo-400 shrink-0 ml-2">+ Add</span>
                              )}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </form>
            </div>
          )}

          {/* TAB 3: ABOUT APP */}
          {activeTab === "about" && (
            <div className="space-y-5">
              {/* Hero Banner */}
              <div className="bg-gradient-to-br from-indigo-950/80 via-zinc-950 to-zinc-900 p-5 border border-indigo-800/50 rounded-2xl flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                <div className="w-14 h-14 rounded-2xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shrink-0 shadow-inner">
                  <Sparkles className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2 justify-center sm:justify-start">
                    AI Studio Multi-Model Copilot
                  </h3>
                  <p className="text-xs text-zinc-300 mt-1">
                    An advanced multi-provider LLM workstation featuring broadcast prompting, side-by-side comparison, context window tracking, and interactive code editor execution.
                  </p>
                </div>
              </div>

              {/* Application Details & Author Metadata */}
              <div className="bg-zinc-950 p-4 border border-zinc-800 rounded-2xl space-y-3">
                <h4 className="text-xs font-semibold text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-indigo-400" />
                  <span>Version & Author Information</span>
                </h4>
                <div className="p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl space-y-2 font-mono text-xs">
                  <div className="flex items-center justify-between text-zinc-300">
                    <span className="text-zinc-500">Credits / Version:</span>
                    <span className="text-indigo-300 font-bold">Created by Jamie Reddin | V. 1.7.0 | 2026</span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-300">
                    <span className="text-zinc-500">Contact / Author:</span>
                    <span className="text-zinc-200">Jamiereddin@myself.com</span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-300">
                    <span className="text-zinc-500">Runtime Architecture:</span>
                    <span className="text-emerald-400">Node.js + React 18 + Vite + Express proxy</span>
                  </div>
                </div>
              </div>

              {/* Core Features */}
              <div className="bg-zinc-950 p-4 border border-zinc-800 rounded-2xl space-y-3">
                <h4 className="text-xs font-semibold text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span>Key App Features</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 bg-zinc-900 border border-zinc-800/80 rounded-xl">
                    <span className="font-semibold text-indigo-300 block mb-0.5">🌐 Multi-Model Broadcast</span>
                    <p className="text-[11px] text-zinc-400">Send prompts to multiple LLMs simultaneously across saved providers.</p>
                  </div>

                  <div className="p-2.5 bg-zinc-900 border border-zinc-800/80 rounded-xl">
                    <span className="font-semibold text-cyan-300 block mb-0.5">⚡ Code IDE & Copilot</span>
                    <p className="text-[11px] text-zinc-400">Integrated code editor with JavaScript/Python execution & OneCompiler embed.</p>
                  </div>

                  <div className="p-2.5 bg-zinc-900 border border-zinc-800/80 rounded-xl">
                    <span className="font-semibold text-emerald-300 block mb-0.5">📊 Context Window Progress Bar</span>
                    <p className="text-[11px] text-zinc-400">Visual progress meter tracking real-time context token usage for every prompt.</p>
                  </div>

                  <div className="p-2.5 bg-zinc-900 border border-zinc-800/80 rounded-xl">
                    <span className="font-semibold text-amber-300 block mb-0.5">⌨️ Command Palette & Sync</span>
                    <p className="text-[11px] text-zinc-400">Cmd/Ctrl+K focus, Cmd/Ctrl+Shift+P command palette, and local sync state indicator.</p>
                  </div>
                </div>
              </div>

              {/* App Use Cases */}
              <div className="bg-zinc-950 p-4 border border-zinc-800 rounded-2xl space-y-2">
                <h4 className="text-xs font-semibold text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Code2 className="w-4 h-4 text-indigo-400" />
                  <span>Primary Use Cases</span>
                </h4>
                <ul className="text-xs text-zinc-400 space-y-1.5 list-disc list-inside">
                  <li>Cross-model benchmarking and output quality evaluation across Gemini, OpenAI, Groq, and local Ollama.</li>
                  <li>Rapid web application prototyping, code refactoring, and AI-assisted debugging.</li>
                  <li>Side-by-side LLM response consistency testing and security audits.</li>
                  <li>Local development without external cloud dependencies using Ollama local endpoints.</li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB 4: CHROME EXTENSION INSTRUCTIONS */}
          {activeTab === "chrome" && (
            <div className="space-y-5">
              {/* Header Box */}
              <div className="bg-gradient-to-br from-indigo-950/80 via-zinc-950 to-zinc-900 p-5 border border-indigo-800/50 rounded-2xl flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                <div className="w-14 h-14 rounded-2xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shrink-0 shadow-inner">
                  <Puzzle className="w-7 h-7" />
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-bold text-white flex items-center gap-2 justify-center sm:justify-start">
                    Chrome Extension Mode Enabled
                  </h3>
                  <p className="text-xs text-zinc-300 mt-1">
                    Your workspace is fully prepared for installation directly inside Google Chrome's sidebar! Manifest v3 and background scripts are active.
                  </p>
                </div>
              </div>

              {/* Step-by-Step Guide */}
              <div className="bg-zinc-950 p-5 border border-zinc-800 rounded-2xl space-y-4">
                <h4 className="text-xs font-semibold text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-indigo-400" />
                  <span>How to Install Your Extension</span>
                </h4>

                <div className="space-y-4 text-xs text-zinc-300">
                  <div className="flex gap-3">
                    <span className="w-5 h-5 rounded-full bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 flex items-center justify-center font-bold text-[10px] shrink-0">1</span>
                    <div className="space-y-1.5 flex-1">
                      <p className="font-semibold text-zinc-100">Build the Extension Files</p>
                      <p className="text-[11px] text-zinc-400">Run the compiler build in your workspace or local workspace directory. This produces the <code className="font-mono text-zinc-300 bg-zinc-900 px-1 py-0.5 rounded border border-zinc-800">dist/</code> folder containing compiled bundle files, alongside <code className="font-mono text-zinc-300 bg-zinc-900 px-1 py-0.5 rounded border border-zinc-800">manifest.json</code> and <code className="font-mono text-zinc-300 bg-zinc-900 px-1 py-0.5 rounded border border-zinc-800">background.js</code>.</p>
                      <pre className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg font-mono text-[11px] text-indigo-300 flex items-center justify-between">
                        <span>npm run build</span>
                        <button 
                          type="button"
                          onClick={() => handleCopy("npm run build", "cmd-build")}
                          className="text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </pre>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <span className="w-5 h-5 rounded-full bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 flex items-center justify-center font-bold text-[10px] shrink-0">2</span>
                    <div>
                      <p className="font-semibold text-zinc-100">Open Chrome Extensions Panel</p>
                      <p className="text-[11px] text-zinc-400">Launch Google Chrome, and navigate to <code className="font-mono text-indigo-400 bg-zinc-900 px-1 py-0.5 rounded border border-zinc-800 select-all">chrome://extensions/</code> in your browser search bar.</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <span className="w-5 h-5 rounded-full bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 flex items-center justify-center font-bold text-[10px] shrink-0">3</span>
                    <div>
                      <p className="font-semibold text-zinc-100">Activate Developer Mode</p>
                      <p className="text-[11px] text-zinc-400">In the top right corner of the extension list dashboard, toggle the <strong className="text-indigo-300">Developer mode</strong> switch to <strong className="text-zinc-100">ON</strong>.</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <span className="w-5 h-5 rounded-full bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 flex items-center justify-center font-bold text-[10px] shrink-0">4</span>
                    <div>
                      <p className="font-semibold text-zinc-100">Load Unpacked Extension</p>
                      <p className="text-[11px] text-zinc-400">Click the <strong className="text-indigo-400">"Load unpacked"</strong> button in the top left. Select the built <strong className="text-zinc-100 font-mono">dist</strong> folder from your exported ZIP.</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <span className="w-5 h-5 rounded-full bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 flex items-center justify-center font-bold text-[10px] shrink-0">5</span>
                    <div>
                      <p className="font-semibold text-indigo-400">Launch from Chrome Toolbar</p>
                      <p className="text-[11px] text-zinc-400">Click the Extension icon in Chrome's toolbar to slide the AI Assistant open inside your browser side panel. You're ready to chat, code, and compare models side-by-side!</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Configuration assets */}
              <div className="bg-zinc-950 p-4 border border-zinc-800 rounded-2xl space-y-3">
                <h4 className="text-xs font-semibold text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Code2 className="w-4 h-4 text-indigo-400" />
                  <span>Extension Asset Configuration</span>
                </h4>
                
                <p className="text-[11px] text-zinc-400">
                  These files are generated dynamically inside the root <code className="font-mono text-zinc-200">/public</code> folder and copy over into <code className="font-mono text-zinc-200">/dist</code> automatically upon compiling the app.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="bg-zinc-900 border border-zinc-800 p-3 rounded-xl flex items-start gap-2.5">
                    <div className="p-1 rounded bg-indigo-500/10 text-indigo-400 shrink-0">
                      <Code2 className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-bold text-zinc-200 block truncate font-mono">manifest.json</span>
                      <span className="text-[10px] text-zinc-500 block mb-2">Extension identity, permissions & assets</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(`{\n  "manifest_version": 3,\n  "name": "Remix AI Chat Sidebar",\n  "version": "1.0.0",\n  "permissions": ["sidePanel", "storage"],\n  "background": { "service_worker": "background.js" }\n}`, "mfs")}
                        className="text-[10px] text-indigo-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" /> Copy Manifest JSON
                      </button>
                    </div>
                  </div>

                  <div className="bg-zinc-900 border border-zinc-800 p-3 rounded-xl flex items-start gap-2.5">
                    <div className="p-1 rounded bg-indigo-500/10 text-indigo-400 shrink-0">
                      <Cpu className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-bold text-zinc-200 block truncate font-mono">background.js</span>
                      <span className="text-[10px] text-zinc-500 block mb-2">Service worker opening the side panel</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(`chrome.runtime.onInstalled.addListener(() => {\n  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });\n});`, "bgjs")}
                        className="text-[10px] text-indigo-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" /> Copy Worker Code
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Bottom Row Actions */}
        <div className="flex items-center justify-end gap-3 px-5 py-3 border-t border-zinc-800 bg-zinc-950/90 shrink-0">
          <button
            type="button"
            onClick={() => {
              // Revert live Applied themes/previews
              onUpdateSettings(settings);
              onClose();
            }}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl text-xs font-semibold cursor-pointer transition-all"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onUpdateSettings({
                ...settings,
                theme: selectedTheme,
                fontSize: selectedFontSize,
                showTimestamps: showTimestampsState,
                enterToSend: enterToSendState,
                temperature: temperatureState,
                systemPrompt: systemPromptState,
                enableStreaming: enableStreamingState,
              });
              onClose();
            }}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md cursor-pointer transition-all"
          >
            Save & Close
          </button>
        </div>
      </div>

      {/* INNER DIALOG: MODEL TEST SUITE */}
      {isTestModalOpen && (
        <div className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-message-appear">
            
            {/* Title Bar */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800 bg-zinc-900">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-zinc-100">Model Capability Test Suite</h3>
                  <p className="text-[10px] text-zinc-400">Validate features (Text, Tools, Vision, Reasoning) across saved models</p>
                </div>
              </div>
              <button
                onClick={() => setIsTestModalOpen(false)}
                className="p-1 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                disabled={isTestingInProgress}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              
              {/* Model & Checkbox Configuration Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Models selection card */}
                <div className="bg-zinc-900/60 border border-zinc-800 p-3 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-zinc-300 uppercase tracking-wider">Models to Test</span>
                    <div className="flex items-center gap-2 text-[10px]">
                      <button
                        type="button"
                        onClick={() => setTestSelectedModels(availableModels)}
                        className="text-indigo-400 hover:underline"
                      >
                        All
                      </button>
                      <span className="text-zinc-600">|</span>
                      <button
                        type="button"
                        onClick={() => setTestSelectedModels([])}
                        className="text-indigo-400 hover:underline"
                      >
                        None
                      </button>
                    </div>
                  </div>
                  
                  <div className="max-h-36 overflow-y-auto space-y-1.5 p-1">
                    {availableModels.map((m) => {
                      const checked = testSelectedModels.includes(m);
                      return (
                        <label key={m} className="flex items-center gap-2 text-xs text-zinc-300 hover:bg-zinc-900 p-1.5 rounded-lg cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              if (checked) {
                                setTestSelectedModels(testSelectedModels.filter(x => x !== m));
                              } else {
                                setTestSelectedModels([...testSelectedModels, m]);
                              }
                            }}
                            className="rounded bg-zinc-950 border-zinc-700 text-indigo-600"
                          />
                          <span className="font-mono truncate">{m}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Capabilities selection card */}
                <div className="bg-zinc-900/60 border border-zinc-800 p-3 rounded-xl space-y-2">
                  <span className="text-[11px] font-bold text-zinc-300 uppercase tracking-wider block">Features to Probe</span>
                  
                  <div className="space-y-1.5 p-1">
                    {[
                      { id: "text", label: "Text Generation", desc: "Verifies basic text completion responses" },
                      { id: "tools", label: "Tool Calling", desc: "Verifies function definition and call parsing" },
                      { id: "images", label: "Vision / Multimodal", desc: "Verifies image attachment base64 processing" },
                      { id: "reasoning", label: "Reasoning capabilities", desc: "Verifies multi-step logic puzzle execution" }
                    ].map((cap) => {
                      const checked = testTypes.includes(cap.id);
                      return (
                        <label key={cap.id} className="flex items-start gap-2.5 text-xs text-zinc-300 hover:bg-zinc-900 p-1.5 rounded-lg cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              if (checked) {
                                setTestTypes(testTypes.filter(x => x !== cap.id));
                              } else {
                                setTestTypes([...testTypes, cap.id]);
                              }
                            }}
                            className="rounded mt-0.5 bg-zinc-950 border-zinc-700 text-indigo-600"
                          />
                          <div>
                            <span className="font-semibold text-zinc-200">{cap.label}</span>
                            <p className="text-[10px] text-zinc-500">{cap.desc}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Action Run Diagnostics Button */}
              <div className="flex items-center justify-between bg-zinc-900 border border-zinc-800 p-3 rounded-xl">
                <div className="text-xs text-zinc-400">
                  {isTestingInProgress ? (
                    <span className="flex items-center gap-1.5 text-indigo-400 font-semibold animate-pulse">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Running diagnostic probes on active models...</span>
                    </span>
                  ) : (
                    <span>Ready to test API endpoint and selected capabilities.</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={runModelDiagnostics}
                  disabled={isTestingInProgress || testSelectedModels.length === 0 || testTypes.length === 0}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 text-white disabled:text-zinc-500 rounded-xl text-xs font-semibold shadow-md transition-all cursor-pointer"
                >
                  Run Test
                </button>
              </div>

              {/* Matrix Grid Results */}
              {Object.keys(testResults).length > 0 && (
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">Diagnostics Matrix Results</span>
                  
                  <div className="border border-zinc-800 rounded-xl overflow-hidden bg-zinc-900/40">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-zinc-900 border-b border-zinc-800 text-zinc-400 font-semibold">
                            <th className="p-3">Model</th>
                            {testTypes.includes("text") && <th className="p-3 text-center">Text</th>}
                            {testTypes.includes("tools") && <th className="p-3 text-center">Tools</th>}
                            {testTypes.includes("images") && <th className="p-3 text-center">Images</th>}
                            {testTypes.includes("reasoning") && <th className="p-3 text-center">Reasoning</th>}
                          </tr>
                        </thead>
                        <tbody>
                          {Object.entries(testResults).map(([modelName, probes]) => (
                            <tr key={modelName} className="border-b border-zinc-800/60 hover:bg-zinc-900/20 font-mono">
                              <td className="p-3 font-semibold text-zinc-200 truncate max-w-[150px]" title={modelName}>{modelName}</td>
                              
                              {testTypes.map((tType) => {
                                const result = probes[tType];
                                if (!result) return null;
                                return (
                                  <td key={tType} className="p-3 text-center">
                                    {result.status === "pending" && (
                                      <span className="inline-flex items-center gap-1 text-[10px] text-zinc-500 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800">
                                        <Clock className="w-3 h-3 text-zinc-600" /> Wait
                                      </span>
                                    )}
                                    {result.status === "running" && (
                                      <span className="inline-flex items-center gap-1 text-[10px] text-indigo-400 bg-indigo-950/20 px-2 py-0.5 rounded border border-indigo-900/20 animate-pulse">
                                        <RefreshCw className="w-3 h-3 animate-spin" /> Probe
                                      </span>
                                    )}
                                    {result.status === "success" && (
                                      <span
                                        className="inline-flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-900/30 group relative cursor-help"
                                        title={result.detail}
                                      >
                                        <Check className="w-3.5 h-3.5 text-emerald-400 font-bold" /> Supported
                                        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block bg-zinc-950 border border-zinc-800 p-2 rounded shadow-xl text-[10px] font-sans text-zinc-300 w-48 z-10 whitespace-normal text-left">
                                          {result.detail}
                                        </span>
                                      </span>
                                    )}
                                    {result.status === "error" && (
                                      <span
                                        className="inline-flex items-center gap-1 text-[10px] text-rose-400 bg-rose-950/40 px-2 py-0.5 rounded border border-rose-900/30 group relative cursor-help"
                                        title={result.detail}
                                      >
                                        <X className="w-3.5 h-3.5 text-rose-400" /> Unsupported
                                        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block bg-zinc-950 border border-zinc-800 p-2 rounded shadow-xl text-[10px] font-sans text-rose-300 w-48 z-10 whitespace-normal text-left">
                                          {result.detail}
                                        </span>
                                      </span>
                                    )}
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  
                  <p className="text-[10px] text-zinc-500 italic">Tip: Hover over "Supported" or "Unsupported" tags in the grid to see exact response snippets or error details.</p>
                </div>
              )}

            </div>

            {/* Bottom Close Action bar */}
            <div className="px-5 py-3 border-t border-zinc-800 bg-zinc-900 flex justify-end">
              <button
                type="button"
                onClick={() => setIsTestModalOpen(false)}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl text-xs font-semibold cursor-pointer transition-all"
                disabled={isTestingInProgress}
              >
                Close Diagnostics
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
