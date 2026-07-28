import { Provider, Message, AppSettings } from "../types";

const PROVIDERS_KEY = "ai_providers_v2";
const CHAT_HISTORY_KEY = "chat_history_v2";
const SETTINGS_KEY = "ai_app_settings_v1";

export const DEFAULT_SETTINGS: AppSettings = {
  showTimestamps: true,
  enterToSend: true,
  temperature: 0.7,
  systemPrompt: "You are a helpful, precise AI assistant.",
  enableStreaming: true,
};

export function loadSettings(): AppSettings {
  try {
    const data = localStorage.getItem(SETTINGS_KEY);
    return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
  } catch (e) {
    console.error("Error loading settings from localStorage", e);
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error("Error saving settings to localStorage", e);
  }
}


export const DEFAULT_PROVIDERS: Provider[] = [
  {
    id: "gemini-default",
    name: "Google Gemini",
    apiKey: "",
    baseUrl: "https://generativelanguage.googleapis.com",
    model: "gemini-3.6-flash",
    isBuiltInGemini: true,
  },
  {
    id: "groq-preset",
    name: "Groq (OpenAI Compatible)",
    apiKey: "",
    baseUrl: "https://api.groq.com/openai/v1",
    model: "llama-3.3-70b-versatile",
  },
  {
    id: "ollama-local",
    name: "Local Ollama",
    apiKey: "",
    baseUrl: "http://localhost:11434/v1",
    model: "llama3.2",
  },
];

export function loadProviders(): Provider[] {
  try {
    const data = localStorage.getItem(PROVIDERS_KEY);
    if (!data) {
      saveProviders(DEFAULT_PROVIDERS);
      return DEFAULT_PROVIDERS;
    }
    let parsed: Provider[] = JSON.parse(data);
    if (Array.isArray(parsed) && parsed.length > 0) {
      // Migrate any deprecated gemini models
      parsed = parsed.map((p) => {
        if (p.isBuiltInGemini || p.model?.includes("gemini-2.") || p.model?.includes("gemini-1.")) {
          return { ...p, model: "gemini-3.6-flash" };
        }
        return p;
      });
      saveProviders(parsed);
      return parsed;
    }
    saveProviders(DEFAULT_PROVIDERS);
    return DEFAULT_PROVIDERS;
  } catch (e) {
    console.error("Error loading providers from localStorage", e);
    return DEFAULT_PROVIDERS;
  }
}

export function saveProviders(providers: Provider[]): void {
  try {
    localStorage.setItem(PROVIDERS_KEY, JSON.stringify(providers));
  } catch (e) {
    console.error("Error saving providers to localStorage", e);
  }
}

export function loadChatHistory(mode: string): Message[] {
  try {
    const data = localStorage.getItem(`${CHAT_HISTORY_KEY}_${mode}`);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Error loading chat history", e);
    return [];
  }
}

export function saveChatHistory(mode: string, messages: Message[]): void {
  try {
    localStorage.setItem(`${CHAT_HISTORY_KEY}_${mode}`, JSON.stringify(messages));
  } catch (e) {
    console.error("Error saving chat history", e);
  }
}

export function clearChatHistory(mode: string): void {
  try {
    localStorage.removeItem(`${CHAT_HISTORY_KEY}_${mode}`);
  } catch (e) {
    console.error("Error clearing chat history", e);
  }
}
