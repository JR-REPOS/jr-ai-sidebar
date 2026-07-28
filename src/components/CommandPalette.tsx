import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  MessageSquare,
  Terminal,
  Layers,
  Columns,
  Settings,
  Trash2,
  RefreshCw,
  PanelLeft,
  Command,
  Cpu,
  Sparkles,
  ArrowRight,
  X,
} from "lucide-react";
import { ChatMode, Provider } from "../types";

interface CommandItem {
  id: string;
  category: "Navigation" | "Actions" | "AI Providers";
  title: string;
  subtitle?: string;
  shortcut?: string;
  icon: React.ReactNode;
  action: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMode: (mode: ChatMode) => void;
  onOpenSettings: () => void;
  onClearChat: () => void;
  onFocusChatInput: () => void;
  onTriggerSync: () => void;
  onToggleSidebar?: () => void;
  providers: Provider[];
  selectedProviderId: string;
  onSelectProvider: (id: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onSelectMode,
  onOpenSettings,
  onClearChat,
  onFocusChatInput,
  onTriggerSync,
  onToggleSidebar,
  providers,
  selectedProviderId,
  onSelectProvider,
}) => {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const commands: CommandItem[] = [
    // Navigation Modes
    {
      id: "mode_chat",
      category: "Navigation",
      title: "Switch to Chat Mode",
      subtitle: "Standard conversational AI window",
      shortcut: "⌘1",
      icon: <MessageSquare className="w-4 h-4 text-indigo-400" />,
      action: () => {
        onSelectMode("chat");
        onClose();
      },
    },
    {
      id: "mode_ide",
      category: "Navigation",
      title: "Switch to Code IDE & Assistant",
      subtitle: "Full IDE layout with AI Copilot on the left",
      shortcut: "⌘2",
      icon: <Terminal className="w-4 h-4 text-emerald-400" />,
      action: () => {
        onSelectMode("ide");
        onClose();
      },
    },
    {
      id: "mode_multi",
      category: "Navigation",
      title: "Switch to Multi Broadcast",
      subtitle: "Prompt multiple AI models simultaneously",
      shortcut: "⌘3",
      icon: <Layers className="w-4 h-4 text-purple-400" />,
      action: () => {
        onSelectMode("multi");
        onClose();
      },
    },
    {
      id: "mode_compare",
      category: "Navigation",
      title: "Switch to Side-by-Side Compare",
      subtitle: "Compare outputs of two models head-to-head",
      shortcut: "⌘4",
      icon: <Columns className="w-4 h-4 text-cyan-400" />,
      action: () => {
        onSelectMode("compare");
        onClose();
      },
    },

    // Quick Actions
    {
      id: "action_focus_chat",
      category: "Actions",
      title: "Focus Chat / Prompt Input",
      subtitle: "Jump directly to active input box",
      shortcut: "⌘K",
      icon: <Command className="w-4 h-4 text-amber-400" />,
      action: () => {
        onFocusChatInput();
        onClose();
      },
    },
    {
      id: "action_sync_now",
      category: "Actions",
      title: "Manual Storage Sync",
      subtitle: "Force immediate save of chat state to local storage",
      shortcut: "⌘S",
      icon: <RefreshCw className="w-4 h-4 text-emerald-400" />,
      action: () => {
        onTriggerSync();
        onClose();
      },
    },
    {
      id: "action_clear_chat",
      category: "Actions",
      title: "Clear Current Chat History",
      subtitle: "Reset messages in active mode",
      icon: <Trash2 className="w-4 h-4 text-rose-400" />,
      action: () => {
        onClearChat();
        onClose();
      },
    },
    {
      id: "action_toggle_sidebar",
      category: "Actions",
      title: "Toggle Desktop Sidebar",
      subtitle: "Expand or collapse navigation sidebar",
      shortcut: "⌘B",
      icon: <PanelLeft className="w-4 h-4 text-blue-400" />,
      action: () => {
        if (onToggleSidebar) onToggleSidebar();
        onClose();
      },
    },
    {
      id: "action_open_settings",
      category: "Actions",
      title: "Open Settings & Provider Keys",
      subtitle: "Configure API keys, custom endpoints, and models",
      icon: <Settings className="w-4 h-4 text-indigo-400" />,
      action: () => {
        onOpenSettings();
        onClose();
      },
    },

    // AI Providers
    ...providers.map((p) => ({
      id: `prov_${p.id}`,
      category: "AI Providers" as const,
      title: `Select Provider: ${p.name}`,
      subtitle: `Active model: ${p.model} ${selectedProviderId === p.id ? "(Currently Active)" : ""}`,
      icon: <Cpu className="w-4 h-4 text-indigo-400" />,
      action: () => {
        onSelectProvider(p.id);
        onClose();
      },
    })),
  ];

  const filteredCommands = commands.filter((cmd) => {
    const q = query.toLowerCase().trim();
    if (!q) return true;
    return (
      cmd.title.toLowerCase().includes(q) ||
      cmd.subtitle?.toLowerCase().includes(q) ||
      cmd.category.toLowerCase().includes(q)
    );
  });

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredCommands.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev === 0 ? Math.max(0, filteredCommands.length - 1) : prev - 1
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        filteredCommands[selectedIndex].action();
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-16 sm:pt-24 px-4 transition-all animate-fadeIn">
      <div
        className="bg-zinc-900 border border-zinc-700/80 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3 border-b border-zinc-800 gap-3 bg-zinc-950">
          <Search className="w-5 h-5 text-indigo-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Type a command, mode, or model..."
            className="flex-1 bg-transparent border-0 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
          />
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded border border-zinc-700/60 hidden sm:inline">
              ESC to exit
            </span>
            <button
              onClick={onClose}
              className="p-1 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Command List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredCommands.length === 0 ? (
            <div className="p-8 text-center text-zinc-500 text-xs">
              No matching commands found for "{query}"
            </div>
          ) : (
            filteredCommands.map((cmd, index) => {
              const isSelected = index === selectedIndex;
              return (
                <button
                  key={cmd.id}
                  onClick={cmd.action}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all ${
                    isSelected
                      ? "bg-indigo-600/20 border border-indigo-500/50 text-white"
                      : "hover:bg-zinc-800/60 text-zinc-300 border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-1.5 bg-zinc-800/80 rounded-lg shrink-0">
                      {cmd.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium truncate text-zinc-100">
                        {cmd.title}
                      </p>
                      {cmd.subtitle && (
                        <p className="text-[10px] text-zinc-400 truncate">
                          {cmd.subtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    {cmd.shortcut && (
                      <span className="text-[10px] font-mono bg-zinc-800 text-zinc-300 border border-zinc-700 px-2 py-0.5 rounded shadow-sm">
                        {cmd.shortcut}
                      </span>
                    )}
                    {isSelected && (
                      <ArrowRight className="w-3.5 h-3.5 text-indigo-400" />
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="px-4 py-2 bg-zinc-950 border-t border-zinc-800 flex items-center justify-between text-[11px] text-zinc-500 font-mono">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-indigo-400" /> Use ↑↓ to navigate, Enter to run
          </span>
          <span>Command Palette</span>
        </div>
      </div>
    </div>
  );
};
