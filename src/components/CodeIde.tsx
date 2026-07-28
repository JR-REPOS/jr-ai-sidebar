import React, { useState, useRef, useEffect } from "react";
import {
  Play,
  Copy,
  Check,
  RotateCcw,
  Sparkles,
  Download,
  Terminal,
  Code2,
  ExternalLink,
  Wand2,
  Eye,
  Trash2,
  Cpu,
  Send,
  Loader2,
  ArrowRightLeft,
  CheckCircle2,
  Bot,
  FileCode,
  Folder,
  Braces,
  ShieldAlert,
  FileText,
  FilePlus,
  Hash,
  Activity,
  Layers,
  GripVertical,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Provider, Message } from "../types";
import { ChatMessage } from "./ChatMessage";
import { ContextProgressBar } from "./ContextProgressBar";
import { QuickActions } from "./QuickActions";
import { ScrollToTopButton } from "./ScrollToTopButton";

interface CodeIdeProps {
  providers: Provider[];
  selectedProviderId: string;
  onSelectProvider: (id: string) => void;
  messages: Message[];
  onSendMessage: (text: string, systemPrompt?: string) => Promise<void>;
  isLoading: boolean;
  showTimestamps?: boolean;
}

interface LanguageOption {
  id: string;
  name: string;
  oneCompilerId: string;
  defaultCode: string;
  extension: string;
  snippets: { name: string; code: string }[];
}

const LANGUAGES: LanguageOption[] = [
  {
    id: "javascript",
    name: "JavaScript",
    oneCompilerId: "javascript",
    extension: "js",
    defaultCode: `// JavaScript Code Execution Example
function calculateFibonacci(n) {
  if (n <= 1) return n;
  let a = 0, b = 1;
  for (let i = 2; i <= n; i++) {
    let temp = a + b;
    a = b;
    b = temp;
  }
  return b;
}

console.log("Calculating Fibonacci sequence:");
for (let i = 0; i <= 10; i++) {
  console.log(\`Fibonacci(\${i}) = \${calculateFibonacci(i)}\`);
}
`,
    snippets: [
      {
        name: "Async Fetch API",
        code: `async function fetchData(url) {
  try {
    const res = await fetch(url);
    const data = await res.json();
    console.log("Received data:", data);
  } catch (err) {
    console.error("Fetch error:", err);
  }
}`,
      },
      {
        name: "Debounce Function",
        code: `function debounce(func, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => func.apply(this, args), delay);
  };
}`,
      },
      {
        name: "Array Reducer",
        code: `const numbers = [10, 20, 30, 40, 50];
const total = numbers.reduce((acc, curr) => acc + curr, 0);
console.log("Sum:", total);`,
      },
    ],
  },
  {
    id: "python",
    name: "Python 3",
    oneCompilerId: "python",
    extension: "py",
    defaultCode: `# Python 3 Algorithm Example
def is_prime(n):
    if n <= 1:
        return False
    for i in range(2, int(n**0.5) + 1):
        if n % i == 0:
            return False
    return True

primes = [x for x in range(1, 50) if is_prime(x)]
print("Prime numbers up to 50:")
print(primes)
`,
    snippets: [
      {
        name: "List Comprehension Filter",
        code: `data = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
evens_squared = [x**2 for x in data if x % 2 == 0]
print("Evens squared:", evens_squared)`,
      },
      {
        name: "JSON File Handler",
        code: `import json

data = {"name": "AI Studio", "version": "2.0", "status": "active"}
json_str = json.dumps(data, indent=2)
print("Formatted JSON:\\n", json_str)`,
      },
    ],
  },
  {
    id: "html",
    name: "HTML / CSS / JS",
    oneCompilerId: "html",
    extension: "html",
    defaultCode: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: system-ui, sans-serif;
      background: #09090b;
      color: #f4f4f5;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      margin: 0;
    }
    .card {
      background: #18181b;
      border: 1px solid #27272a;
      border-radius: 12px;
      padding: 24px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.5);
      text-align: center;
    }
    button {
      background: #4f46e5;
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      margin-top: 12px;
      transition: background 0.2s;
    }
    button:hover {
      background: #6366f1;
    }
  </style>
</head>
<body>
  <div class="card">
    <h2>Interactive Web Preview</h2>
    <p id="counter">Click count: 0</p>
    <button onclick="increment()">Click Me</button>
  </div>
  <script>
    let count = 0;
    function increment() {
      count++;
      document.getElementById('counter').innerText = 'Click count: ' + count;
    }
  </script>
</body>
</html>
`,
    snippets: [
      {
        name: "Flexbox Centered Layout",
        code: `<div style="display: flex; justify-content: center; align-items: center; min-height: 200px; background: #1f1f23; border-radius: 8px;">
  <p style="color: #6366f1; font-weight: bold;">Centered Flexbox Content</p>
</div>`,
      },
    ],
  },
  {
    id: "typescript",
    name: "TypeScript",
    oneCompilerId: "typescript",
    extension: "ts",
    defaultCode: `// TypeScript Interface & Generic Example
interface User {
  id: number;
  name: string;
  role: "admin" | "developer" | "designer";
}

function createUser<T extends User>(userData: T): T {
  console.log(\`Created user: \${userData.name} (\${userData.role})\`);
  return userData;
}

const user = createUser({ id: 1, name: "Alice", role: "developer" });
console.log(JSON.stringify(user, null, 2));
`,
    snippets: [
      {
        name: "Generic Result Wrapper",
        code: `type Result<T> = 
  | { success: true; data: T } 
  | { success: false; error: string };

function handleResult<T>(res: Result<T>): void {
  if (res.success) {
    console.log("Data:", res.data);
  } else {
    console.error("Error:", res.error);
  }
}`,
      },
    ],
  },
  {
    id: "cpp",
    name: "C++",
    oneCompilerId: "cpp",
    extension: "cpp",
    defaultCode: `#include <iostream>
#include <vector>
#include <numeric>

int main() {
    std::vector<int> numbers = {10, 20, 30, 40, 50};
    int sum = std::accumulate(numbers.begin(), numbers.end(), 0);
    std::cout << "Sum of vector elements: " << sum << std::endl;
    return 0;
}
`,
    snippets: [
      {
        name: "Vector Sort & Loop",
        code: `#include <algorithm>

std::vector<int> vals = {5, 2, 9, 1, 7};
std::sort(vals.begin(), vals.end());
for (int v : vals) {
    std::cout << v << " ";
}`,
      },
    ],
  },
  {
    id: "java",
    name: "Java",
    oneCompilerId: "java",
    extension: "java",
    defaultCode: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from Java IDE!");
        for (int i = 1; i <= 5; i++) {
            System.out.println("Iteration: " + i);
        }
    }
}
`,
    snippets: [
      {
        name: "Stream Filter & Collect",
        code: `import java.util.List;
