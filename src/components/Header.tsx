import React from "react";
import {
  Settings,
  Trash2,
  Bot,
  Sparkles,
  Menu,
  PanelLeft,
  CheckCircle2,
  RefreshCw,
  Command,
  CloudCheck,
} from "lucide-react";
import { ChatMode } from "../types";

interface HeaderProps {
  currentMode: ChatMode;
  onOpenSettings: () => void;
  onClearChat: () => void;
  onToggleMobileMenu: () => void;
  onToggleDesktopSidebar?: () => void;
  isDesktopSidebarOpen?: boolean;
  syncStatus: "synced" | "syncing" | "error";
  onTriggerSync: () => void;
  lastSyncTime: number;
  onOpenCommandPalette: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentMode,
  onOpenSettings,
  onClearChat,
  onToggleMobileMenu,
  onToggleDesktopSidebar,
  isDesktopSidebarOpen = true,
  syncStatus,
  onTriggerSync,
  lastSyncTime,
  onOpenCommandPalette,
}) => {
  const getModeLabel = (mode: ChatMode) => {
    switch (mode) {
      case "chat":
        return "Chat";
      case "ide":
        return "Code IDE & Assistant";
      case "multi":
        return "Multi-Model Broadcast";
      case "compare":
        return "Side-by-Side Compare";
      default:
        return mode;
    }
  };

  const formatSyncTime = (timestamp: number) => {
    if (!timestamp) return "Just now";
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  };

  return (
    <header className="flex items-center justify-between px-3.5 py-2.5 bg-zinc-900 border-b-2 border-zinc-950 text-zinc-100 select-none shadow-sm">
      <div className="flex items-center gap-2.5">
        {/* Mobile Hamburger Menu Toggle */}
        <button
          onClick={onToggleMobileMenu}
          title="Toggle Navigation Menu"
          className="p-1.5 text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors md:hidden border-2 border-zinc-700 shadow-tactile-sm"
        >
          <Menu className="w-5 h-5 text-indigo-400" />
        </button>

        {/* Desktop Sidebar Toggle */}
        {onToggleDesktopSidebar && (
          <button
            onClick={onToggleDesktopSidebar}
            title={isDesktopSidebarOpen ? "Collapse Sidebar (⌘B)" : "Expand Sidebar (⌘B)"}
            className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors hidden md:flex items-center border-2 border-zinc-700 shadow-tactile-sm"
          >
            <PanelLeft className={`w-4 h-4 transition-transform ${isDesktopSidebarOpen ? "text-indigo-400" : "text-zinc-500"}`} />
          </button>
        )}

        {/* Brand & Active Mode Badge */}
        <div className="flex items-center gap-2">
          <span className="font-space-mono text-[10px] font-extrabold bg-indigo-600 text-white px-1.5 py-0.5 rounded border border-indigo-400 shadow-sm">
            V2.0
          </span>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5 font-space-mono font-bold text-xs tracking-wider text-zinc-100 uppercase">
              <span className="truncate max-w-[140px] sm:max-w-none">AI ASSISTANT</span>
            </div>
            <p className="text-[10px] font-space-mono text-zinc-400 flex items-center gap-1 truncate">
              <Sparkles className="w-2.5 h-2.5 text-indigo-400 shrink-0" />
              <span>{getModeLabel(currentMode)}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Right Controls: Command Palette, Sync Status, Clear, Settings */}
      <div className="flex items-center gap-1.5">
        {/* Sync Status Badge / Manual Sync Trigger */}
        <button
          onClick={onTriggerSync}
          title={`Click to force immediate sync to LocalStorage (Last saved at ${formatSyncTime(lastSyncTime)})`}
          className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-mono border transition-all ${
            syncStatus === "syncing"
              ? "bg-amber-950/50 text-amber-300 border-amber-800/60"
              : syncStatus === "error"
              ? "bg-rose-950/50 text-rose-300 border-rose-800/60"
              : "bg-zinc-800/60 text-emerald-400 border-emerald-900/40 hover:bg-zinc-800"
          }`}
        >
          {syncStatus === "syncing" ? (
            <RefreshCw className="w-3 h-3 animate-spin text-amber-400" />
          ) : (
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
          )}
          <span className="hidden sm:inline text-[10px] font-medium">
            {syncStatus === "syncing" ? "Syncing..." : "Synced"}
          </span>
          <span className="text-[9px] text-zinc-500 hidden md:inline">
            ({formatSyncTime(lastSyncTime)})
          </span>
        </button>

        {/* Command Palette Trigger Button */}
        <button
          onClick={onOpenCommandPalette}
          title="Open Command Palette (⌘P or ⌘Shift+P)"
          className="p-1.5 bg-zinc-800/80 hover:bg-zinc-700/80 text-zinc-300 hover:text-white rounded-lg transition-colors border border-zinc-700/60 text-xs flex items-center gap-1.5 shadow-sm"
        >
          <Command className="w-3.5 h-3.5 text-indigo-400" />
          <span className="hidden lg:inline text-[11px] font-medium">Commands</span>
          <span className="text-[9px] font-mono bg-zinc-900 text-zinc-400 px-1 py-0.2 rounded border border-zinc-800">
            ⌘P
          </span>
        </button>

        {/* Clear Chat Button */}
        <button
          onClick={onClearChat}
          title="Clear current session messages"
          className="p-1.5 text-zinc-400 hover:text-rose-400 hover:bg-zinc-800 rounded-lg transition-colors text-xs flex items-center gap-1 border border-transparent hover:border-zinc-800"
        >
          <Trash2 className="w-4 h-4" />
          <span className="hidden xl:inline text-[11px]">Clear</span>
        </button>

        {/* Settings Modal Button */}
        <button
          onClick={onOpenSettings}
          title="Configure AI Providers & API Keys"
          className="p-1.5 text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-medium bg-zinc-800/80 border border-zinc-700/60 px-2.5 shadow-sm"
        >
          <Settings className="w-4 h-4 text-indigo-400" />
          <span className="hidden sm:inline">Settings</span>
        </button>
      </div>
    </header>
  );
};
