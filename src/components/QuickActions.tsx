import React, { useState } from "react";
import { Download, Share2, RotateCcw, LayoutGrid, Columns, Rows, Check, Sparkles, MoreHorizontal } from "lucide-react";

interface QuickActionsProps {
  onSaveView?: () => void;
  onShareView?: () => void;
  onResetLayout?: () => void;
  layoutOrientation?: "side-by-side" | "top-bottom" | "grid";
  onChangeLayoutOrientation?: (orientation: "side-by-side" | "top-bottom" | "grid") => void;
  customLabel?: string;
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  onSaveView,
  onShareView,
  onResetLayout,
  layoutOrientation,
  onChangeLayoutOrientation,
  customLabel,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleShare = () => {
    if (onShareView) {
      onShareView();
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
    showToast("Copied view link to clipboard!");
  };

  const handleSave = () => {
    if (onSaveView) {
      onSaveView();
      showToast("View session exported!");
    }
  };

  const handleReset = () => {
    if (onResetLayout) {
      onResetLayout();
      showToast("Layout reset to default!");
    }
  };

  return (
    <div className="relative inline-block text-left z-20">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="absolute right-0 -bottom-10 whitespace-nowrap bg-indigo-600 text-white font-space-mono text-[10px] font-bold px-3 py-1.5 rounded-lg border-2 border-zinc-950 shadow-tactile animate-message-appear flex items-center gap-1.5 z-50">
          <Check className="w-3 h-3 text-emerald-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Quick Actions Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        title="Quick Actions Menu (Save, Share, Reset Layout)"
        className="flex items-center justify-center bg-zinc-950 hover:bg-zinc-800 text-zinc-200 rounded-xl border-2 border-zinc-800 shadow-tactile-sm transition-all cursor-pointer h-9 w-9 shrink-0"
      >
        <Sparkles className="w-4 h-4 text-indigo-400" />
      </button>

      {/* Actions Dropdown Menu */}
      {isOpen && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-52 bg-zinc-900 border-2 border-zinc-950 rounded-2xl shadow-tactile p-2 z-40 space-y-1 text-xs font-space-mono animate-message-appear">
            <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider px-2 py-1 border-b border-zinc-800 flex items-center justify-between">
              <span>Quick Actions</span>
              <span className="text-[9px] text-indigo-400">V2.0</span>
            </div>

            {/* Layout Orientation Controls if applicable */}
            {onChangeLayoutOrientation && (
              <div className="py-1 px-1 border-b border-zinc-800/80">
                <span className="text-[10px] text-zinc-500 block mb-1">Layout Mode:</span>
                <div className="grid grid-cols-2 gap-1">
                  <button
                    onClick={() => {
                      onChangeLayoutOrientation("side-by-side");
                      setIsOpen(false);
                      showToast("Switched to Side-by-Side");
                    }}
                    className={`flex items-center justify-center gap-1 px-2 py-1 rounded-lg border transition-all text-[10px] cursor-pointer ${
                      layoutOrientation === "side-by-side"
                        ? "bg-indigo-600 text-white border-zinc-950 font-bold"
                        : "bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white"
                    }`}
                  >
                    <Columns className="w-3 h-3" />
                    <span>Columns</span>
                  </button>
                  <button
                    onClick={() => {
                      onChangeLayoutOrientation("top-bottom");
                      setIsOpen(false);
                      showToast("Switched to Top-Bottom");
                    }}
                    className={`flex items-center justify-center gap-1 px-2 py-1 rounded-lg border transition-all text-[10px] cursor-pointer ${
                      layoutOrientation === "top-bottom"
                        ? "bg-indigo-600 text-white border-zinc-950 font-bold"
                        : "bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white"
                    }`}
                  >
                    <Rows className="w-3 h-3" />
                    <span>Stacked</span>
                  </button>
                </div>
              </div>
            )}

            {/* Save / Export Button */}
            <button
              onClick={() => {
                handleSave();
                setIsOpen(false);
              }}
              className="w-full text-left px-2.5 py-1.5 text-zinc-200 hover:bg-zinc-800 hover:text-white rounded-xl flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-indigo-400" />
              <span>Save / Export View</span>
            </button>

            {/* Share Button */}
            <button
              onClick={() => {
                handleShare();
                setIsOpen(false);
              }}
              className="w-full text-left px-2.5 py-1.5 text-zinc-200 hover:bg-zinc-800 hover:text-white rounded-xl flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Share View</span>
            </button>

            {/* Reset Layout Button */}
            {onResetLayout && (
              <button
                onClick={() => {
                  handleReset();
                  setIsOpen(false);
                }}
                className="w-full text-left px-2.5 py-1.5 text-zinc-200 hover:bg-zinc-800 hover:text-white rounded-xl flex items-center gap-2 transition-colors cursor-pointer border-t border-zinc-800/80 pt-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                <span>Reset Layout</span>
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};