import java.util.stream.Collectors;

List<String> names = List.of("Alice", "Bob", "Charlie", "Anna");
List<String> filtered = names.stream()
    .filter(n -> n.startsWith("A"))
    .collect(Collectors.toList());
System.out.println(filtered);`,
      },
    ],
  },
  {
    id: "rust",
    name: "Rust",
    oneCompilerId: "rust",
    extension: "rs",
    defaultCode: `fn main() {
    let numbers = vec![1, 2, 3, 4, 5];
    let doubled: Vec<i32> = numbers.iter().map(|x| x * 2).collect();
    println!("Original: {:?}", numbers);
    println!("Doubled:  {:?}", doubled);
}
`,
    snippets: [
      {
        name: "Struct & Impl Block",
        code: `struct Rectangle {
    width: u32,
    height: u32,
}

impl Rectangle {
    fn area(&self) -> u32 {
        self.width * self.height
    }
}`,
      },
    ],
  },
  {
    id: "sql",
    name: "SQL",
    oneCompilerId: "sql",
    extension: "sql",
    defaultCode: `-- SQL Queries Sample
CREATE TABLE employees (
    id INT PRIMARY KEY,
    name VARCHAR(50),
    department VARCHAR(50),
    salary INT
);

INSERT INTO employees VALUES
(1, 'Alice', 'Engineering', 95000),
(2, 'Bob', 'Marketing', 75000),
(3, 'Charlie', 'Engineering', 88000);

