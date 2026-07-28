import React, { useState, useRef, useEffect } from "react";
import { Send, Layers, Loader2, Plus, X, Cpu, Trash2, CheckCircle2, Sparkles } from "lucide-react";
import { Message, Provider, SelectedModelTarget } from "../types";
import { ChatMessage } from "./ChatMessage";
import { ModelSelectorModal } from "./ModelSelectorModal";
import { ContextProgressBar } from "./ContextProgressBar";
import { QuickActions } from "./QuickActions";
import { ScrollToTopButton } from "./ScrollToTopButton";

interface MultiViewProps {
  providers: Provider[];
  selectedModels: SelectedModelTarget[];
  onUpdateSelectedModels: (models: SelectedModelTarget[]) => void;
  messages: Message[];
  onSendMultiMessage: (
    text: string,
    targets: SelectedModelTarget[]
  ) => Promise<void>;
  isLoading: boolean;
  showTimestamps?: boolean;
  onEditMessage?: (id: string, newContent: string) => void;
  onRegenerateMessage?: (id: string) => void;
  onDeleteMessage?: (id: string) => void;
  enterToSend?: boolean;
}

export const MultiView: React.FC<MultiViewProps> = ({
  providers,
  selectedModels,
  onUpdateSelectedModels,
  messages,
  onSendMultiMessage,
  isLoading,
  showTimestamps = true,
  onEditMessage,
  onRegenerateMessage,
  onDeleteMessage,
  enterToSend = true,
}) => {
  const [input, setInput] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const handleSaveView = () => {
    const text = messages
      .map((m) => `### [${m.role.toUpperCase()}] (${m.modelTag || "model"})\n${m.content}\n`)
      .join("\n---\n\n");
    const blob = new Blob([text], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `multimodel-broadcast-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Initialize selectedModels if empty and providers exist
  useEffect(() => {
    if (selectedModels.length === 0 && providers.length > 0) {
      const initial: SelectedModelTarget[] = providers.map((p) => ({
        providerId: p.id,
        providerName: p.name,
        modelName: p.model,
      }));
      onUpdateSelectedModels(initial);
    }
  }, [providers]);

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
    if (!trimmed || isLoading || selectedModels.length === 0) return;
    setInput("");
    await onSendMultiMessage(trimmed, selectedModels);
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

  const handleToggleModel = (target: SelectedModelTarget) => {
    const exists = selectedModels.some(
      (m) =>
        m.providerId === target.providerId && m.modelName === target.modelName
    );

    if (exists) {
      onUpdateSelectedModels(
        selectedModels.filter(
          (m) =>
            !(
              m.providerId === target.providerId &&
              m.modelName === target.modelName
            )
        )
      );
    } else {
      onUpdateSelectedModels([...selectedModels, target]);
    }
  };

  const handleSelectAll = () => {
    const all: SelectedModelTarget[] = [];
    providers.forEach((p) => {
      const availableList = Array.from(
        new Set([p.model, ...(p.availableModels || [])])
      );
      availableList.forEach((m) => {
        all.push({
          providerId: p.id,
          providerName: p.name,
          modelName: m,
        });
      });
    });
    onUpdateSelectedModels(all);
  };

  const handleRemoveChip = (providerId: string, modelName: string) => {
    onUpdateSelectedModels(
      selectedModels.filter(
        (m) => !(m.providerId === providerId && m.modelName === modelName)
      )
    );
  };

  // Get all available models across all providers
  const getSelectOptions = () => {
    const options: { value: string; label: string; providerId: string; providerName: string; modelName: string }[] = [];
    providers.forEach((p) => {
      const list = Array.from(new Set([p.model, ...(p.availableModels || [])]));
      list.forEach((m) => {
        options.push({
          value: `${p.id}:::${m}`,
          label: `${p.name} · ${m}`,
          providerId: p.id,
          providerName: p.name,
          modelName: m,
        });
      });
    });
    return options;
  };

  const options = getSelectOptions();

  const handleSelectMultiModel = (index: number, valueStr: string) => {
    const [pId, mName] = valueStr.split(":::");
    const found = options.find((o) => o.providerId === pId && o.modelName === mName);
    if (!found) return;

    const updated = [...selectedModels];
    updated[index] = {
      providerId: found.providerId,
      providerName: found.providerName,
      modelName: found.modelName,
    };
    onUpdateSelectedModels(updated);
  };

  const handleAddMultiModel = () => {
    const unselected = options.find(
      (opt) => !selectedModels.some((sm) => sm.providerId === opt.providerId && sm.modelName === opt.modelName)
    );
    const target = unselected || options[0] || {
      providerId: providers[0]?.id || "",
      providerName: providers[0]?.name || "Model",
      modelName: providers[0]?.model || "default",
    };
    onUpdateSelectedModels([...selectedModels, target]);
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-100 overflow-hidden">
      {/* Single-Row Model Selector Bar + Quick Actions */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between p-2.5 bg-zinc-900 border-b-2 border-zinc-950 shadow-sm w-full px-3 gap-3">
        <div className="flex flex-wrap items-center justify-start gap-2 py-1 max-w-full">
          {selectedModels.map((m, idx) => {
            const currentValue = `${m.providerId}:::${m.modelName}`;
            return (
              <div
                key={`multi_model_${idx}_${m.providerId}_${m.modelName}`}
                className="flex items-center gap-1.5 bg-zinc-950 border-2 border-zinc-800 rounded-xl px-2.5 py-1.5 shadow-tactile-sm transition-all hover:border-zinc-700"
              >
                <select
                  value={currentValue}
                  onChange={(e) => handleSelectMultiModel(idx, e.target.value)}
                  className="bg-transparent font-space-mono text-xs font-bold text-indigo-300 outline-none cursor-pointer py-0.5 pr-1 max-w-[180px] truncate"
                >
                  {options.map((opt) => (
                    <option key={opt.value} value={opt.value} className="bg-zinc-900 text-zinc-100 font-sans">
                      {opt.label}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => handleRemoveChip(m.providerId, m.modelName)}
                  className="text-zinc-400 hover:text-rose-400 p-0.5 rounded transition-colors"
                  title="Remove Model Target"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            );
          })}

          {/* Add Model (+) Button */}
          <button
            onClick={handleAddMultiModel}
            title="Add another model target"
            className="flex items-center justify-center bg-indigo-600 hover:bg-indigo-500 text-white h-9 w-9 rounded-xl border-2 border-zinc-950 shadow-tactile-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Actions */}
        <QuickActions onSaveView={handleSaveView} />
      </div>

      {/* Messages Thread */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-tactile-pattern dark relative">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6">
            <div className="w-14 h-14 rounded-2xl bg-zinc-900 border-2 border-zinc-950 shadow-tactile flex items-center justify-center mb-3 text-indigo-400">
              <Layers className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-space-mono font-bold uppercase tracking-wider text-zinc-200 mb-1">
              Multi-Model Broadcast Prompting
            </h3>
            <p className="text-xs max-w-sm text-zinc-400 mb-3 font-sans">
              Click the <strong className="text-indigo-300 font-space-mono">+</strong> button above to add any number of models across all your saved providers, then send a prompt to all simultaneously.
            </p>
            {selectedModels.length > 0 && (
              <div className="flex flex-wrap gap-1.5 justify-center max-w-md">
                {selectedModels.map((m) => (
                  <span
                    key={`${m.providerId}_${m.modelName}`}
                    className="text-[10px] bg-zinc-900 border border-zinc-800 px-2 py-1 rounded-md text-indigo-300 font-space-mono shadow-tactile-sm"
                  >
                    {m.providerName} · {m.modelName}
                  </span>
                ))}
              </div>
            )}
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

        {/* Multi-Model Active Generating Indicator Cards */}
        {isLoading && (
          <div className="space-y-3 my-3">
            <div className="flex items-center gap-2 text-xs font-space-mono text-indigo-300 bg-zinc-900 border-2 border-zinc-950 shadow-tactile px-3 py-2 rounded-xl w-fit animate-pulse">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
              <span>Broadcasting request to {selectedModels.length} models simultaneously...</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {selectedModels.map((m, idx) => (
                <div
                  key={`generating_${idx}_${m.providerId}_${m.modelName}`}
                  className="bg-zinc-900 border-2 border-indigo-900/80 rounded-xl p-3 shadow-tactile animate-pulse flex flex-col justify-between space-y-2.5"
                >
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-2 font-space-mono">
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                      {m.modelName}
                    </span>
                    <span className="text-[10px] text-zinc-400 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800">
                      {m.providerName}
                    </span>
                  </div>

                  <div className="space-y-1.5 py-1">
                    <div className="h-2 bg-indigo-950/80 border border-indigo-900/60 rounded w-3/4 animate-pulse" />
                    <div className="h-2 bg-zinc-800 rounded w-1/2 animate-pulse" />
                    <div className="h-2 bg-zinc-800/80 rounded w-5/6 animate-pulse" />
                  </div>

                  <div className="text-[10px] font-space-mono text-indigo-300 flex items-center justify-between pt-1">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-indigo-400 animate-spin" /> Generating...
                    </span>
                    <span className="text-zinc-400">[Target #{idx + 1}]</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <ScrollToTopButton containerRef={scrollContainerRef} />

      {/* Input Box */}
      <div className="p-3 bg-zinc-900 border-t-2 border-zinc-950 space-y-2">
        <ContextProgressBar messages={messages} currentInputText={input} />
        <div className="flex items-end gap-2 bg-zinc-950 border-2 border-zinc-800 focus-within:border-indigo-500 rounded-xl p-2 transition-all shadow-tactile-sm">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              selectedModels.length === 0
                ? "Click '+ Select Models' above to choose models first..."
                : `Send prompt to all ${selectedModels.length} models simultaneously...`
            }
            rows={2}
            className="flex-1 bg-transparent border-0 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none resize-none min-h-[38px] max-h-32 font-sans"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading || selectedModels.length === 0}
            title="Broadcast to selected models"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-space-mono text-xs font-bold uppercase tracking-wider rounded-lg border-2 border-zinc-950 shadow-tactile-sm transition-all shrink-0 flex items-center justify-center gap-1"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>Broadcast</span>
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

      {/* Model Selection Modal */}
      <ModelSelectorModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        providers={providers}
        selectedModels={selectedModels}
        onToggleModel={handleToggleModel}
        onSelectAll={handleSelectAll}
        onClearAll={() => onUpdateSelectedModels([])}
        title="Select Models for Broadcast"
      />
    </div>
  );
};
