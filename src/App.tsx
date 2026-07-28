import { useState, useEffect, useCallback } from "react";
import { Header } from "./components/Header";
import { ModeTabs } from "./components/ModeTabs";
import { ChatView } from "./components/ChatView";
import { MultiView } from "./components/MultiView";
import { CompareView } from "./components/CompareView";
import { CodeIde } from "./components/CodeIde";
import { SidebarDrawer } from "./components/SidebarDrawer";
import { SettingsModal } from "./components/SettingsModal";
import { CommandPalette } from "./components/CommandPalette";
import {
  MessageSquare,
  Terminal,
  Layers,
  Columns,
  Settings,
  Sparkles,
  Bot,
  ChevronRight,
  Cpu,
  Command,
} from "lucide-react";
import {
  ChatMode,
  Provider,
  Message,
  AppSettings,
  SelectedModelTarget,
  TokenUsage,
} from "./types";
import {
  loadProviders,
  saveProviders,
  loadChatHistory,
  saveChatHistory,
  clearChatHistory,
  loadSettings,
  saveSettings,
} from "./lib/storage";

export default function App() {
  const [currentMode, setCurrentMode] = useState<ChatMode>("chat");
  const [providers, setProviders] = useState<Provider[]>([]);
  const [selectedProviderId, setSelectedProviderId] = useState<string>("");

  // Model Selection state for Multi and Compare modes
  const [selectedMultiModels, setSelectedMultiModels] = useState<SelectedModelTarget[]>([]);
  const [selectedCompareModels, setSelectedCompareModels] = useState<SelectedModelTarget[]>([]);

  const [settings, setSettings] = useState<AppSettings>(loadSettings());

  // Apply theme to root document when settings.theme changes
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("theme-charcoal", "theme-obsidian", "theme-cyber", "theme-slate");
    const activeTheme = settings.theme || "charcoal";
    root.classList.add(`theme-${activeTheme}`);
  }, [settings.theme]);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Sync state tracking
  const [syncStatus, setSyncStatus] = useState<"synced" | "syncing" | "error">("synced");
  const [lastSyncTime, setLastSyncTime] = useState<number>(Date.now());

  // Chat message histories for each mode
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [ideMessages, setIdeMessages] = useState<Message[]>([]);
  const [multiMessages, setMultiMessages] = useState<Message[]>([]);
  const [compareMessagesA, setCompareMessagesA] = useState<Message[]>([]);
  const [compareMessagesB, setCompareMessagesB] = useState<Message[]>([]);

  // Load providers on init
  useEffect(() => {
    const loaded = loadProviders();
    setProviders(loaded);
    if (loaded.length > 0) {
      setSelectedProviderId(loaded[0].id);
    }
  }, []);

  // Load messages when mode changes
  useEffect(() => {
    if (currentMode === "chat") setChatMessages(loadChatHistory("chat"));
    if (currentMode === "ide") setIdeMessages(loadChatHistory("ide"));
    if (currentMode === "multi") setMultiMessages(loadChatHistory("multi"));
    if (currentMode === "compare") {
      setCompareMessagesA(loadChatHistory("compare_a"));
      setCompareMessagesB(loadChatHistory("compare_b"));
    }
  }, [currentMode]);

  // Save messages when updated with Sync status feedback
  const notifySyncing = useCallback(() => {
    setSyncStatus("syncing");
    const timer = setTimeout(() => {
      setSyncStatus("synced");
      setLastSyncTime(Date.now());
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (currentMode === "chat") {
      saveChatHistory("chat", chatMessages);
      notifySyncing();
    }
  }, [chatMessages, currentMode, notifySyncing]);

  useEffect(() => {
    if (currentMode === "ide") {
      saveChatHistory("ide", ideMessages);
      notifySyncing();
    }
  }, [ideMessages, currentMode, notifySyncing]);

  useEffect(() => {
    if (currentMode === "multi") {
      saveChatHistory("multi", multiMessages);
      notifySyncing();
    }
  }, [multiMessages, currentMode, notifySyncing]);

  useEffect(() => {
    if (currentMode === "compare") {
      saveChatHistory("compare_a", compareMessagesA);
      saveChatHistory("compare_b", compareMessagesB);
      notifySyncing();
    }
  }, [compareMessagesA, compareMessagesB, currentMode, notifySyncing]);

  // Manual Storage Sync
  const handleManualSync = () => {
    setSyncStatus("syncing");
    try {
      saveProviders(providers);
      saveSettings(settings);
      saveChatHistory("chat", chatMessages);
      saveChatHistory("ide", ideMessages);
      saveChatHistory("multi", multiMessages);
      saveChatHistory("compare_a", compareMessagesA);
      saveChatHistory("compare_b", compareMessagesB);

      setTimeout(() => {
        setSyncStatus("synced");
        setLastSyncTime(Date.now());
      }, 500);
    } catch (err) {
      console.error("Manual sync failed", err);
      setSyncStatus("error");
    }
  };

  // Helper to focus active chat input textarea
  const focusChatInput = useCallback(() => {
    const textareas = document.querySelectorAll("textarea");
    if (textareas.length > 0) {
      const activeTextarea = textareas[textareas.length - 1] as HTMLTextAreaElement;
      activeTextarea.focus();
    }
  }, []);

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCmdOrCtrl = e.metaKey || e.ctrlKey;

      // Cmd/Ctrl + Shift + P  OR  Cmd/Ctrl + P -> Open Command Palette
      if (isCmdOrCtrl && (e.key === "p" || e.key === "P")) {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
        return;
      }

      // Cmd/Ctrl + K -> Focus active Chat Input
      if (isCmdOrCtrl && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        focusChatInput();
        return;
      }

      // Cmd/Ctrl + B -> Toggle Desktop Sidebar
      if (isCmdOrCtrl && (e.key === "b" || e.key === "B")) {
        e.preventDefault();
        setIsDesktopSidebarOpen((prev) => !prev);
        return;
      }

      // Cmd/Ctrl + S -> Force Manual Sync
      if (isCmdOrCtrl && (e.key === "s" || e.key === "S")) {
        e.preventDefault();
        handleManualSync();
        return;
      }

      // Cmd/Ctrl + 1..4 -> Mode Switching
      if (isCmdOrCtrl && e.key === "1") {
        e.preventDefault();
        setCurrentMode("chat");
        return;
      }
      if (isCmdOrCtrl && e.key === "2") {
        e.preventDefault();
        setCurrentMode("ide");
        return;
      }
      if (isCmdOrCtrl && e.key === "3") {
        e.preventDefault();
        setCurrentMode("multi");
        return;
      }
      if (isCmdOrCtrl && e.key === "4") {
        e.preventDefault();
        setCurrentMode("compare");
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [focusChatInput]);

  const handleUpdateSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
    notifySyncing();
  };

  // Provider Handlers
  const handleSaveProvider = (providerData: Omit<Provider, "id"> & { id?: string }) => {
    let updated: Provider[];
    if (providerData.id) {
      updated = providers.map((p) =>
        p.id === providerData.id ? ({ ...providerData, id: providerData.id } as Provider) : p
      );
    } else {
      const newProv: Provider = {
        ...providerData,
        id: `prov_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      };
      updated = [...providers, newProv];
    }
    setProviders(updated);
    saveProviders(updated);
    notifySyncing();

    if (!selectedProviderId && updated.length > 0) {
      setSelectedProviderId(updated[0].id);
    }
  };

  const handleSelectProviderModel = (providerId: string, modelName: string) => {
    const updated = providers.map((p) => {
      if (p.id === providerId) {
        return { ...p, model: modelName };
      }
      return p;
    });
    setProviders(updated);
    saveProviders(updated);
    notifySyncing();
  };

  const handleDeleteProvider = (id: string) => {
    const updated = providers.filter((p) => p.id !== id);
    setProviders(updated);
    saveProviders(updated);
    notifySyncing();

    if (selectedProviderId === id && updated.length > 0) {
      setSelectedProviderId(updated[0].id);
    }
  };

  const handleClearCurrentChat = () => {
    if (currentMode === "chat") {
      setChatMessages([]);
      clearChatHistory("chat");
    } else if (currentMode === "ide") {
      setIdeMessages([]);
      clearChatHistory("ide");
    } else if (currentMode === "multi") {
      setMultiMessages([]);
      clearChatHistory("multi");
    } else if (currentMode === "compare") {
      setCompareMessagesA([]);
      setCompareMessagesB([]);
      clearChatHistory("compare_a");
      clearChatHistory("compare_b");
    }
    notifySyncing();
  };

  // Chat API call helper
  const sendApiRequest = async (
    provider: Provider,
    messagesList: Message[],
    systemPrompt?: string
  ): Promise<{ content: string; usage?: TokenUsage }> => {
    const formatted = messagesList.map((m) => ({
      role: m.role === "ai" ? "assistant" : m.role,
      content: m.content,
    }));

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        provider,
        messages: formatted,
        systemPrompt,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to communicate with AI provider.");
    }
    return {
      content: data.content,
      usage: data.usage,
    };
  };

  // Message Editing, Regeneration, Deletion
  const handleEditMessage = (modeKey: string, messageId: string, newContent: string) => {
    if (modeKey === "chat") {
      setChatMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, content: newContent } : m)));
    } else if (modeKey === "ide") {
      setIdeMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, content: newContent } : m)));
    } else if (modeKey === "multi") {
      setMultiMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, content: newContent } : m)));
    } else if (modeKey === "compare_a") {
      setCompareMessagesA((prev) => prev.map((m) => (m.id === messageId ? { ...m, content: newContent } : m)));
    } else if (modeKey === "compare_b") {
      setCompareMessagesB((prev) => prev.map((m) => (m.id === messageId ? { ...m, content: newContent } : m)));
    }
  };

  const handleRegenerateMessage = async (modeKey: string, messageId: string) => {
    let list: Message[] = [];
    if (modeKey === "chat") list = chatMessages;
    else if (modeKey === "ide") list = ideMessages;
    else if (modeKey === "compare_a") list = compareMessagesA;
    else if (modeKey === "compare_b") list = compareMessagesB;

    const targetIndex = list.findIndex((m) => m.id === messageId);
    if (targetIndex === -1) return;

    const history = list.slice(0, targetIndex);
    const targetProvider = providers.find((p) => p.id === selectedProviderId) || providers[0];

    if (!targetProvider) return;

    setIsLoading(true);
    try {
      const systemPrompt =
        modeKey === "ide"
          ? "You are an expert software engineer and programming assistant in an integrated IDE. Provide clear, well-structured, clean, production-ready code with concise explanations."
          : undefined;

      const response = await sendApiRequest(targetProvider, history, systemPrompt);

      const updatedMsg: Message = {
        id: messageId,
        role: "assistant",
        content: response.content,
        timestamp: Date.now(),
        modelTag: `${targetProvider.name} · ${targetProvider.model}`,
        providerId: targetProvider.id,
        tokenUsage: response.usage,
      };

      const newList = list.map((m) => (m.id === messageId ? updatedMsg : m));

      if (modeKey === "chat") setChatMessages(newList);
      else if (modeKey === "ide") setIdeMessages(newList);
      else if (modeKey === "compare_a") setCompareMessagesA(newList);
      else if (modeKey === "compare_b") setCompareMessagesB(newList);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("Regeneration failed", message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteMessage = (modeKey: string, messageId: string) => {
    if (modeKey === "chat") setChatMessages((prev) => prev.filter((m) => m.id !== messageId));
    else if (modeKey === "ide") setIdeMessages((prev) => prev.filter((m) => m.id !== messageId));
    else if (modeKey === "multi") setMultiMessages((prev) => prev.filter((m) => m.id !== messageId));
    else if (modeKey === "compare_a") setCompareMessagesA((prev) => prev.filter((m) => m.id !== messageId));
    else if (modeKey === "compare_b") setCompareMessagesB((prev) => prev.filter((m) => m.id !== messageId));
  };

  // Handle Single Send for Chat & IDE
  const handleSingleSend = async (text: string, systemPrompt?: string) => {
    const activeProvider =
      providers.find((p) => p.id === selectedProviderId) || providers[0];

    if (!activeProvider) {
      alert("Please configure an AI Provider in Settings ⚙");
      setIsSettingsOpen(true);
      return;
    }

    const userMsg: Message = {
      id: `msg_${Date.now()}`,
      role: "user",
      content: text,
      timestamp: Date.now(),
    };

    if (currentMode === "chat") setChatMessages((prev) => [...prev, userMsg]);
    if (currentMode === "ide") setIdeMessages((prev) => [...prev, userMsg]);

    setIsLoading(true);

    try {
      const history = currentMode === "chat" ? [...chatMessages, userMsg] : [...ideMessages, userMsg];
      const response = await sendApiRequest(activeProvider, history, systemPrompt);

      const aiMsg: Message = {
        id: `msg_ai_${Date.now()}`,
        role: "assistant",
        content: response.content,
        timestamp: Date.now(),
        modelTag: `${activeProvider.name} · ${activeProvider.model}`,
        providerId: activeProvider.id,
        tokenUsage: response.usage,
      };

      if (currentMode === "chat") setChatMessages((prev) => [...prev, aiMsg]);
      if (currentMode === "ide") setIdeMessages((prev) => [...prev, aiMsg]);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      const errMsg: Message = {
        id: `msg_err_${Date.now()}`,
        role: "system",
        content: `Error: ${message}`,
        timestamp: Date.now(),
      };
      if (currentMode === "chat") setChatMessages((prev) => [...prev, errMsg]);
      if (currentMode === "ide") setIdeMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Multi Mode Send across selected models
  const handleMultiSend = async (text: string, targets: SelectedModelTarget[]) => {
    if (targets.length === 0) {
      alert("Select at least one model target using '+ Select Models'.");
      return;
    }

    const userMsg: Message = {
      id: `msg_${Date.now()}`,
      role: "user",
      content: text,
      timestamp: Date.now(),
    };

    setMultiMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const results = await Promise.allSettled(
        targets.map(async (t) => {
          const baseProv = providers.find((p) => p.id === t.providerId) || providers[0];
          if (!baseProv) throw new Error(`Provider not found for ${t.providerName}`);

          const provConfig: Provider = {
            ...baseProv,
            model: t.modelName,
          };

          const res = await sendApiRequest(provConfig, [userMsg]);
          return { target: t, res };
        })
      );

      const responses: Message[] = results.map((r, index) => {
        const t = targets[index];
        if (r.status === "fulfilled") {
          return {
            id: `msg_multi_${Date.now()}_${index}`,
            role: "assistant",
            content: r.value.res.content,
            timestamp: Date.now(),
            modelTag: `${t.providerName} · ${t.modelName}`,
            providerId: t.providerId,
            tokenUsage: r.value.res.usage,
          };
        } else {
          return {
            id: `msg_multi_err_${Date.now()}_${index}`,
            role: "system",
            content: `${t.providerName} (${t.modelName}) failed: ${r.reason?.message || "Unknown error"}`,
            timestamp: Date.now(),
          };
        }
      });

      setMultiMessages((prev) => [...prev, ...responses]);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setMultiMessages((prev) => [
        ...prev,
        {
          id: `msg_err_${Date.now()}`,
          role: "system",
          content: `Broadcast error: ${message}`,
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Compare Mode Send for selected Model A & Model B
  const handleCompareSend = async (
    text: string,
    modelA: SelectedModelTarget,
    modelB: SelectedModelTarget
  ) => {
    const baseProvA = providers.find((p) => p.id === modelA.providerId) || providers[0];
    const baseProvB = providers.find((p) => p.id === modelB.providerId) || providers[1] || providers[0];

    if (!baseProvA || !baseProvB) {
      alert("Select valid providers for comparison.");
      return;
    }

    const provA: Provider = { ...baseProvA, model: modelA.modelName };
    const provB: Provider = { ...baseProvB, model: modelB.modelName };

    const userMsgA: Message = {
      id: `msg_a_${Date.now()}`,
      role: "user",
      content: text,
      timestamp: Date.now(),
    };
    const userMsgB: Message = {
      id: `msg_b_${Date.now()}`,
      role: "user",
      content: text,
      timestamp: Date.now(),
    };

    setCompareMessagesA((prev) => [...prev, userMsgA]);
    setCompareMessagesB((prev) => [...prev, userMsgB]);
    setIsLoading(true);

    try {
      const historyA = [...compareMessagesA, userMsgA];
      const historyB = [...compareMessagesB, userMsgB];

      const [replyA, replyB] = await Promise.allSettled([
        sendApiRequest(provA, historyA),
        sendApiRequest(provB, historyB),
      ]);

      if (replyA.status === "fulfilled") {
        setCompareMessagesA((prev) => [
          ...prev,
          {
            id: `msg_ai_a_${Date.now()}`,
            role: "assistant",
            content: replyA.value.content,
            timestamp: Date.now(),
            modelTag: `${modelA.providerName} · ${modelA.modelName}`,
            tokenUsage: replyA.value.usage,
          },
        ]);
      } else {
        setCompareMessagesA((prev) => [
          ...prev,
          {
            id: `msg_err_a_${Date.now()}`,
            role: "system",
            content: `Model A Error: ${replyA.reason?.message}`,
            timestamp: Date.now(),
          },
        ]);
      }

      if (replyB.status === "fulfilled") {
        setCompareMessagesB((prev) => [
          ...prev,
          {
            id: `msg_ai_b_${Date.now()}`,
            role: "assistant",
            content: replyB.value.content,
            timestamp: Date.now(),
            modelTag: `${modelB.providerName} · ${modelB.modelName}`,
            tokenUsage: replyB.value.usage,
          },
        ]);
      } else {
        setCompareMessagesB((prev) => [
          ...prev,
          {
            id: `msg_err_b_${Date.now()}`,
            role: "system",
            content: `Model B Error: ${replyB.reason?.message}`,
            timestamp: Date.now(),
          },
        ]);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("Compare error:", message);
    } finally {
      setIsLoading(false);
    }
  };

  const getActiveMessages = () => {
    if (currentMode === "chat") return chatMessages;
    if (currentMode === "ide") return ideMessages;
    if (currentMode === "multi") return multiMessages;
    return [];
  };

  const sidebarModes: { id: ChatMode; label: string; shortcut: string; icon: React.ReactNode }[] = [
    { id: "chat", label: "Chat", shortcut: "⌘1", icon: <MessageSquare className="w-4 h-4 text-indigo-400" /> },
    { id: "ide", label: "Code IDE & Assistant", shortcut: "⌘2", icon: <Terminal className="w-4 h-4 text-emerald-400" /> },
    { id: "multi", label: "Multi Broadcast", shortcut: "⌘3", icon: <Layers className="w-4 h-4 text-purple-400" /> },
    { id: "compare", label: "Compare Models", shortcut: "⌘4", icon: <Columns className="w-4 h-4 text-cyan-400" /> },
  ];

  return (
    <div className="flex flex-col h-screen w-screen bg-zinc-950 font-sans text-zinc-100 overflow-hidden antialiased select-none">
      <Header
        currentMode={currentMode}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onClearChat={handleClearCurrentChat}
        onToggleMobileMenu={() => setIsMobileMenuOpen(true)}
        onToggleDesktopSidebar={() => setIsDesktopSidebarOpen(!isDesktopSidebarOpen)}
        isDesktopSidebarOpen={isDesktopSidebarOpen}
        syncStatus={syncStatus}
        onTriggerSync={handleManualSync}
        lastSyncTime={lastSyncTime}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
      />

      {/* Main Responsive Body Layout */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Desktop Collapsible Sidebar */}
        <aside
          className={`hidden md:flex flex-col bg-zinc-900/90 border-r border-zinc-800 transition-all duration-300 z-10 shrink-0 ${
            isDesktopSidebarOpen ? "w-60" : "w-14"
          }`}
        >
          {/* Top Brand / Status */}
          <div className="p-3 border-b border-zinc-800/80 flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            {isDesktopSidebarOpen && (
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-zinc-200 truncate">AI Workspace</h3>
                <p className="text-[10px] text-zinc-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-indigo-400" /> Multi-Model IDE
                </p>
              </div>
            )}
          </div>

          {/* Navigation Modes */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {isDesktopSidebarOpen && (
              <div className="flex items-center justify-between px-2 mb-1">
                <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider block">
                  Navigation
                </span>
                <span className="text-[9px] font-mono text-zinc-600">⌘1-4</span>
              </div>
            )}
            {sidebarModes.map((m) => {
              const isActive = currentMode === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setCurrentMode(m.id)}
                  title={`${m.label} (${m.shortcut})`}
                  className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left transition-all ${
                    isActive
                      ? "bg-indigo-600/20 border border-indigo-500/40 text-indigo-200 font-semibold"
                      : "hover:bg-zinc-800/60 text-zinc-400 hover:text-zinc-200 border border-transparent"
                  }`}
                >
                  <div className="p-1 bg-zinc-800/80 rounded-lg shrink-0">{m.icon}</div>
                  {isDesktopSidebarOpen && (
                    <span className="text-xs truncate flex-1">{m.label}</span>
                  )}
                  {isDesktopSidebarOpen && (
                    <span className="text-[9px] font-mono text-zinc-500 px-1 py-0.2 rounded bg-zinc-800/50">
                      {m.shortcut}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Desktop Sidebar Bottom Footer: Active Provider & Shortcuts Hint */}
          <div className="p-2 border-t border-zinc-800 space-y-2">
            {isDesktopSidebarOpen ? (
              <>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-zinc-400 px-1 font-medium">
                    <span>Active Model</span>
                    <Cpu className="w-3 h-3 text-indigo-400" />
                  </div>
                  <select
                    value={selectedProviderId}
                    onChange={(e) => setSelectedProviderId(e.target.value)}
                    className="w-full bg-zinc-800 text-zinc-200 border border-zinc-700/80 rounded-lg text-xs p-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono truncate"
                  >
                    {providers.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.model})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={() => setIsCommandPaletteOpen(true)}
                  className="w-full flex items-center justify-between p-2 rounded-lg text-xs text-zinc-300 bg-zinc-800/80 hover:bg-zinc-700 border border-zinc-700/60 transition-colors"
                >
                  <span className="flex items-center gap-1.5">
                    <Command className="w-3.5 h-3.5 text-indigo-400" /> Commands
                  </span>
                  <span className="text-[10px] font-mono bg-zinc-900 px-1.5 py-0.5 rounded text-zinc-400">
                    ⌘P
                  </span>
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsCommandPaletteOpen(true)}
                title="Command Palette (⌘P)"
                className="w-full p-2 flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-xl"
              >
                <Command className="w-4 h-4 text-indigo-400" />
              </button>
            )}
          </div>
        </aside>

        {/* Content Panel */}
        <div className="flex-1 flex flex-col overflow-hidden relative min-w-0">
          {/* Mode Tabs */}
          <ModeTabs currentMode={currentMode} onSelectMode={setCurrentMode} />

          <main className="flex-1 overflow-hidden relative">
            {currentMode === "chat" && (
              <ChatView
                mode={currentMode}
                providers={providers}
                selectedProviderId={selectedProviderId}
                onSelectProvider={setSelectedProviderId}
                onSelectProviderModel={handleSelectProviderModel}
                messages={getActiveMessages()}
                onSendMessage={handleSingleSend}
                isLoading={isLoading}
                showTimestamps={settings.showTimestamps}
                enterToSend={settings.enterToSend}
                onEditMessage={(id, text) => handleEditMessage("chat", id, text)}
                onRegenerateMessage={(id) => handleRegenerateMessage("chat", id)}
                onDeleteMessage={(id) => handleDeleteMessage("chat", id)}
                onOpenSettings={() => setIsSettingsOpen(true)}
              />
            )}

            {currentMode === "ide" && (
              <CodeIde
                providers={providers}
                selectedProviderId={selectedProviderId}
                onSelectProvider={setSelectedProviderId}
                messages={ideMessages}
                onSendMessage={handleSingleSend}
                isLoading={isLoading}
                showTimestamps={settings.showTimestamps}
              />
            )}

            {currentMode === "multi" && (
              <MultiView
                providers={providers}
                selectedModels={selectedMultiModels}
                onUpdateSelectedModels={setSelectedMultiModels}
                messages={multiMessages}
                onSendMultiMessage={handleMultiSend}
                isLoading={isLoading}
                showTimestamps={settings.showTimestamps}
                enterToSend={settings.enterToSend}
                onEditMessage={(id, text) => handleEditMessage("multi", id, text)}
                onRegenerateMessage={(id) => handleRegenerateMessage("multi", id)}
                onDeleteMessage={(id) => handleDeleteMessage("multi", id)}
              />
            )}

            {currentMode === "compare" && (
              <CompareView
                providers={providers}
                compareModels={selectedCompareModels}
                onUpdateCompareModels={setSelectedCompareModels}
                messagesA={compareMessagesA}
                messagesB={compareMessagesB}
                onSendCompareMessage={handleCompareSend}
                isLoading={isLoading}
                showTimestamps={settings.showTimestamps}
                enterToSend={settings.enterToSend}
                onEditMessageA={(id, text) => handleEditMessage("compare_a", id, text)}
                onEditMessageB={(id, text) => handleEditMessage("compare_b", id, text)}
                onRegenerateMessageA={(id) => handleRegenerateMessage("compare_a", id)}
                onRegenerateMessageB={(id) => handleRegenerateMessage("compare_b", id)}
                onDeleteMessageA={(id) => handleDeleteMessage("compare_a", id)}
                onDeleteMessageB={(id) => handleDeleteMessage("compare_b", id)}
              />
            )}
          </main>
        </div>
      </div>

      {/* Mobile Collapsible Drawer Overlay */}
      <SidebarDrawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        currentMode={currentMode}
        onSelectMode={setCurrentMode}
        providers={providers}
        selectedProviderId={selectedProviderId}
        onSelectProvider={setSelectedProviderId}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onClearChat={handleClearCurrentChat}
      />

      {/* Command Palette Modal */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onSelectMode={setCurrentMode}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onClearChat={handleClearCurrentChat}
        onFocusChatInput={focusChatInput}
        onTriggerSync={handleManualSync}
        onToggleSidebar={() => setIsDesktopSidebarOpen((prev) => !prev)}
        providers={providers}
        selectedProviderId={selectedProviderId}
        onSelectProvider={setSelectedProviderId}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        providers={providers}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onSaveProvider={handleSaveProvider}
        onDeleteProvider={handleDeleteProvider}
        onExportData={() => {
          const data = {
            providers,
            settings,
            selectedProviderId,
            chatMessages,
            ideMessages,
            multiMessages,
            compareMessagesA,
            compareMessagesB,
            exportedAt: new Date().toISOString(),
          };
          const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `ai-studio-backup-${Date.now()}.json`;
          a.click();
          URL.revokeObjectURL(url);
        }}
        onImportData={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = (event) => {
            try {
              const parsed = JSON.parse(event.target?.result as string);
              if (parsed.providers && Array.isArray(parsed.providers)) setProviders(parsed.providers);
              if (parsed.settings) setSettings(parsed.settings);
              if (parsed.chatMessages && Array.isArray(parsed.chatMessages)) setChatMessages(parsed.chatMessages);
              if (parsed.ideMessages && Array.isArray(parsed.ideMessages)) setIdeMessages(parsed.ideMessages);
              if (parsed.multiMessages && Array.isArray(parsed.multiMessages)) setMultiMessages(parsed.multiMessages);
              if (parsed.compareMessagesA && Array.isArray(parsed.compareMessagesA)) setCompareMessagesA(parsed.compareMessagesA);
              if (parsed.compareMessagesB && Array.isArray(parsed.compareMessagesB)) setCompareMessagesB(parsed.compareMessagesB);
              alert("Workspace backup imported successfully!");
            } catch (err) {
              alert("Failed to parse valid JSON backup file.");
            }
          };
          reader.readAsText(file);
        }}
      />
    </div>
  );
}
