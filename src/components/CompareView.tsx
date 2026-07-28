import React, { useState, useRef, useEffect } from "react";
import { Send, Columns, Loader2, Plus, X, Cpu, RefreshCw, Trash2, GripVertical, GripHorizontal, ArrowUp } from "lucide-react";
import { Message, Provider, SelectedModelTarget } from "../types";
import { ChatMessage } from "./ChatMessage";
import { ModelSelectorModal } from "./ModelSelectorModal";
import { ContextProgressBar } from "./ContextProgressBar";
import { QuickActions } from "./QuickActions";
import { ScrollToTopButton } from "./ScrollToTopButton";

interface CompareViewProps {
  providers: Provider[];
  compareModels: SelectedModelTarget[];
  onUpdateCompareModels: (models: SelectedModelTarget[]) => void;
  messagesA: Message[];
  messagesB: Message[];
  onSendCompareMessage: (
    text: string,
    modelA: SelectedModelTarget,
    modelB: SelectedModelTarget
  ) => Promise<void>;
  isLoading: boolean;
  showTimestamps?: boolean;
  onEditMessageA?: (id: string, newContent: string) => void;
  onEditMessageB?: (id: string, newContent: string) => void;
  onRegenerateMessageA?: (id: string) => void;
  onRegenerateMessageB?: (id: string) => void;
  onDeleteMessageA?: (id: string) => void;
  onDeleteMessageB?: (id: string) => void;
  enterToSend?: boolean;
}