SELECT department, AVG(salary) as avg_salary
FROM employees
GROUP BY department;
`,
    snippets: [
      {
        name: "Left Join Query",
        code: `SELECT u.id, u.name, o.order_date, o.total_amount
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
WHERE o.status = 'COMPLETED';`,
      },
    ],
  },
];

export const CodeIde: React.FC<CodeIdeProps> = ({
  providers,
  selectedProviderId,
  onSelectProvider,
  messages,
  onSendMessage,
  isLoading,
  showTimestamps = true,
}) => {
  const [selectedLangId, setSelectedLangId] = useState("html");
  const currentLang = LANGUAGES.find((l) => l.id === selectedLangId) || LANGUAGES[0];

  const [code, setCode] = useState(currentLang.defaultCode);
  const [engine, setEngine] = useState<"native" | "onecompiler">("native");
  const [outputLog, setOutputLog] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [appliedNotification, setAppliedNotification] = useState(false);
  const [activeTab, setActiveTab] = useState<"console" | "preview">("preview");
  const [isExecuting, setIsExecuting] = useState(false);

  // States for workspace files & code structure popup
  const [isFilesPopupOpen, setIsFilesPopupOpen] = useState(false);
  const [popupTab, setPopupTab] = useState<"functions" | "files">("functions");
  const [workspaceFiles, setWorkspaceFiles] = useState<{ name: string; path: string; isDir: boolean }[]>([]);
  const [selectedWorkspaceFilePath, setSelectedWorkspaceFilePath] = useState<string | null>(null);
  const [selectedWorkspaceFileContent, setSelectedWorkspaceFileContent] = useState<string | null>(null);
  const [isLoadingWorkspaceFiles, setIsLoadingWorkspaceFiles] = useState(false);
  const [isLoadingFileContent, setIsLoadingFileContent] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Layout view mode
  const [layoutMode, setLayoutMode] = useState<"split" | "editor" | "chat">("split");

  // Resizable Split View Panel Width (% for AI Assistant panel)
  const [leftPanelWidth, setLeftPanelWidth] = useState<number>(() => {
    const saved = localStorage.getItem("code_ide_left_panel_width");
    if (saved) {
      const parsed = parseFloat(saved);
      if (!isNaN(parsed) && parsed >= 15 && parsed <= 85) return parsed;
    }
    return 42;
  });

  // Resizable Bottom Panel Height (px for Terminal / Preview)
  const [bottomPanelHeight, setBottomPanelHeight] = useState<number>(() => {
    const saved = localStorage.getItem("code_ide_bottom_panel_height");
    if (saved) {
      const parsed = parseInt(saved, 10);
      if (!isNaN(parsed) && parsed >= 60 && parsed <= 700) return parsed;
    }
    return 200;
  });

  const [isDragging, setIsDragging] = useState(false);
  const [isDraggingVertical, setIsDraggingVertical] = useState(false);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const editorSectionRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleVerticalMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDraggingVertical(true);
  };

  // Save panel size preferences to localStorage
  useEffect(() => {
    localStorage.setItem("code_ide_left_panel_width", String(leftPanelWidth));
  }, [leftPanelWidth]);

  useEffect(() => {
    localStorage.setItem("code_ide_bottom_panel_height", String(bottomPanelHeight));
  }, [bottomPanelHeight]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        if (!workspaceRef.current) return;
        const rect = workspaceRef.current.getBoundingClientRect();
        const relativeX = e.clientX - rect.left;
        const newWidthPercent = Math.min(Math.max((relativeX / rect.width) * 100, 15), 85);
        setLeftPanelWidth(newWidthPercent);
      } else if (isDraggingVertical) {
        if (!editorSectionRef.current) return;
        const rect = editorSectionRef.current.getBoundingClientRect();
        const relativeY = rect.bottom - e.clientY;
        const newHeight = Math.min(Math.max(relativeY, 80), rect.height - 80);
        setBottomPanelHeight(newHeight);
      }
    };

    const handleMouseUp = () => {
      if (isDragging) setIsDragging(false);
      if (isDraggingVertical) setIsDraggingVertical(false);
    };

    if (isDragging || isDraggingVertical) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, isDraggingVertical]);

  // AI Prompt input
  const [promptInput, setPromptInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const ideChatScrollRef = useRef<HTMLDivElement>(null);

  const handleSaveView = () => {
    let text = `// File: main.${currentLang.extension}\n// Language: ${currentLang.name}\n\n${code}\n\n/*\n--- AI CHAT CONVERSATION ---\n`;
    messages.forEach((m) => {
      text += `\n[${m.role.toUpperCase()}]\n${m.content}\n`;
    });
    text += `*/`;

    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `code-ide-${currentLang.id}-${Date.now()}.${currentLang.extension}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetLayout = () => {
    setLayoutMode("split");
    setLeftPanelWidth(45);
    setBottomPanelHeight(180);
  };

  const fetchWorkspaceFiles = async () => {
    setIsLoadingWorkspaceFiles(true);
    try {
      const res = await fetch("/api/workspace/files");
      const data = await res.json();
      if (data.files) {
        setWorkspaceFiles(data.files);
      }
    } catch (err) {
      console.error("Failed to load workspace files:", err);
    } finally {
      setIsLoadingWorkspaceFiles(false);
    }
  };

  const fetchFileContent = async (filePath: string) => {
    setIsLoadingFileContent(true);
    setSelectedWorkspaceFilePath(filePath);
    try {
      const res = await fetch(`/api/workspace/file?path=${encodeURIComponent(filePath)}`);
      const data = await res.json();
      if (data.content) {
        setSelectedWorkspaceFileContent(data.content);
      }
    } catch (err) {
      console.error("Failed to load file content:", err);
    } finally {
      setIsLoadingFileContent(false);
    }
  };

  const handleGoToLine = (lineNumber: number) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const textLines = code.split("\n");
    let charIndex = 0;
    for (let i = 0; i < Math.min(lineNumber - 1, textLines.length); i++) {
      charIndex += textLines[i].length + 1;
    }

    textarea.focus();
    textarea.setSelectionRange(charIndex, charIndex + (textLines[lineNumber - 1]?.length || 0));

    const lineHeight = 18;
    textarea.scrollTop = Math.max(0, (lineNumber - 5) * lineHeight);
    setIsFilesPopupOpen(false);
  };

  const parseFunctions = (codeText: string, langId: string) => {
    const lines = codeText.split("\n");
    const list: { name: string; line: number; type: string }[] = [];
    const cleanLang = langId.toLowerCase();
    
    if (cleanLang === "javascript" || cleanLang === "typescript") {
      lines.forEach((line, idx) => {
        let match = line.match(/(?:async\s+)?function\s+([a-zA-Z0-9_$]+)\s*\(/);
        if (match) {
          list.push({ name: match[1], line: idx + 1, type: "function" });
          return;
        }
        match = line.match(/(?:const|let|var)\s+([a-zA-Z0-9_$]+)\s*=\s*(?:async\s*)?\([^)]*\)\s*=>/);
        if (match) {
          list.push({ name: match[1], line: idx + 1, type: "arrow fn" });
          return;
        }
        match = line.match(/class\s+([a-zA-Z0-9_$]+)/);
        if (match) {
          list.push({ name: match[1], line: idx + 1, type: "class" });
        }
      });
    } else if (cleanLang === "python") {
      lines.forEach((line, idx) => {
        let match = line.match(/def\s+([a-zA-Z0-9_$]+)\s*\(/);
        if (match) {
          list.push({ name: match[1], line: idx + 1, type: "def" });
          return;
        }
        match = line.match(/class\s+([a-zA-Z0-9_$]+)/);
        if (match) {
          list.push({ name: match[1], line: idx + 1, type: "class" });
        }
      });
    } else if (cleanLang === "rust") {
      lines.forEach((line, idx) => {
        let match = line.match(/fn\s+([a-zA-Z0-9_$]+)\s*\(/);
        if (match) {
          list.push({ name: match[1], line: idx + 1, type: "fn" });
        }
      });
    } else if (cleanLang === "cpp" || cleanLang === "java") {
      lines.forEach((line, idx) => {
        let match = line.match(/(?:[a-zA-Z0-9_$<>]+)\s+([a-zA-Z0-9_$]+)\s*\([^)]*\)\s*(?:\{|\s*\{)/);
        if (match && !["if", "for", "while", "switch", "catch"].includes(match[1])) {
          list.push({ name: match[1], line: idx + 1, type: cleanLang === "java" ? "method" : "function" });
        }
      });
    } else if (cleanLang === "html") {
      lines.forEach((line, idx) => {
        let match = line.match(/function\s+([a-zA-Z0-9_$]+)\s*\(/);
        if (match) {
          list.push({ name: match[1], line: idx + 1, type: "js fn" });
          return;
        }
        match = line.match(/id=["']([^"']+)["']/);
        if (match) {
          list.push({ name: `#${match[1]}`, line: idx + 1, type: "element" });
        }
      });
    } else if (cleanLang === "sql") {
      lines.forEach((line, idx) => {
        let match = line.match(/CREATE\s+TABLE\s+([a-zA-Z0-9_$]+)/i);
        if (match) {
          list.push({ name: `Table: ${match[1]}`, line: idx + 1, type: "table" });
          return;
        }
        match = line.match(/FROM\s+([a-zA-Z0-9_$]+)/i);
        if (match) {
          list.push({ name: `Query target: ${match[1]}`, line: idx + 1, type: "query" });
        }
      });
    }
    return list;
  };

  useEffect(() => {
    if (isFilesPopupOpen) {
      fetchWorkspaceFiles();
    }
  }, [isFilesPopupOpen]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleLanguageChange = (langId: string) => {
    setSelectedLangId(langId);
    const newLang = LANGUAGES.find((l) => l.id === langId) || LANGUAGES[0];
    setCode(newLang.defaultCode);
    setOutputLog([]);
  };

  const handleRunCode = () => {
    setIsExecuting(true);
    setOutputLog([]);

    if (currentLang.id === "html") {
      setActiveTab("preview");
      setOutputLog(["HTML/CSS live preview updated."]);
      setIsExecuting(false);
      return;
    }

    if (currentLang.id === "javascript" || currentLang.id === "typescript") {
      const logs: string[] = [];
      const customConsole = {
        log: (...args: unknown[]) =>
          logs.push(
            args
              .map((a) => (typeof a === "object" ? JSON.stringify(a, null, 2) : String(a)))
              .join(" ")
          ),
        error: (...args: unknown[]) => logs.push(`[ERROR] ${args.map((a) => String(a)).join(" ")}`),
        warn: (...args: unknown[]) => logs.push(`[WARN] ${args.map((a) => String(a)).join(" ")}`),
        info: (...args: unknown[]) => logs.push(`[INFO] ${args.map((a) => String(a)).join(" ")}`),
      };

      try {
        const runFn = new Function("console", code);
        const result = runFn(customConsole);
        if (result !== undefined) {
          logs.push(`\nReturn Value: ${JSON.stringify(result)}`);
        }
        setOutputLog(logs.length > 0 ? logs : ["Code executed successfully with no console output."]);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        setOutputLog([...logs, `\nExecution Error: ${message}`]);
      } finally {
        setIsExecuting(false);
      }
    } else {
      setOutputLog([
        `Executed in native browser sandbox.`,
        `Tip: Click the "OneCompiler" tab above to run full server-side ${currentLang.name} code online!`,
      ]);
      setIsExecuting(false);
    }
  };

  const handleSendAiPrompt = async (presetPrompt?: string) => {
    const userText = presetPrompt || promptInput.trim();
    if (!userText || isLoading) return;

    if (!presetPrompt) setPromptInput("");

    const systemPrompt = `You are an expert AI software engineer in an integrated Code IDE. 
The user is currently editing a ${currentLang.name} file (main.${currentLang.extension}).
Current code in editor:
\`\`\`${currentLang.id}
${code}
\`\`\`
Instructions:
- Address the user's natural language request.
- When generating modified or new code, include complete, ready-to-run code inside markdown code blocks.
- Provide clear explanations for changes made.`;

    await onSendMessage(userText, systemPrompt);
  };

  const handleApplyCodeFromAi = (extractedCode: string) => {
    setCode(extractedCode);
    setAppliedNotification(true);
    setTimeout(() => setAppliedNotification(false), 2500);
  };

  const handleInsertSnippet = (snippetCode: string) => {
    setCode((prev) => `${prev}\n\n${snippetCode}`);
  };

  // Helper to extract code from latest AI message
  const extractCodeFromMarkdown = (content: string): string | null => {
    const match = content.match(/```(?:\w+)?\n([\s\S]*?)```/);
    if (match && match[1]) {
      return match[1].trim();
    }
    return null;
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCode = () => {
    const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `main.${currentLang.extension}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleOpenPreviewNewTab = () => {
    const blob = new Blob([code], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
  };

  // Calculate Code Stats
  const lineCount = code.split("\n").length;
  const charCount = code.length;
  const wordCount = code.trim() ? code.trim().split(/\s+/).length : 0;
  const estTokens = Math.ceil(charCount / 4);

  const activeProvider = providers.find((p) => p.id === selectedProviderId) || providers[0];

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-100 overflow-hidden">
      {/* Top IDE & Assistant Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2 bg-zinc-900 border-b border-zinc-800">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          {/* Icon-Only Engine Selector */}
          <div className="flex items-center bg-zinc-950 p-1 rounded-xl border-2 border-zinc-800 text-xs shadow-tactile-sm">
            <button
              onClick={() => setEngine("native")}
              title="Native Code Editor"
              className={`p-1.5 rounded-lg transition-all flex items-center justify-center cursor-pointer ${
                engine === "native"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Code2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setEngine("onecompiler")}
              title="OneCompiler Online Sandbox Engine"
              className={`p-1.5 rounded-lg transition-all flex items-center justify-center cursor-pointer ${
                engine === "onecompiler"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Cpu className="w-4 h-4 text-emerald-400" />
            </button>
          </div>

          {/* Language Selector */}
          <select
            value={selectedLangId}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="bg-zinc-800 text-zinc-200 border border-zinc-700/80 rounded-lg text-xs px-2.5 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
          >
            {LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>

          {/* Active AI Provider Selector */}
          <select
            value={selectedProviderId}
            onChange={(e) => onSelectProvider(e.target.value)}
            className="bg-zinc-950 text-indigo-300 border border-indigo-900/60 rounded-lg text-xs px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono max-w-[150px] truncate"
          >
            {providers.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.model})
              </option>
            ))}
          </select>
        </div>

        {/* View Layout Controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setLayoutMode("split")}
            className={`p-1.5 rounded-lg text-xs font-medium flex items-center gap-1 ${
              layoutMode === "split"
                ? "bg-indigo-600 text-white font-semibold"
                : "bg-zinc-800 text-zinc-400 hover:text-zinc-200"
            }`}
            title="Split AI Left & Editor Right"
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline text-[11px]">Split View</span>
          </button>
          <button
            onClick={() => setLayoutMode("chat")}
            className={`p-1.5 rounded-lg text-xs font-medium flex items-center gap-1 ${
              layoutMode === "chat"
                ? "bg-indigo-600 text-white font-semibold"
                : "bg-zinc-800 text-zinc-400 hover:text-zinc-200"
            }`}
            title="AI Panel Only"
          >
            <Bot className="w-3.5 h-3.5" />
            <span className="hidden sm:inline text-[11px]">AI Panel</span>
          </button>
          <button
            onClick={() => setLayoutMode("editor")}
            className={`p-1.5 rounded-lg text-xs font-medium flex items-center gap-1 ${
              layoutMode === "editor"
                ? "bg-indigo-600 text-white font-semibold"
                : "bg-zinc-800 text-zinc-400 hover:text-zinc-200"
            }`}
            title="Code Editor Only"
          >
            <FileCode className="w-3.5 h-3.5" />
            <span className="hidden sm:inline text-[11px]">Editor</span>
          </button>

          {/* Quick Actions Dropdown */}
          <QuickActions
            onSaveView={handleSaveView}
            onResetLayout={handleResetLayout}
          />
        </div>
      </div>

      {/* Main Combined Workspace */}
      {engine === "onecompiler" ? (
        /* Embedded OneCompiler Sandbox */
        <div className="flex-1 w-full h-full bg-zinc-950 relative flex flex-col">
          <div className="bg-zinc-900/90 px-3 py-1.5 border-b border-zinc-800 text-[11px] text-zinc-400 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-mono">
              <Cpu className="w-3.5 h-3.5 text-emerald-400" /> OneCompiler Online Sandbox ({currentLang.name})
            </span>
            <a
              href={`https://onecompiler.com/${currentLang.oneCompilerId}`}
              target="_blank"
              rel="noreferrer"
              className="hover:text-indigo-300 flex items-center gap-1 underline text-[10px]"
            >
              Open on OneCompiler <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>
          <iframe
            src={`https://onecompiler.com/embed/${currentLang.oneCompilerId}?codeChangeEvent=true&theme=dark`}
            title={`OneCompiler - ${currentLang.name}`}
            className="w-full flex-1 border-0 bg-zinc-950"
            allow="clipboard-write"
          />
        </div>
      ) : (
        /* Split View: LEFT = AI Assistant Panel, RIGHT = Code Editor with Resizable Divider */
        <div
          ref={workspaceRef}
          className={`flex-1 flex flex-row divide-x divide-zinc-800 overflow-hidden relative select-none ${
            isDragging ? "cursor-col-resize" : ""
          }`}
        >
          {/* LEFT: AI Assistant Panel */}
          {(layoutMode === "split" || layoutMode === "chat") && (
            <div
              style={{
                width: layoutMode === "split" ? `${leftPanelWidth}%` : "100%",
                minWidth: layoutMode === "split" ? "240px" : undefined,
              }}
              className="flex flex-col h-full bg-zinc-950 overflow-hidden shrink-0"
            >
              {/* AI Assistant Header & Quick Presets */}
              <div className="p-2.5 bg-zinc-900/80 border-b border-zinc-800 space-y-2">
                {/* AI Preset Prompt Chips */}
                <div className="flex flex-wrap items-center gap-1.5 pb-1">
                  <button
                    onClick={() => handleSendAiPrompt(`Explain this ${currentLang.name} code line by line`)}
                    className="text-[10px] bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-2.5 py-1 rounded-md whitespace-nowrap transition-colors flex items-center gap-1 shrink-0"
                  >
                    <Sparkles className="w-2.5 h-2.5 text-indigo-400" /> Explain
                  </button>
                  <button
                    onClick={() =>
                      handleSendAiPrompt(
                        `Review and refactor this ${currentLang.name} code for cleanliness, speed, and safety.`
                      )
                    }
                    className="text-[10px] bg-zinc-800 hover:bg-zinc-700 text-emerald-300 px-2.5 py-1 rounded-md whitespace-nowrap transition-colors flex items-center gap-1 shrink-0"
                  >
                    <Wand2 className="w-2.5 h-2.5 text-emerald-400" /> Refactor
                  </button>
                  <button
                    onClick={() => handleSendAiPrompt(`Optimize this ${currentLang.name} code for maximum execution speed and low memory utilization.`)}
                    className="text-[10px] bg-zinc-800 hover:bg-zinc-700 text-purple-300 px-2.5 py-1 rounded-md whitespace-nowrap transition-colors flex items-center gap-1 shrink-0"
                  >
                    <Cpu className="w-2.5 h-2.5 text-purple-400" /> Optimize
                  </button>
                  <button
                    onClick={() => handleSendAiPrompt(`Scan this code for security vulnerabilities and bugs.`)}
                    className="text-[10px] bg-zinc-800 hover:bg-zinc-700 text-rose-300 px-2.5 py-1 rounded-md whitespace-nowrap transition-colors flex items-center gap-1 shrink-0"
                  >
                    <ShieldAlert className="w-2.5 h-2.5 text-rose-400" /> Security Audit
                  </button>
                  <button
                    onClick={() => handleSendAiPrompt(`Locate logic errors, syntax mistakes, or performance bottlenecks in this ${currentLang.name} code.`)}
                    className="text-[10px] bg-zinc-800 hover:bg-zinc-700 text-red-300 px-2.5 py-1 rounded-md whitespace-nowrap transition-colors flex items-center gap-1 shrink-0"
                  >
                    <Activity className="w-2.5 h-2.5 text-red-400" /> Find Bugs
                  </button>
                  <button
                    onClick={() => handleSendAiPrompt(`Add JSDoc or clear comments explaining key logic.`)}
                    className="text-[10px] bg-zinc-800 hover:bg-zinc-700 text-amber-300 px-2.5 py-1 rounded-md whitespace-nowrap transition-colors flex items-center gap-1 shrink-0"
                  >
                    <FileText className="w-2.5 h-2.5 text-amber-400" /> Add Docs
                  </button>
                  <button
                    onClick={() => handleSendAiPrompt(`Generate a set of realistic mock data or test payloads appropriate for testing this ${currentLang.name} code.`)}
                    className="text-[10px] bg-zinc-800 hover:bg-zinc-700 text-blue-300 px-2.5 py-1 rounded-md whitespace-nowrap transition-colors flex items-center gap-1 shrink-0"
                  >
                    <Layers className="w-2.5 h-2.5 text-blue-400" /> Mock Data
                  </button>
                  <button
                    onClick={() => handleSendAiPrompt(`Add comprehensive test cases for this file.`)}
                    className="text-[10px] bg-zinc-800 hover:bg-zinc-700 text-cyan-300 px-2.5 py-1 rounded-md whitespace-nowrap transition-colors flex items-center gap-1 shrink-0"
                  >
                    <CheckCircle2 className="w-2.5 h-2.5 text-cyan-400" /> Tests
                  </button>
                </div>
              </div>

              {/* Chat Thread */}
              <div ref={ideChatScrollRef} className="flex-1 overflow-y-auto p-3 space-y-3 bg-tactile-pattern dark relative">
                {messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center p-4">
                    <div className="w-12 h-12 rounded-2xl bg-zinc-900 border-2 border-zinc-950 shadow-tactile flex items-center justify-center mb-2 text-indigo-400">
                      <Bot className="w-6 h-6" />
                    </div>
                    <p className="text-xs font-space-mono font-bold uppercase tracking-wider text-zinc-200 mb-1">
                      AI Code Copilot
                    </p>
                    <p className="text-[11px] text-zinc-400 max-w-xs font-sans">
                      Ask AI to edit, refactor, debug, or write new {currentLang.name} code. Generated snippets can be inserted with one click!
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const extractedCode =
                      msg.role === "assistant" ? extractCodeFromMarkdown(msg.content) : null;

                    return (
                      <div key={msg.id} className="space-y-1.5">
                        <ChatMessage message={msg} showTimestamps={showTimestamps} />
                        {extractedCode && (
                          <div className="pl-8">
                            <button
                              onClick={() => handleApplyCodeFromAi(extractedCode)}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-space-mono font-bold uppercase tracking-wider border-2 border-zinc-950 shadow-tactile-sm transition-all"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Apply Code To Editor</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}

                {isLoading && (
                  <div className="flex items-center gap-2 text-xs font-space-mono text-indigo-300 bg-zinc-900 border-2 border-zinc-950 shadow-tactile px-3 py-2 rounded-xl w-fit my-2 animate-pulse">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                    <span>AI generating code...</span>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <ScrollToTopButton containerRef={ideChatScrollRef} />

              {/* AI Natural Language Input & Context Usage Bar */}
              <div className="p-2.5 bg-zinc-900 border-t-2 border-zinc-950 space-y-1.5">
                <ContextProgressBar messages={messages} currentInputText={promptInput} />
                <div className="flex items-end gap-2 bg-zinc-950 border-2 border-zinc-800 focus-within:border-indigo-500 rounded-xl p-2 transition-all shadow-tactile-sm">
                  <textarea
                    value={promptInput}
                    onChange={(e) => setPromptInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendAiPrompt();
                      }
                    }}
                    placeholder={`Ask AI to edit or write ${currentLang.name} code...`}
                    rows={2}
                    className="flex-1 bg-transparent border-0 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none resize-none min-h-[36px] max-h-28 font-sans"
                  />
                  <button
                    onClick={() => handleSendAiPrompt()}
                    disabled={!promptInput.trim() || isLoading}
                    className="p-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-lg border-2 border-zinc-950 shadow-tactile-sm transition-all shrink-0 flex items-center justify-center"
                  >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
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
            </div>
          )}

          {/* Draggable Resizable Divider Handle */}
          {layoutMode === "split" && (
            <div
              onMouseDown={handleMouseDown}
              className="flex w-2 bg-zinc-900 hover:bg-indigo-600/80 cursor-col-resize transition-colors items-center justify-center border-x border-zinc-800/80 group shrink-0 relative z-10"
              title="Drag to resize panels"
            >
              <div className="flex flex-col items-center justify-center text-zinc-500 group-hover:text-white">
                <GripVertical className="w-3.5 h-3.5" />
              </div>

              {/* Quick Shrink/Expand Panel Buttons on Hover */}
              <div className="absolute top-2 flex flex-col gap-1 bg-zinc-900 border border-zinc-700/80 p-1 rounded shadow-xl opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => setLeftPanelWidth(25)}
                  title="Shrink AI Panel (25%)"
                  className="p-1 text-[10px] hover:bg-zinc-800 text-zinc-300 rounded flex items-center justify-center"
                >
                  <ChevronLeft className="w-3 h-3 text-indigo-400" />
                </button>
                <button
                  onClick={() => setLeftPanelWidth(50)}
                  title="Equal Split (50%)"
                  className="p-1 text-[10px] hover:bg-zinc-800 text-zinc-300 rounded font-mono font-bold text-center"
                >
                  ½
                </button>
                <button
                  onClick={() => setLeftPanelWidth(70)}
                  title="Expand AI Panel (70%)"
                  className="p-1 text-[10px] hover:bg-zinc-800 text-zinc-300 rounded flex items-center justify-center"
                >
                  <ChevronRight className="w-3 h-3 text-indigo-400" />
                </button>
              </div>
            </div>
          )}

          {/* RIGHT: Code Editor & Execution Output */}
          {(layoutMode === "split" || layoutMode === "editor") && (
            <div
              style={{
                width: layoutMode === "split" ? `calc(${100 - leftPanelWidth}% - 8px)` : "100%",
                minWidth: layoutMode === "split" ? "280px" : undefined,
              }}
              className="flex flex-col h-full bg-zinc-950 overflow-hidden flex-1 shrink-0"
            >
              {/* Editor Top Toolbar */}
              <div className="flex items-center justify-between px-3 py-1.5 bg-zinc-900/80 border-b border-zinc-800 text-[11px] text-zinc-400">
                <div className="flex items-center gap-2 font-mono min-w-0">
                  <span className="text-zinc-200 font-semibold truncate">
                    main.{currentLang.extension}
                  </span>
                  {appliedNotification && (
                    <span className="text-[10px] text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800/60 flex items-center gap-1 animate-pulse shrink-0">
                      <CheckCircle2 className="w-3 h-3" /> Code Applied!
                    </span>
                  )}
                  <button
                    onClick={() => {
                      setPopupTab("functions");
                      setIsFilesPopupOpen(true);
                    }}
                    title="View Workspace Files & Code Functions Outline"
                    className="flex items-center justify-center bg-zinc-850 hover:bg-zinc-800 text-zinc-300 hover:text-zinc-100 rounded-lg border-2 border-zinc-950 shadow-tactile-sm transition-all ml-2 cursor-pointer h-7 w-7 shrink-0"
                  >
                    <Folder className="w-4 h-4 text-indigo-400" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {/* Insert Snippet Dropdown */}
                  {currentLang.snippets && currentLang.snippets.length > 0 && (
                    <select
                      onChange={(e) => {
                        if (e.target.value) {
                          handleInsertSnippet(e.target.value);
                          e.target.value = "";
                        }
                      }}
                      className="bg-zinc-800 text-zinc-300 border border-zinc-700 rounded text-[11px] px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="">+ Insert Snippet</option>
                      {currentLang.snippets.map((s, idx) => (
                        <option key={idx} value={s.code}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  )}

                  <button
                    onClick={() => setCode(currentLang.defaultCode)}
                    title="Reset Code to Starter Template"
                    className="p-1 hover:text-zinc-100 hover:bg-zinc-800 rounded transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={handleCopyCode}
                    title="Copy Code"
                    className="p-1 hover:text-zinc-100 hover:bg-zinc-800 rounded transition-colors"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    onClick={handleDownloadCode}
                    title="Download File"
                    className="p-1 hover:text-zinc-100 hover:bg-zinc-800 rounded transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={handleRunCode}
                    disabled={isExecuting}
                    className="flex items-center gap-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-medium text-[11px] shadow-sm ml-1 transition-colors"
                  >
                    <Play className="w-3 h-3 fill-current" /> Run
                  </button>
                </div>
              </div>

              {/* Code Textarea & Terminal Split */}
              <div ref={editorSectionRef} className="flex-1 flex flex-col min-h-0 overflow-hidden">
                {/* Code Textarea */}
                <div className="flex-1 flex overflow-hidden font-mono text-xs bg-zinc-950">
                  <div className="w-9 bg-zinc-900/60 border-r border-zinc-800/80 py-3 text-right pr-2 text-zinc-600 select-none font-mono text-[11px] leading-relaxed">
                    {code.split("\n").map((_, i) => (
                      <div key={i}>{i + 1}</div>
                    ))}
                  </div>
                  <textarea
                    ref={textareaRef}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    spellCheck={false}
                    className="flex-1 bg-transparent p-3 text-zinc-100 font-mono text-xs leading-relaxed focus:outline-none resize-none border-0 overflow-auto whitespace-pre"
                  />
                </div>

                {/* Editor Bottom Stats Bar */}
                <div className="px-3 py-1 bg-zinc-900/90 border-t border-zinc-800 text-[10px] text-zinc-400 flex items-center justify-between font-mono">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Hash className="w-3 h-3 text-indigo-400" /> Lines: {lineCount}
                    </span>
                    <span>Words: {wordCount}</span>
                    <span>Chars: {charCount}</span>
                  </div>
                  <div className="flex items-center gap-2 text-zinc-500">
                    <span className="flex items-center gap-1">
                      <Activity className="w-3 h-3 text-emerald-400" /> Est. Tokens: ~{estTokens}
                    </span>
                  </div>
                </div>

                {/* Vertical Resizer Handle for Bottom Panel */}
                <div
                  onMouseDown={handleVerticalMouseDown}
                  className="h-1.5 bg-zinc-900 hover:bg-indigo-600/80 cursor-row-resize transition-colors flex items-center justify-center border-t border-zinc-800/80 group shrink-0 relative z-10"
                  title="Drag up/down to resize output panel"
                >
                  <div className="w-8 h-0.5 bg-zinc-700 group-hover:bg-white rounded-full transition-colors" />
                </div>

                {/* Terminal / Live Preview Pane with Dynamic Resizable Height */}
                <div
                  style={{ height: `${bottomPanelHeight}px` }}
                  className="border-t border-zinc-800 flex flex-col bg-zinc-950 shrink-0"
                >
                  <div className="flex items-center justify-between px-3 py-1 bg-zinc-900/80 text-[11px]">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setActiveTab("console")}
                        className={`px-2 py-0.5 rounded font-medium flex items-center gap-1 cursor-pointer ${
                          activeTab === "console"
                            ? "bg-zinc-800 text-indigo-300 font-bold"
                            : "text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        <Terminal className="w-3 h-3" /> Console Output
                      </button>
                      {currentLang.id === "html" && (
                        <button
                          onClick={() => setActiveTab("preview")}
                          className={`px-2 py-0.5 rounded font-medium flex items-center gap-1 cursor-pointer ${
                            activeTab === "preview"
                              ? "bg-zinc-800 text-emerald-300 font-bold"
                              : "text-zinc-400 hover:text-zinc-200"
                          }`}
                        >
                          <Eye className="w-3 h-3" /> Web Live Preview
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {activeTab === "preview" && currentLang.id === "html" && (
                        <button
                          onClick={handleOpenPreviewNewTab}
                          title="Open Live Web Preview in a New Browser Tab"
                          className="flex items-center gap-1 text-[10px] font-space-mono font-bold text-indigo-300 hover:text-white bg-indigo-950 hover:bg-indigo-900 border border-indigo-800 px-2 py-0.5 rounded transition-all cursor-pointer"
                        >
                          <ExternalLink className="w-3 h-3 text-indigo-400" />
                          <span>Open in New Tab</span>
                        </button>
                      )}
                      {activeTab === "console" && (
                        <button
                          onClick={() => setOutputLog([])}
                          title="Clear Console Output"
                          className="p-0.5 text-zinc-400 hover:text-rose-400 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 overflow-auto p-2.5 font-mono text-xs bg-zinc-950">
                    {activeTab === "preview" && currentLang.id === "html" ? (
                      <iframe
                        srcDoc={code}
                        title="HTML Preview"
                        className="w-full h-full border border-zinc-800 rounded bg-white"
                        sandbox="allow-scripts"
                      />
                    ) : (
                      <div className="space-y-1 text-zinc-300 font-mono text-xs leading-relaxed">
                        {outputLog.length === 0 ? (
                          <div className="text-zinc-600 italic py-2 text-center text-[11px]">
                            Click <span className="text-emerald-400 font-semibold">▶ Run</span> to execute code.
                          </div>
                        ) : (
                          outputLog.map((line, idx) => (
                            <pre key={idx} className="whitespace-pre-wrap break-words text-zinc-200">
                              {line}
                            </pre>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Workspace Files & Code Outline Modal */}
      {isFilesPopupOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-[100] flex items-center justify-center p-3 sm:p-4" onClick={() => setIsFilesPopupOpen(false)}>
          <div 
            className="bg-zinc-900 border-2 border-zinc-800 rounded-2xl w-full max-w-2xl h-[520px] max-h-[85vh] sm:max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-message-appear font-sans text-zinc-100"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-zinc-950 border-b border-zinc-800 shrink-0">
              <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-indigo-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-zinc-100">
                  Workspace Files & Code Outline
                </h3>
              </div>
              <button 
                onClick={() => setIsFilesPopupOpen(false)}
                className="text-zinc-400 hover:text-zinc-200 text-sm font-bold font-mono p-1 rounded hover:bg-zinc-850 transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Modal Tab Headers */}
            <div className="flex flex-wrap border-b border-zinc-800 bg-zinc-950/40 p-1 shrink-0 gap-1">
              <button
                onClick={() => setPopupTab("functions")}
                className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider font-mono rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  popupTab === "functions"
                    ? "bg-indigo-600 text-white shadow-md font-semibold"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
                }`}
              >
                <Braces className="w-3.5 h-3.5" />
                Code Outline ({parseFunctions(code, currentLang.id).length})
              </button>
              <button
                onClick={() => setPopupTab("files")}
                className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider font-mono rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  popupTab === "files"
                    ? "bg-indigo-600 text-white shadow-md font-semibold"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
                }`}
              >
                <Folder className="w-3.5 h-3.5" />
                Workspace Files ({workspaceFiles.length})
              </button>
            </div>

            {/* Tab Contents */}
            <div className="flex-1 overflow-hidden flex flex-row min-h-0">
              {popupTab === "functions" ? (
                /* Outline tab */
                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                  <div className="text-[11px] text-zinc-400 mb-3 font-mono">
                    Detected functions and structure blocks inside <span className="text-indigo-400 font-bold">main.{currentLang.extension}</span>:
                  </div>
                  {parseFunctions(code, currentLang.id).length === 0 ? (
                    <div className="text-center py-16 text-zinc-500 text-xs italic font-mono bg-zinc-950/30 rounded-xl border border-zinc-800 border-dashed">
                      No recognized functions, classes or blocks found in current code.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {parseFunctions(code, currentLang.id).map((item, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleGoToLine(item.line)}
                          className="flex items-center justify-between p-3 bg-zinc-950 hover:bg-zinc-800 border-2 border-zinc-950 hover:border-indigo-600/50 rounded-xl transition-all text-left group cursor-pointer"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-[9px] px-1.5 py-0.5 rounded font-bold font-mono bg-zinc-900 text-indigo-400 uppercase tracking-tight border border-zinc-800 group-hover:bg-indigo-950/50">
                              {item.type}
                            </span>
                            <span className="text-xs font-mono text-zinc-200 group-hover:text-white truncate font-semibold">
                              {item.name}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono text-zinc-500 bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800 group-hover:text-indigo-300">
                            Line {item.line}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                /* Workspace Files View tab */
                <div className="flex-1 flex flex-col sm:flex-row overflow-hidden min-h-0">
                  {/* Left sidebar: files list */}
                  <div className="w-full sm:w-56 border-b sm:border-b-0 sm:border-r border-zinc-800 p-2 bg-zinc-950/30 flex flex-row sm:flex-col gap-1 shrink-0 overflow-x-auto sm:overflow-x-hidden sm:overflow-y-auto max-h-[72px] sm:max-h-none items-center sm:items-stretch">
                    <div className="px-2 py-1 text-[10px] font-bold text-zinc-500 uppercase tracking-wider font-mono hidden sm:block">
                      Project Files
                    </div>
                    {isLoadingWorkspaceFiles ? (
                      <div className="flex items-center gap-2 text-xs text-zinc-500 p-2">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                        <span className="hidden sm:inline">Scanning...</span>
                      </div>
                    ) : (
                      <div className="flex flex-row sm:flex-col gap-1 w-auto sm:w-full items-center sm:items-stretch">
                        {workspaceFiles.map((file, idx) => {
                          const isSelected = selectedWorkspaceFilePath === file.path;
                          return (
                            <button
                              key={idx}
                              onClick={() => {
                                if (!file.isDir) {
                                  fetchFileContent(file.path);
                                }
                              }}
                              disabled={file.isDir}
                              className={`flex items-center gap-2 px-2.5 py-1.5 sm:py-2 rounded-lg text-left text-xs transition-all shrink-0 sm:w-full ${
                                file.isDir
                                  ? "text-indigo-400 font-semibold cursor-default select-none border border-transparent sm:mt-2 first:mt-0"
                                  : isSelected
                                  ? "bg-indigo-600/15 text-indigo-300 border border-indigo-500/30 font-semibold shadow-tactile-sm"
                                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border border-transparent cursor-pointer"
                              }`}
                            >
                              {file.isDir ? (
                                <Folder className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                              ) : (
                                <FileText className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                              )}
                              <span className="truncate max-w-[120px] sm:max-w-none font-mono">{file.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Right display: content viewer & load button */}
                  <div className="flex-1 flex flex-col overflow-hidden bg-zinc-950/60 p-3 min-h-0">
                    {selectedWorkspaceFilePath ? (
                      <div className="flex-1 flex flex-col overflow-hidden min-h-0">
                        <div className="flex items-center justify-between pb-2 border-b border-zinc-800 mb-2 shrink-0">
                          <span className="text-[10px] font-mono text-zinc-400 truncate max-w-[120px] sm:max-w-xs font-semibold">
                            {selectedWorkspaceFilePath}
                          </span>
                          <button
                            onClick={() => {
                              if (selectedWorkspaceFileContent) {
                                setCode(selectedWorkspaceFileContent);
                                setAppliedNotification(true);
                                setIsFilesPopupOpen(false);
                                setTimeout(() => setAppliedNotification(false), 2500);
                              }
                            }}
                            className="text-[10px] bg-emerald-600 hover:bg-emerald-500 hover:text-white font-sans font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg border-2 border-zinc-950 shadow-tactile transition-all shrink-0 cursor-pointer"
                            title="Load code of this file into the editor"
                          >
                            Load Into Editor
                          </button>
                        </div>
                        {isLoadingFileContent ? (
                          <div className="flex-1 flex items-center justify-center">
                            <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
                          </div>
                        ) : (
                          <pre className="flex-1 overflow-auto bg-zinc-950 p-3 rounded-xl border border-zinc-850 font-mono text-[10px] leading-relaxed text-zinc-300 whitespace-pre">
                            {selectedWorkspaceFileContent || "// Empty file"}
                          </pre>
                        )}
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center text-center p-6 border border-dashed border-zinc-800/85 rounded-xl">
                        <FileCode className="w-8 h-8 text-zinc-700 mb-2" />
                        <p className="text-xs text-zinc-500 font-sans leading-relaxed">
                          Select a project file from the directory explorer to view its contents, or click <strong className="text-zinc-400">Load Into Editor</strong> to test/edit any source file.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
