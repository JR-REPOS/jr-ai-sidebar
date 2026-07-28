import React from "react";
import {
  X,
  MessageSquare,
  Terminal,
  Layers,
  Columns,
  Settings,
  Trash2,
  Bot,
  Sparkles,
  ChevronRight,
  Cpu,
} from "lucide-react";
import { ChatMode, Provider } from "../types";

interface SidebarDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentMode: ChatMode;
  onSelectMode: (mode: ChatMode) => void;
  providers: Provider[];
  selectedProviderId: string;
  onSelectProvider: (id: string) => void;
  onOpenSettings: () => void;
  onClearChat: () => void;
}

export const SidebarDrawer: React.FC<SidebarDrawerProps> = ({
  isOpen,
  onClose,
  currentMode,
  onSelectMode,
  providers,
  selectedProviderId,
  onSelectProvider,
  onOpenSettings,
  onClearChat,
}) => {
  if (!isOpen) return null;

  const modes: {
    id: ChatMode;
    label: string;
    desc: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "chat",
      label: "Chat",
      desc: "Interactive conversation with active AI model",
      icon: <MessageSquare className="w-4 h-4 text-indigo-400" />,
    },
    {
      id: "ide",
      label: "Code IDE & Assistant",
      desc: "Interactive code editor with integrated AI assistant",
      icon: <Terminal className="w-4 h-4 text-emerald-400" />,
    },
    {
      id: "multi",
      label: "Multi-Model Broadcast",
      desc: "Broadcast prompts to any number of models",
      icon: <Layers className="w-4 h-4 text-purple-400" />,
    },
    {
      id: "compare",
      label: "Side-by-Side Compare",
      desc: "Compare responses from selected models in real time",
      icon: <Columns className="w-4 h-4 text-cyan-400" />,
    },
  ];

  const activeProvider = providers.find((p) => p.id === selectedProviderId) || providers[0];

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="relative flex flex-col w-4/5 max-w-xs bg-zinc-900 border-r border-zinc-800 text-zinc-100 shadow-2xl h-full z-10 p-4 space-y-4 overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-100">AI Sidebar Suite</h2>
              <p className="text-[10px] text-zinc-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-indigo-400" /> Multi-Provider IDE
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Modes */}
        <div className="space-y-1">
          <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider px-2">
            Navigation Modes
          </span>
          {modes.map((m) => {
            const isActive = currentMode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => {
                  onSelectMode(m.id);
                  onClose();
                }}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all ${
                  isActive
                    ? "bg-indigo-600/20 border border-indigo-500/40 text-indigo-200"
                    : "hover:bg-zinc-800/60 text-zinc-300 border border-transparent"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="p-1.5 bg-zinc-800/80 rounded-lg shrink-0">
                    {m.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{m.label}</p>
                    <p className="text-[10px] text-zinc-400 truncate">{m.desc}</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-zinc-500 shrink-0" />
              </button>
            );
          })}
        </div>

        {/* Quick Provider Selector */}
        <div className="space-y-2 pt-2 border-t border-zinc-800">
          <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider px-2 flex items-center justify-between">
            <span>Active AI Model</span>
            <Cpu className="w-3 h-3 text-indigo-400" />
          </span>
          <select
            value={selectedProviderId}
            onChange={(e) => onSelectProvider(e.target.value)}
            className="w-full bg-zinc-800 text-zinc-200 border border-zinc-700/80 rounded-lg text-xs p-2 focus:outline-none focus:ring-1 focus:ring-indigo-500 truncate font-mono"
          >
            {providers.length === 0 ? (
              <option value="">No Providers Configured</option>
            ) : (
              providers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.model})
                </option>
              ))
            )}
          </select>

          {activeProvider && (
            <div className="p-2 rounded-lg bg-zinc-950/60 border border-zinc-800 text-[10px] text-zinc-400 space-y-0.5">
              <p className="text-zinc-300 font-medium">Model: {activeProvider.model}</p>
              <p className="truncate font-mono">Host: {activeProvider.baseUrl || "Built-in Gemini API"}</p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="pt-2 border-t border-zinc-800 space-y-2 mt-auto">
          <button
            onClick={() => {
              onClearChat();
              onClose();
            }}
            className="w-full flex items-center gap-2 p-2 rounded-lg text-xs text-rose-400 hover:bg-rose-950/30 border border-rose-900/30 transition-colors font-medium"
          >
            <Trash2 className="w-4 h-4" /> Clear Current Chat
          </button>

          <button
            onClick={() => {
              onOpenSettings();
              onClose();
            }}
            className="w-full flex items-center justify-between p-2 rounded-lg text-xs text-zinc-200 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700/80 transition-colors font-medium"
          >
            <span className="flex items-center gap-2">
              <Settings className="w-4 h-4 text-indigo-400" /> Provider Settings
            </span>
            <span className="text-[10px] font-mono bg-zinc-900 px-1.5 py-0.5 rounded text-zinc-400">
              {providers.length} Saved
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
