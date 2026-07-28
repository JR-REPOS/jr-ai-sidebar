import React from "react";
import { MessageSquare, Terminal, Layers, Columns } from "lucide-react";
import { ChatMode } from "../types";

interface ModeTabsProps {
  currentMode: ChatMode;
  onSelectMode: (mode: ChatMode) => void;
}

export const ModeTabs: React.FC<ModeTabsProps> = ({ currentMode, onSelectMode }) => {
  const tabs: { id: ChatMode; label: string; icon: React.ReactNode }[] = [
    { id: "chat", label: "Chat", icon: <MessageSquare className="w-3.5 h-3.5" /> },
    { id: "ide", label: "Code IDE & Assistant", icon: <Terminal className="w-3.5 h-3.5" /> },
    { id: "multi", label: "Multi Broadcast", icon: <Layers className="w-3.5 h-3.5" /> },
    { id: "compare", label: "Compare Models", icon: <Columns className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="p-2 bg-zinc-950 border-b-2 border-zinc-900">
      <nav className="grid grid-cols-2 sm:grid-cols-4 gap-0.5 bg-zinc-900 border-2 border-zinc-900 rounded-xl overflow-hidden shadow-tactile-sm">
        {tabs.map((tab, idx) => {
          const isActive = currentMode === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectMode(tab.id)}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-space-mono font-bold transition-all uppercase ${
                isActive
                  ? "bg-indigo-600 text-white shadow-inner"
                  : "bg-zinc-900 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/80"
              }`}
            >
              {tab.icon}
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
