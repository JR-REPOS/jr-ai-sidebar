import React, { useState } from "react";
import { X, Plus, Check, Cpu, Sparkles, PlusCircle } from "lucide-react";
import { Provider, SelectedModelTarget } from "../types";

interface ModelSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  providers: Provider[];
  selectedModels: SelectedModelTarget[];
  onToggleModel: (target: SelectedModelTarget) => void;
  onSelectAll?: () => void;
  onClearAll?: () => void;
  title?: string;
  maxSelection?: number; // Optional limit (e.g., 2 for compare or unlimited)
}

export const ModelSelectorModal: React.FC<ModelSelectorModalProps> = ({
  isOpen,
  onClose,
  providers,
  selectedModels,
  onToggleModel,
  onSelectAll,
  onClearAll,
  title = "Select AI Models",
  maxSelection,
}) => {
  const [customModelInput, setCustomModelInput] = useState("");
  const [activeProviderForCustom, setActiveProviderForCustom] = useState(
    providers[0]?.id || ""
  );

  if (!isOpen) return null;

  // Helper to check if model is selected
  const isSelected = (providerId: string, modelName: string) => {
    return selectedModels.some(
      (m) => m.providerId === providerId && m.modelName === modelName
    );
  };

  const handleAddCustomModel = () => {
    const trimmed = customModelInput.trim();
    if (!trimmed) return;
    const prov = providers.find((p) => p.id === activeProviderForCustom) || providers[0];
    if (!prov) return;

    const target: SelectedModelTarget = {
      providerId: prov.id,
      providerName: prov.name,
      modelName: trimmed,
    };

    if (!isSelected(target.providerId, target.modelName)) {
      onToggleModel(target);
    }
    setCustomModelInput("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl text-zinc-100 p-5 overflow-hidden flex flex-col max-h-[85vh] z-10 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-100">{title}</h3>
              <p className="text-[11px] text-zinc-400">
                {maxSelection
                  ? `Select up to ${maxSelection} models`
                  : `${selectedModels.length} model(s) currently selected`}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-zinc-400 font-medium">Available Models</span>
          <div className="flex items-center gap-2">
            {onSelectAll && !maxSelection && (
              <button
                onClick={onSelectAll}
                className="text-indigo-400 hover:text-indigo-300 font-medium"
              >
                Select All
              </button>
            )}
            {onClearAll && (
              <button
                onClick={onClearAll}
                className="text-zinc-500 hover:text-zinc-300 font-medium"
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        {/* Provider & Model Checkboxes */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {providers.length === 0 ? (
            <div className="p-6 text-center text-zinc-500 border border-dashed border-zinc-800 rounded-xl">
              <p className="text-xs">No AI Providers configured yet.</p>
              <p className="text-[10px] text-zinc-600 mt-1">
                Please add providers in Settings to select models.
              </p>
            </div>
          ) : (
            providers.map((prov) => {
              const availableList = Array.from(
                new Set([prov.model, ...(prov.availableModels || [])])
              );

              return (
                <div
                  key={prov.id}
                  className="bg-zinc-950/60 border border-zinc-800/80 rounded-xl p-3 space-y-2"
                >
                  <div className="flex items-center justify-between border-b border-zinc-800/60 pb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-indigo-300">
                        {prov.name}
                      </span>
                      {prov.isBuiltInGemini && (
                        <span className="text-[9px] bg-indigo-950 text-indigo-400 px-1.5 py-0.2 rounded border border-indigo-800/40">
                          Built-in
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-zinc-500 font-mono truncate max-w-[150px]">
                      {prov.baseUrl || "Google AI Studio"}
                    </span>
                  </div>

                  {/* Models list */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                    {availableList.map((modelName) => {
                      const active = isSelected(prov.id, modelName);
                      const disabled =
                        !active &&
                        !!maxSelection &&
                        selectedModels.length >= maxSelection;

                      return (
                        <button
                          key={modelName}
                          disabled={disabled}
                          onClick={() =>
                            onToggleModel({
                              providerId: prov.id,
                              providerName: prov.name,
                              modelName,
                            })
                          }
                          className={`flex items-center justify-between p-2 rounded-lg text-xs font-mono transition-all text-left ${
                            active
                              ? "bg-indigo-600/20 border border-indigo-500/50 text-indigo-200 font-semibold"
                              : disabled
                              ? "opacity-40 cursor-not-allowed bg-zinc-900/50 border border-zinc-800/40 text-zinc-600"
                              : "bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800"
                          }`}
                        >
                          <span className="truncate pr-1">{modelName}</span>
                          <div
                            className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                              active
                                ? "bg-indigo-600 border-indigo-500 text-white"
                                : "border-zinc-700 bg-zinc-950"
                            }`}
                          >
                            {active && <Check className="w-3 h-3" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Add Quick Custom Model Name */}
        {providers.length > 0 && (
          <div className="pt-2 border-t border-zinc-800 space-y-2">
            <span className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider block">
              Add Custom Model Tag
            </span>
            <div className="flex gap-2">
              <select
                value={activeProviderForCustom}
                onChange={(e) => setActiveProviderForCustom(e.target.value)}
                className="bg-zinc-800 text-zinc-200 border border-zinc-700/80 rounded-lg text-xs p-1.5 max-w-[130px] truncate"
              >
                {providers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={customModelInput}
                onChange={(e) => setCustomModelInput(e.target.value)}
                placeholder="e.g. gpt-4o-mini or claude-3-5-sonnet"
                className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg text-xs px-2.5 py-1.5 text-zinc-100 focus:outline-none focus:border-indigo-500"
              />
              <button
                onClick={handleAddCustomModel}
                disabled={!customModelInput.trim()}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-medium rounded-lg flex items-center gap-1 transition-colors shrink-0"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          </div>
        )}

        {/* Footer Done */}
        <div className="pt-2 border-t border-zinc-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-md transition-all"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
