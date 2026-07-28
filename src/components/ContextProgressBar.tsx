import React from "react";
import { Message } from "../types";
import { Cpu } from "lucide-react";

interface ContextProgressBarProps {
  messages?: Message[];
  currentInputText?: string;
  maxTokens?: number;
  className?: string;
}

export const ContextProgressBar: React.FC<ContextProgressBarProps> = ({
  messages = [],
  currentInputText = "",
  maxTokens = 128000,
  className = "",
}) => {
  const historyTokens = messages.reduce((acc, m) => {
    if (m.tokenUsage?.totalTokens) {
      return acc + m.tokenUsage.totalTokens;
    }
    return acc + Math.ceil((m.content || "").length / 4);
  }, 0);

  const inputTokens = Math.ceil((currentInputText || "").length / 4);
  const totalTokens = historyTokens + inputTokens;
  const percentage = Math.min(100, (totalTokens / maxTokens) * 100);

  let barColor = "bg-indigo-500";
  let textColor = "text-zinc-400";

  if (percentage > 90) {
    barColor = "bg-rose-500";
    textColor = "text-rose-400 font-bold";
  } else if (percentage > 75) {
    barColor = "bg-amber-500";
    textColor = "text-amber-400";
  }

  const formattedMax = maxTokens >= 1000 ? `${(maxTokens / 1000).toFixed(0)}K` : maxTokens;

  return (
    <div className={`flex items-center justify-between font-space-mono text-[10px] text-zinc-400 py-1 px-1 border-t border-dashed border-zinc-800 ${className}`}>
      <div className="flex items-center gap-2">
        <span className="flex items-center gap-1 font-bold text-zinc-300">
          <Cpu className="w-3 h-3 text-indigo-400" />
          <span>CTX: {totalTokens.toLocaleString()} / {formattedMax}</span>
        </span>
        <div className="w-16 h-1.5 bg-zinc-900 border border-zinc-700 rounded-sm relative overflow-hidden">
          <div
            className={`h-full ${barColor} transition-all duration-300`}
            style={{ width: `${Math.max(percentage, totalTokens > 0 ? 2 : 0)}%` }}
          />
        </div>
      </div>
      <div className={`font-semibold ${textColor}`}>
        {percentage < 0.1 && totalTokens > 0 ? "<0.1%" : `${percentage.toFixed(1)}%`}
      </div>
    </div>
  );
};
