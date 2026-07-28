import React, { useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Copy, Check, Bot, User, Info, Pencil, RotateCw, Trash2, Clock, X, CheckCheck, Zap, ChevronDown, ChevronUp, Minimize2, Maximize2 } from "lucide-react";
import { Message } from "../types";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { tomorrow } from "react-syntax-highlighter/dist/esm/styles/prism";

interface ChatMessageProps {
  message: Message;
  showTimestamps?: boolean;
  onEditMessage?: (id: string, newContent: string) => void;
  onRegenerateMessage?: (id: string) => void;
  onDeleteMessage?: (id: string) => void;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  showTimestamps = true,
  onEditMessage,
  onRegenerateMessage,
  onDeleteMessage,
}) => {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [editContent, setEditContent] = useState(message.content);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveEdit = () => {
    if (!editContent.trim()) return;
    if (onEditMessage) {
      onEditMessage(message.id, editContent.trim());
    }
    setIsEditing(false);
  };

  if (message.role === "system") {
    return (
      <div className="flex items-center justify-center my-3 px-4 animate-message-appear">
        <div className="flex items-center gap-1.5 text-xs text-zinc-400 bg-zinc-800/80 border border-zinc-700/50 px-3 py-1.5 rounded-full shadow-sm text-center">
          <Info className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
          <span>{message.content}</span>
        </div>
      </div>
    );
  }

  const isUser = message.role === "user";

  const formattedTime = message.timestamp
    ? new Date(message.timestamp).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <div className={`flex flex-col my-3 ${isUser ? "items-end" : "items-start"} group animate-message-appear`}>
      {/* Model Tag / Header & Timestamp */}
      <div className="flex items-center justify-between gap-3 mb-1.5 px-1 w-full max-w-[88%] sm:max-w-[82%]">
        <div className="flex items-center gap-1.5 flex-wrap font-space-mono">
          {isUser ? (
            <span className="text-[10px] font-bold text-indigo-400 flex items-center gap-1.5 tracking-wider uppercase">
              <User className="w-3.5 h-3.5 text-indigo-400" />
              <span>You</span>
            </span>
          ) : (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/40 border border-emerald-900/40 px-2 py-0.5 rounded-md uppercase tracking-wider flex items-center gap-1.5">
                <Bot className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{message.modelTag || "AI ASSISTANT"}</span>
              </span>

              {/* Token Usage Badge */}
              {message.tokenUsage ? (
                <span
                  className="text-[9px] font-space-mono text-zinc-400 bg-zinc-900/80 border border-zinc-800/80 px-2 py-0.5 rounded-md flex items-center gap-1"
                  title={`Prompt: ${message.tokenUsage.promptTokens} | Completion: ${message.tokenUsage.completionTokens} | Total: ${message.tokenUsage.totalTokens}`}
                >
                  <Zap className="w-2.5 h-2.5 text-emerald-500" />
                  <span>{message.tokenUsage.totalTokens.toLocaleString()} tokens</span>
                </span>
              ) : (
                <span
                  className="text-[9px] font-space-mono text-zinc-400 bg-zinc-900/80 border border-zinc-800/80 px-2 py-0.5 rounded-md flex items-center gap-1"
                  title="Estimated token count based on character length"
                >
                  <Zap className="w-2.5 h-2.5 text-amber-500" />
                  <span>~{Math.ceil((message.content || "").length / 4)} tokens</span>
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Collapse/Minimize Button */}
          {!isUser && (
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="text-[9px] text-zinc-400 hover:text-indigo-400 bg-zinc-900/80 border border-zinc-800/80 hover:border-zinc-700/80 px-2 py-0.5 rounded-md flex items-center gap-1 transition-all font-space-mono"
              title={isCollapsed ? "Expand message bubble" : "Minimize response bubble"}
            >
              {isCollapsed ? (
                <>
                  <Maximize2 className="w-2.5 h-2.5 text-indigo-400" />
                  <span>Expand</span>
                </>
              ) : (
                <>
                  <Minimize2 className="w-2.5 h-2.5 text-zinc-400" />
                  <span>Collapse</span>
                </>
              )}
            </button>
          )}

          {/* Human-Readable Timestamp */}
          {showTimestamps && formattedTime && (
            <span className="text-[10px] text-zinc-400 font-space-mono flex items-center gap-1">
              <Clock className="w-2.5 h-2.5 opacity-70" />
              {formattedTime}
            </span>
          )}
        </div>
      </div>

      {/* Minimized Compact View */}
      {isCollapsed ? (
        <div
          onClick={() => setIsCollapsed(false)}
          className="max-w-[88%] sm:max-w-[82%] bg-zinc-900/90 hover:bg-zinc-900 border border-zinc-800/80 rounded-xl px-3 py-2 text-xs text-zinc-400 font-space-mono flex items-center justify-between gap-3 cursor-pointer transition-all shadow-sm"
          title="Click to expand response"
        >
          <div className="flex items-center gap-2 truncate">
            <Bot className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span className="text-zinc-300 italic truncate">
              "{message.content.slice(0, 75).replace(/[\r\n]+/g, " ")}..."
            </span>
          </div>
          <ChevronDown className="w-4 h-4 text-indigo-400 shrink-0" />
        </div>
      ) : (
        /* Message Content Bubble / Tactile Card */
        <div
          className={`relative max-w-[88%] sm:max-w-[82%] rounded-2xl p-4 text-xs leading-relaxed transition-all shadow-md ${
            isUser
              ? "bg-indigo-600 text-white border border-indigo-500/30 rounded-tr-sm"
              : "bg-zinc-900/90 text-zinc-100 border border-zinc-800/80 rounded-tl-sm backdrop-blur-sm"
          }`}
        >
        {/* Inline Edit Form for User Messages */}
        {isEditing ? (
          <div className="space-y-2 min-w-[240px]">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full bg-zinc-950 text-zinc-100 text-xs border border-zinc-700 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-indigo-400 font-sans"
              rows={3}
            />
            <div className="flex items-center justify-end gap-1.5">
              <button
                onClick={() => {
                  setIsEditing(false);
                  setEditContent(message.content);
                }}
                className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded text-[11px] flex items-center gap-1"
              >
                <X className="w-3 h-3" /> Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-2.5 py-1 bg-indigo-500 hover:bg-indigo-400 text-white rounded text-[11px] font-medium flex items-center gap-1 shadow-sm"
              >
                <CheckCheck className="w-3 h-3" /> Save & Update
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Top Toolbar Actions for Message */}
            <div className="flex items-center justify-end gap-1 mb-1 -mr-1">
              {!isUser && (
                <button
                  onClick={() => handleCopy(message.content)}
                  title="Copy text to clipboard"
                  className="flex items-center gap-1 text-[10px] font-medium text-zinc-400 hover:text-zinc-100 bg-zinc-900/80 hover:bg-zinc-900 border border-zinc-700/60 px-2 py-0.5 rounded-md transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 text-indigo-400" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              )}

              {/* Regenerate AI Response */}
              {!isUser && onRegenerateMessage && (
                <button
                  onClick={() => onRegenerateMessage(message.id)}
                  title="Regenerate response from model"
                  className="p-1 text-zinc-400 hover:text-indigo-300 bg-zinc-900/80 hover:bg-zinc-900 border border-zinc-700/60 rounded-md transition-colors"
                >
                  <RotateCw className="w-3 h-3" />
                </button>
              )}

              {/* Edit User Prompt */}
              {isUser && onEditMessage && (
                <button
                  onClick={() => setIsEditing(true)}
                  title="Edit prompt"
                  className="p-1 text-indigo-200 hover:text-white bg-indigo-700/80 hover:bg-indigo-700 rounded-md transition-colors"
                >
                  <Pencil className="w-3 h-3" />
                </button>
              )}

              {/* Delete Message */}
              {onDeleteMessage && (
                <button
                  onClick={() => onDeleteMessage(message.id)}
                  title="Delete message"
                  className={`p-1 rounded-md transition-colors ${
                    isUser
                      ? "text-indigo-200 hover:text-rose-200 bg-indigo-700/80 hover:bg-rose-900/60"
                      : "text-zinc-400 hover:text-rose-400 bg-zinc-900/80 hover:bg-zinc-900 border border-zinc-700/60"
                  }`}
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Render Markdown Content */}
            <div className="markdown-body space-y-2">
              <Markdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || "");
                    const isInline = !match && !String(children).includes("\n");
                    if (isInline) {
                      return (
                        <code
                          className="bg-zinc-900/90 text-indigo-300 px-1.5 py-0.5 rounded text-[11px] font-mono border border-zinc-700/50"
                          {...props}
                        >
                          {children}
                        </code>
                      );
                    }

                    const lang = match ? match[1] : "code";
                    const codeStr = String(children).replace(/\n$/, "");

                    return (
                      <div className="my-2 rounded-lg bg-zinc-950 border border-zinc-800 overflow-hidden text-[11px] font-mono text-zinc-200 shadow-inner">
                        <div className="flex items-center justify-between px-3 py-1 bg-zinc-900/90 border-b border-zinc-800 text-zinc-400 text-[10px]">
                          <span className="font-semibold text-indigo-300">{lang}</span>
                          <button
                            onClick={() => handleCopy(codeStr)}
                            className="hover:text-zinc-100 flex items-center gap-1 text-[10px] bg-zinc-800/80 px-2 py-0.5 rounded border border-zinc-700/50 transition-colors"
                          >
                            <Copy className="w-3 h-3 text-indigo-400" /> Copy snippet
                          </button>
                        </div>
                        <SyntaxHighlighter
                          language={lang}
                          style={tomorrow}
                          customStyle={{
                            margin: 0,
                            padding: "0.75rem",
                            background: "transparent",
                            fontSize: "11px",
                          }}
                          codeTagProps={{
                            style: {
                              fontFamily: 'inherit',
                            }
                          }}
                        >
                          {codeStr}
                        </SyntaxHighlighter>
                      </div>
                    );
                  },
                  p({ children }) {
                    return <p className="mb-1.5 last:mb-0 leading-relaxed">{children}</p>;
                  },
                  h1({ children }) {
                    return <h1 className="text-sm font-bold text-zinc-100 mt-2 mb-1 border-b border-zinc-700/60 pb-0.5">{children}</h1>;
                  },
                  h2({ children }) {
                    return <h2 className="text-xs font-bold text-zinc-200 mt-2 mb-1">{children}</h2>;
                  },
                  h3({ children }) {
                    return <h3 className="text-xs font-semibold text-indigo-300 mt-1.5 mb-0.5">{children}</h3>;
                  },
                  ul({ children }) {
                    return <ul className="list-disc list-outside pl-4 my-1 space-y-0.5 text-zinc-200">{children}</ul>;
                  },
                  ol({ children }) {
                    return <ol className="list-decimal list-outside pl-4 my-1 space-y-0.5 text-zinc-200">{children}</ol>;
                  },
                  blockquote({ children }) {
                    return <blockquote className="border-l-2 border-indigo-500 pl-2 py-0.5 my-1.5 text-zinc-300 bg-zinc-900/50 rounded-r text-[11px] italic">{children}</blockquote>;
                  },
                  table({ children }) {
                    return <div className="overflow-x-auto my-2"><table className="min-w-full divide-y divide-zinc-700 text-[11px] border border-zinc-800">{children}</table></div>;
                  },
                  th({ children }) {
                    return <th className="px-2 py-1 bg-zinc-900 font-semibold text-left text-zinc-200 border-b border-zinc-800">{children}</th>;
                  },
                  td({ children }) {
                    return <td className="px-2 py-1 border-b border-zinc-800/60 text-zinc-300">{children}</td>;
                  },
                }}
              >
                {message.content}
              </Markdown>
            </div>
          </>
        )}
        </div>
      )}
    </div>
  );
};