export const CompareView: React.FC<CompareViewProps> = ({
  providers,
  compareModels,
  onUpdateCompareModels,
  messagesA,
  messagesB,
  onSendCompareMessage,
  isLoading,
  showTimestamps = true,
  onEditMessageA,
  onEditMessageB,
  onRegenerateMessageA,
  onRegenerateMessageB,
  onDeleteMessageA,
  onDeleteMessageB,
  enterToSend = true,
}) => {
  const [input, setInput] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [layoutOrientation, setLayoutOrientation] = useState<"side-by-side" | "top-bottom">(
    () => (localStorage.getItem("compare_view_orientation") as "side-by-side" | "top-bottom") || "side-by-side"
  );
  const [splitRatio, setSplitRatio] = useState<number>(() => {
    const saved = localStorage.getItem("compare_view_split_ratio");
    return saved ? parseFloat(saved) || 50 : 50;
  });
  const [isDragging, setIsDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const paneARef = useRef<HTMLDivElement>(null);
  const paneBRef = useRef<HTMLDivElement>(null);
  const endRefA = useRef<HTMLDivElement>(null);
  const endRefB = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem("compare_view_orientation", layoutOrientation);
  }, [layoutOrientation]);

  useEffect(() => {
    localStorage.setItem("compare_view_split_ratio", String(splitRatio));
  }, [splitRatio]);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      if (layoutOrientation === "side-by-side") {
        const relativeX = e.clientX - rect.left;
        const newRatio = Math.min(Math.max((relativeX / rect.width) * 100, 20), 80);
        setSplitRatio(newRatio);
      } else {
        const relativeY = e.clientY - rect.top;
        const newRatio = Math.min(Math.max((relativeY / rect.height) * 100, 20), 80);
        setSplitRatio(newRatio);
      }
    };

    const handleMouseUp = () => {
      if (isDragging) setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, layoutOrientation]);

  const handleResetLayout = () => {
    setLayoutOrientation("side-by-side");
    setSplitRatio(50);
  };

  const handleSaveView = () => {
    let text = `# MODEL COMPARISON REPORT\n\n`;
    text += `## Model A: ${modelA.providerName} - ${modelA.modelName}\n\n`;
    text += messagesA.map((m) => `### [${m.role.toUpperCase()}]\n${m.content}\n`).join("\n");
    text += `\n---\n\n## Model B: ${modelB.providerName} - ${modelB.modelName}\n\n`;
    text += messagesB.map((m) => `### [${m.role.toUpperCase()}]\n${m.content}\n`).join("\n");

    const blob = new Blob([text], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `compare-${modelA.modelName}-vs-${modelB.modelName}-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Default compare models if empty
  useEffect(() => {
    if (compareModels.length < 2 && providers.length > 0) {
      const p1 = providers[0];
      const p2 = providers[1] || providers[0];
      const m1: SelectedModelTarget = {
        providerId: p1.id,
        providerName: p1.name,
        modelName: p1.model,
      };
      const m2: SelectedModelTarget = {
        providerId: p2.id,
        providerName: p2.name,
        modelName: p2.availableModels?.[1] || p2.availableModels?.[0] || p2.model,
      };
      onUpdateCompareModels([m1, m2]);
    }
  }, [providers]);

  const modelA = compareModels[0] || {
    providerId: providers[0]?.id || "",
    providerName: providers[0]?.name || "Model A",
    modelName: providers[0]?.model || "default",
  };

  const modelB = compareModels[1] || compareModels[0] || {
    providerId: providers[1]?.id || providers[0]?.id || "",
    providerName: providers[1]?.name || providers[0]?.name || "Model B",
    modelName: providers[1]?.model || providers[0]?.model || "default",
  };

  const scrollToBottom = () => {
    endRefA.current?.scrollIntoView({ behavior: "smooth" });
    endRefB.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
    const timer = setTimeout(() => scrollToBottom(), 100);
    return () => clearTimeout(timer);
  }, [messagesA, messagesB, isLoading]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInput("");
    await onSendCompareMessage(trimmed, modelA, modelB);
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
    const exists = compareModels.some(
      (m) =>
        m.providerId === target.providerId && m.modelName === target.modelName
    );

    if (exists) {
      onUpdateCompareModels(
        compareModels.filter(
          (m) =>
            !(
              m.providerId === target.providerId &&
              m.modelName === target.modelName
            )
        )
      );
    } else {
      if (compareModels.length >= 2) {
        // Replace second model if 2 already picked
        onUpdateCompareModels([compareModels[0], target]);
      } else {
        onUpdateCompareModels([...compareModels, target]);
      }
    }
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

  const handleSelectModel = (index: number, valueStr: string) => {
    const [pId, mName] = valueStr.split(":::");
    const found = options.find((o) => o.providerId === pId && o.modelName === mName);
    if (!found) return;

    const updated = [...compareModels];
    updated[index] = {
      providerId: found.providerId,
      providerName: found.providerName,
      modelName: found.modelName,
    };
    onUpdateCompareModels(updated);
  };

  const handleAddModel = () => {
    // Pick an option not already selected, or fallback to first option
    const unselected = options.find(
      (opt) => !compareModels.some((cm) => cm.providerId === opt.providerId && cm.modelName === opt.modelName)
    );
    const target = unselected || options[0] || {
      providerId: providers[0]?.id || "",
      providerName: providers[0]?.name || "Model",
      modelName: providers[0]?.model || "default",
    };
    onUpdateCompareModels([...compareModels, target]);
  };

  const handleRemoveModel = (index: number) => {
    if (compareModels.length <= 2) return;
    onUpdateCompareModels(compareModels.filter((_, i) => i !== index));
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-100 overflow-hidden">
      {/* Compare Models Centered Header Bar + Quick Actions */}
      <div className="flex items-center justify-between p-2.5 bg-zinc-900 border-b-2 border-zinc-950 shadow-sm w-full overflow-hidden px-3 gap-2">
        <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto whitespace-nowrap scrollbar-none py-1 max-w-full flex-nowrap shrink-0">
          {compareModels.map((m, idx) => {
            const charLabel = String.fromCharCode(65 + idx); // A, B, C, D...
            const currentValue = `${m.providerId}:::${m.modelName}`;
            return (
              <div
                key={`compare_model_${idx}`}
                className="flex items-center gap-1.5 bg-zinc-950 border-2 border-zinc-800 rounded-xl px-2.5 py-1.5 shadow-tactile-sm transition-all hover:border-zinc-700 shrink-0"
              >
                <span className="font-space-mono text-[10px] font-extrabold uppercase text-indigo-400 bg-indigo-950 border border-indigo-800 px-1.5 py-0.5 rounded">
                  {charLabel}:
                </span>
                <select
                  value={currentValue}
                  onChange={(e) => handleSelectModel(idx, e.target.value)}
                  className="bg-transparent font-space-mono text-xs font-bold text-zinc-100 outline-none cursor-pointer py-0.5 pr-1 max-w-[180px] truncate"
                >
                  {options.map((opt) => (
                    <option key={opt.value} value={opt.value} className="bg-zinc-900 text-zinc-100 font-sans">
                      {opt.label}
                    </option>
                  ))}
                </select>
                {compareModels.length > 2 && (
                  <button
                    onClick={() => handleRemoveModel(idx)}
                    className="text-zinc-400 hover:text-rose-400 p-0.5 rounded transition-colors"
                    title="Remove model"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}

          {/* + Add Model Button */}
          <button
            onClick={handleAddModel}
            title="Add another model to compare"
            className="flex items-center justify-center bg-indigo-600 hover:bg-indigo-500 text-white h-9 w-9 rounded-xl border-2 border-zinc-950 shadow-tactile-sm transition-all shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Actions Dropdown */}
        <QuickActions
          onSaveView={handleSaveView}
          onResetLayout={handleResetLayout}
          layoutOrientation={layoutOrientation}
          onChangeLayoutOrientation={(orient) => {
            if (orient === "grid") return;
            setLayoutOrientation(orient);
          }}
        />
      </div>

      {/* Resizable Comparative Panes */}
      <div
        ref={containerRef}
        className={`flex-1 flex overflow-hidden bg-tactile-pattern dark relative ${
          layoutOrientation === "side-by-side" ? "flex-row" : "flex-col"
        } ${isDragging ? "select-none" : ""}`}
      >
        {/* Pane A */}
        <div
          ref={paneARef}
          style={{
            width: layoutOrientation === "side-by-side" ? `${splitRatio}%` : "100%",
            height: layoutOrientation === "top-bottom" ? `${splitRatio}%` : "100%",
          }}
          className="flex flex-col overflow-y-auto p-3 space-y-2 relative shrink-0 min-w-[180px] min-h-[120px]"
        >
          <div className="text-[11px] font-space-mono font-bold border-b-2 border-zinc-900 pb-2 flex items-center justify-between sticky top-0 bg-zinc-950/90 backdrop-blur z-10 pt-1">
            <span className="text-indigo-400 uppercase tracking-wider flex items-center gap-1">
              {modelA.modelName.toUpperCase()}_RESULT
            </span>
            <span className="text-[10px] text-zinc-300 font-space-mono bg-zinc-900 border border-zinc-700 px-2 py-0.5 rounded shadow-tactile-sm">
              {modelA.providerName}
            </span>
          </div>

          {messagesA.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-4 text-zinc-500 font-space-mono">
              <Columns className="w-8 h-8 text-zinc-700 mb-2" />
              <p className="text-xs uppercase">[PANE_A_READY]</p>
            </div>
          ) : (
            messagesA.map((msg) => (
              <ChatMessage
                key={msg.id}
                message={msg}
                showTimestamps={showTimestamps}
                onEditMessage={onEditMessageA}
                onRegenerateMessage={onRegenerateMessageA}
                onDeleteMessage={onDeleteMessageA}
              />
            ))
          )}
          {isLoading && (
            <div className="text-xs font-space-mono text-indigo-300 flex items-center gap-1.5 p-2 bg-zinc-900 border border-zinc-800 rounded-lg animate-pulse">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" /> Generating Model A...
            </div>
          )}
          <div ref={endRefA} />
          <ScrollToTopButton containerRef={paneARef} />
        </div>

        {/* Resizer Divider Bar */}
        <div
          onMouseDown={handleMouseDown}
          className={`bg-zinc-900 hover:bg-indigo-600/80 cursor-col-resize transition-colors flex items-center justify-center border-zinc-800 group shrink-0 relative z-20 ${
            layoutOrientation === "side-by-side"
              ? "w-2.5 cursor-col-resize border-x"
              : "h-2.5 cursor-row-resize border-y"
          }`}
          title="Drag to resize compare panes"
        >
          {layoutOrientation === "side-by-side" ? (
            <GripVertical className="w-3.5 h-3.5 text-zinc-500 group-hover:text-white" />
          ) : (
            <GripHorizontal className="w-3.5 h-3.5 text-zinc-500 group-hover:text-white" />
          )}
        </div>

        {/* Pane B */}
        <div
          ref={paneBRef}
          style={{
            width: layoutOrientation === "side-by-side" ? `${100 - splitRatio}%` : "100%",
            height: layoutOrientation === "top-bottom" ? `${100 - splitRatio}%` : "100%",
          }}
          className="flex flex-col overflow-y-auto p-3 space-y-2 relative flex-1 min-w-[180px] min-h-[120px]"
        >
          <div className="text-[11px] font-space-mono font-bold border-b-2 border-zinc-900 pb-2 flex items-center justify-between sticky top-0 bg-zinc-950/90 backdrop-blur z-10 pt-1">
            <span className="text-cyan-400 uppercase tracking-wider flex items-center gap-1">
              {modelB.modelName.toUpperCase()}_RESULT
            </span>
            <span className="text-[10px] text-zinc-300 font-space-mono bg-zinc-900 border border-zinc-700 px-2 py-0.5 rounded shadow-tactile-sm">
              {modelB.providerName}
            </span>
          </div>

          {messagesB.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-4 text-zinc-500 font-space-mono">
              <Columns className="w-8 h-8 text-zinc-700 mb-2" />
              <p className="text-xs uppercase">[PANE_B_READY]</p>
            </div>
          ) : (
            messagesB.map((msg) => (
              <ChatMessage
                key={msg.id}
                message={msg}
                showTimestamps={showTimestamps}
                onEditMessage={onEditMessageB}
                onRegenerateMessage={onRegenerateMessageB}
                onDeleteMessage={onDeleteMessageB}
              />
            ))
          )}
          {isLoading && (
            <div className="text-xs font-space-mono text-cyan-300 flex items-center gap-1.5 p-2 bg-zinc-900 border border-zinc-800 rounded-lg animate-pulse">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" /> Generating Model B...
            </div>
          )}
          <div ref={endRefB} />
          <ScrollToTopButton containerRef={paneBRef} />
        </div>
      </div>

      {/* Input */}
      <div className="p-3 bg-zinc-900 border-t-2 border-zinc-950 space-y-2">
        <ContextProgressBar messages={[...messagesA, ...messagesB]} currentInputText={input} />
        <div className="flex items-end gap-2 bg-zinc-950 border-2 border-zinc-800 focus-within:border-indigo-500 rounded-xl p-2 transition-all shadow-tactile-sm">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`PROMPT BOTH MODELS (${modelA.modelName} & ${modelB.modelName})...`}
            rows={2}
            className="flex-1 bg-transparent border-0 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none resize-none min-h-[38px] max-h-32 font-sans"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            title="Send to both models"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-space-mono text-xs font-bold uppercase tracking-wider rounded-lg border-2 border-zinc-950 shadow-tactile-sm transition-all shrink-0 flex items-center justify-center gap-1"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>Prompt Both</span>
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
        selectedModels={compareModels}
        onToggleModel={handleToggleModel}
        maxSelection={2}
        title="Select 2 Models to Compare"
      />
    </div>
  );
};
