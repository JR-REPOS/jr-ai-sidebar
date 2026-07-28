export type ChatMode = "chat" | "ide" | "multi" | "compare";

export interface Provider {
  id: string;
  name: string;
  apiKey: string;
  baseUrl: string;
  model: string; // Active/default model
  availableModels?: string[]; // Multiple saved/selectable models for this provider
  isBuiltInGemini?: boolean;
}

export interface SelectedModelTarget {
  providerId: string;
  providerName: string;
  modelName: string;
}

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface AppSettings {
  showTimestamps: boolean;
  theme?: "charcoal" | "obsidian" | "cyber" | "slate" | "midnight" | "pitch" | "onyx";
  fontSize?: "compact" | "normal" | "spacious";
  maxContextTokens?: number; // e.g., 128000
  enterToSend?: boolean;     // Enable Enter to send message, Shift+Enter for newline
  temperature?: number;      // Default generation temperature (0.0 - 2.0)
  systemPrompt?: string;     // Global default system instruction template
  enableStreaming?: boolean; // Stream responses chunk-by-chunk when supported
}

export interface Message {
  id: string;
  role: "user" | "assistant" | "system" | "ai";
  content: string;
  timestamp: number;
  modelTag?: string;
  providerId?: string;
  tokenUsage?: TokenUsage;
}

export interface CompareHistory {
  messagesA: Message[];
  messagesB: Message[];
}



