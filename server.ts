import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Helper for Gemini AI client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing.");
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Chat completions endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { provider, messages, systemPrompt } = req.body;

    if (!provider) {
      return res.status(400).json({ error: "Provider configuration is required." });
    }

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required." });
    }

    // Handle Built-in Gemini Provider
    if (provider.isBuiltInGemini || provider.id === "gemini-default" || provider.type === "gemini") {
      try {
        const ai = getGeminiClient();
        let modelName = provider.model || "gemini-3.6-flash";
        if (modelName.includes("gemini-2.") || modelName.includes("gemini-1.")) {
          modelName = "gemini-3.6-flash";
        }

        // Convert messages format for Gemini
        const formattedContents = messages.map((m: { role: string; content: string }) => {
          const role = m.role === "assistant" ? "model" : m.role === "system" ? "user" : m.role;
          return {
            role,
            parts: [{ text: m.content }],
          };
        });

        const config: Record<string, unknown> = {};
        if (systemPrompt) {
          config.systemInstruction = systemPrompt;
        }

        const response = await ai.models.generateContent({
          model: modelName,
          contents: formattedContents,
          config,
        });

        const replyText = response.text || "No text content returned from Gemini.";
        const usageMeta = response.usageMetadata;
        const promptTokens = usageMeta?.promptTokenCount || Math.ceil(JSON.stringify(messages).length / 4);
        const completionTokens = usageMeta?.candidatesTokenCount || Math.ceil(replyText.length / 4);
        const totalTokens = usageMeta?.totalTokenCount || (promptTokens + completionTokens);

        return res.json({
          content: replyText,
          usage: {
            promptTokens,
            completionTokens,
            totalTokens,
          },
        });
      } catch (geminiError: unknown) {
        const errMessage = geminiError instanceof Error ? geminiError.message : String(geminiError);
        console.error("Gemini API Error:", errMessage);
        return res.status(500).json({ error: `Gemini API Error: ${errMessage}` });
      }
    }

    // Handle OpenAI-Compatible Proxy Request
    const baseUrl = (provider.baseUrl || "https://api.openai.com/v1").replace(/\/$/, "");
    const targetUrl = `${baseUrl}/chat/completions`;

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (provider.apiKey) {
      headers["Authorization"] = `Bearer ${provider.apiKey}`;
    }

    const payloadMessages = [...messages];
    if (systemPrompt) {
      payloadMessages.unshift({ role: "system", content: systemPrompt });
    }

    const proxyRes = await fetch(targetUrl, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: provider.model || "gpt-4o-mini",
        messages: payloadMessages,
        temperature: 0.7,
      }),
    });

    if (!proxyRes.ok) {
      const errText = await proxyRes.text().catch(() => "");
      return res.status(proxyRes.status).json({
        error: `Provider API Error (${proxyRes.status} ${proxyRes.statusText}): ${errText.slice(0, 200)}`,
      });
    }

    const data = await proxyRes.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      return res.status(500).json({ error: "Empty or invalid response from AI provider." });
    }

    const apiUsage = data.usage || {};
    const promptTokens = apiUsage.prompt_tokens || Math.ceil(JSON.stringify(payloadMessages).length / 4);
    const completionTokens = apiUsage.completion_tokens || Math.ceil(content.length / 4);
    const totalTokens = apiUsage.total_tokens || (promptTokens + completionTokens);

    return res.json({
      content,
      usage: {
        promptTokens,
        completionTokens,
        totalTokens,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Chat Proxy Error:", message);
    return res.status(500).json({ error: message });
  }
});

// Fetch available models from provider
app.post("/api/models", async (req, res) => {
  try {
    const { baseUrl, apiKey, isBuiltInGemini } = req.body;

    if (isBuiltInGemini) {
      return res.json({
        models: [
          "gemini-3.6-flash",
          "gemini-3.1-pro-preview",
          "gemini-3.1-flash-lite",
          "gemini-flash-latest",
        ],
      });
    }

    if (!baseUrl) {
      return res.status(400).json({ error: "Base URL is required." });
    }

    const cleanUrl = baseUrl.replace(/\/$/, "");
    const targetUrl = `${cleanUrl}/models`;

    const headers: Record<string, string> = {};
    if (apiKey) {
      headers["Authorization"] = `Bearer ${apiKey}`;
    }

    const fetchRes = await fetch(targetUrl, { headers });
    if (!fetchRes.ok) {
      const errText = await fetchRes.text().catch(() => "");
      return res.status(fetchRes.status).json({
        error: `Failed to fetch models (${fetchRes.status}): ${errText.slice(0, 150)}`,
      });
    }

    const data = await fetchRes.json();
    const rawModels = data.data || data.models || [];
    const models = rawModels
      .map((m: { id?: string; name?: string }) => m.id || m.name)
      .filter(Boolean);

    return res.json({ models });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return res.status(500).json({ error: message });
  }
});

// Check URL validity and reachability
app.post("/api/check-url", async (req, res) => {
  try {
    const { baseUrl, apiKey, isBuiltInGemini } = req.body;
    if (isBuiltInGemini) {
      return res.json({
        valid: true,
        reachable: true,
        message: "Gemini built-in endpoint is valid and active.",
        status: 200
      });
    }

    if (!baseUrl) {
      return res.status(400).json({ error: "Base URL is required." });
    }

    let url: URL;
    try {
      url = new URL(baseUrl);
    } catch {
      return res.json({
        valid: false,
        reachable: false,
        message: "Invalid URL syntax. Please ensure it starts with http:// or https://"
      });
    }

    // Try fetching with a 4-second timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    try {
      const headers: Record<string, string> = {};
      if (apiKey) {
        headers["Authorization"] = `Bearer ${apiKey}`;
      }

      // Try checking models or base URL directly
      const modelsUrl = `${url.toString().replace(/\/$/, "")}/models`;
      const resCheck = await fetch(modelsUrl, {
        method: "GET",
        headers,
        signal: controller.signal
      }).catch(async () => {
        return await fetch(url.toString(), {
          method: "GET",
          headers,
          signal: controller.signal
        });
      });

      clearTimeout(timeoutId);

      return res.json({
        valid: true,
        reachable: true,
        status: resCheck.status,
        statusText: resCheck.statusText,
        message: `Endpoint responds with status ${resCheck.status} (${resCheck.statusText || "OK"}).`
      });
    } catch (fetchErr: any) {
      clearTimeout(timeoutId);
      const isTimeout = fetchErr.name === "AbortError";
      return res.json({
        valid: true,
        reachable: false,
        message: isTimeout 
          ? "Connection timed out (no response after 4 seconds). Verify server or local network settings."
          : `Failed to connect: ${fetchErr.message || String(fetchErr)}`
      });
    }
  } catch (err: any) {
    return res.status(500).json({ error: err.message || String(err) });
  }
});

// Get list of project files for the code browser
app.get("/api/workspace/files", async (req, res) => {
  try {
    const srcDir = path.join(process.cwd(), "src");
    const filesList: { name: string; path: string; isDir: boolean }[] = [];

    async function walkDir(currentPath: string, relativeDir: string = "") {
      const entries = await fs.promises.readdir(currentPath, { withFileTypes: true });
      for (const entry of entries) {
        const relPath = path.join(relativeDir, entry.name);
        const fullPath = path.join(currentPath, entry.name);
        
        // Exclude node_modules, dist, .git, etc.
        if (["node_modules", "dist", ".git", "assets", "bun.lock"].includes(entry.name)) {
          continue;
        }

        if (entry.isDirectory()) {
          filesList.push({
            name: entry.name,
            path: relPath,
            isDir: true,
          });
          await walkDir(fullPath, relPath);
        } else if (entry.isFile()) {
          filesList.push({
            name: entry.name,
            path: relPath,
            isDir: false,
          });
        }
      }
    }

    // Include top level config files too!
    const rootFiles = ["package.json", "tsconfig.json", "vite.config.ts", "server.ts", "index.html"];
    for (const f of rootFiles) {
      try {
        const fullPath = path.join(process.cwd(), f);
        const stat = await fs.promises.stat(fullPath);
        if (stat.isFile()) {
          filesList.push({ name: f, path: f, isDir: false });
        }
      } catch {}
    }

    await walkDir(srcDir, "src");

    return res.json({ files: filesList });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Error reading workspace directory:", message);
    return res.status(500).json({ error: message });
  }
});

// Read file contents
app.get("/api/workspace/file", async (req, res) => {
  try {
    const filePath = req.query.path as string;
    if (!filePath) {
      return res.status(400).json({ error: "File path query parameter is required." });
    }

    // Security check: prevent directory traversal
    const safePath = path.normalize(filePath).replace(/^(\.\.(\/|\\|$))+/, "");
    const fullPath = path.join(process.cwd(), safePath);

    if (!fullPath.startsWith(process.cwd())) {
      return res.status(403).json({ error: "Access denied. Path is outside of workspace directory." });
    }

    const content = await fs.promises.readFile(fullPath, "utf-8");
    return res.json({ content, path: filePath });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`Error reading file ${req.query.path}:`, message);
    return res.status(500).json({ error: message });
  }
});

// Test capability of a specific model
async function testGeminiCapability(ai: any, modelName: string, testType: string): Promise<{ success: boolean; detail: string }> {
  try {
    if (testType === "text") {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: "Respond with the word 'OK' and nothing else.",
      });
      const txt = response.text || "";
      if (txt.trim()) {
        return { success: true, detail: `Received response: "${txt.trim().slice(0, 50)}"` };
      }
      return { success: false, detail: "Empty response received." };
    }

    if (testType === "tools") {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: "What is the weather like in New York? Call the weather tool to find out.",
        config: {
          tools: [{
            functionDeclarations: [{
              name: "get_weather",
              description: "Get the current weather for a location",
              parameters: {
                type: "OBJECT" as any,
                properties: {
                  location: { type: "STRING" as any, description: "City and state" }
                },
                required: ["location"]
              }
            }]
          }]
        }
      });
      if (response.functionCalls && response.functionCalls.length > 0) {
        return { success: true, detail: `Successfully triggered function call: ${response.functionCalls[0].name}` };
      }
      return { success: true, detail: `Processed successfully. Response: "${(response.text || "").slice(0, 50)}"` };
    }

    if (testType === "images") {
      const base64Data = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
      const response = await ai.models.generateContent({
        model: modelName,
        contents: {
          parts: [
            { inlineData: { data: base64Data, mimeType: "image/png" } },
            { text: "What color is this image? Speak in one word." }
          ]
        }
      });
      const txt = response.text || "";
      return { success: true, detail: `Analyzed image. Response: "${txt.trim()}"` };
    }

    if (testType === "reasoning") {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: "Explain in one sentence: If a drawer has 4 red socks and 4 blue socks, what is the minimum number of socks you need to pull out to guarantee a matching pair?",
      });
      const txt = response.text || "";
      return { success: true, detail: `Completed logic task: "${txt.trim().slice(0, 80)}..."` };
    }

    return { success: false, detail: "Unknown test type" };
  } catch (err: any) {
    return { success: false, detail: err.message || String(err) };
  }
}

async function testOpenAICapability(provider: any, modelName: string, testType: string): Promise<{ success: boolean; detail: string }> {
  const baseUrl = (provider.baseUrl || "https://api.openai.com/v1").replace(/\/$/, "");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (provider.apiKey) {
    headers["Authorization"] = `Bearer ${provider.apiKey}`;
  }

  try {
    if (testType === "text") {
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          model: modelName,
          messages: [{ role: "user", content: "Respond with the word 'OK' and nothing else." }],
          temperature: 0.1,
          max_tokens: 10,
        }),
      });
      if (!res.ok) {
        const errTxt = await res.text().catch(() => "");
        return { success: false, detail: `API Error ${res.status}: ${errTxt.slice(0, 100)}` };
      }
      const data = await res.json();
      const txt = data.choices?.[0]?.message?.content || "";
      if (txt.trim()) {
        return { success: true, detail: `Received response: "${txt.trim().slice(0, 50)}"` };
      }
      return { success: false, detail: "Empty response." };
    }

    if (testType === "tools") {
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          model: modelName,
          messages: [{ role: "user", content: "What is the weather in Paris? Call the weather tool." }],
          tools: [{
            type: "function",
            function: {
              name: "get_weather",
              description: "Get current weather for a location",
              parameters: {
                type: "object",
                properties: {
                  location: { type: "string" }
                },
                required: ["location"]
              }
            }
          }],
          tool_choice: "auto",
        }),
      });
      if (!res.ok) {
        const errTxt = await res.text().catch(() => "");
        return { success: false, detail: `Tools not supported or API Error: ${errTxt.slice(0, 100)}` };
      }
      const data = await res.json();
      const choice = data.choices?.[0]?.message;
      if (choice?.tool_calls && choice.tool_calls.length > 0) {
        return { success: true, detail: `Successfully triggered function call: ${choice.tool_calls[0].function.name}` };
      }
      return { success: true, detail: "API accepted tools schema (no tool call was made)." };
    }

    if (testType === "images") {
      const base64Data = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          model: modelName,
          messages: [{
            role: "user",
            content: [
              { type: "text", text: "What color is this image? One word." },
              { type: "image_url", image_url: { url: `data:image/png;base64,${base64Data}` } }
            ]
          }],
          max_tokens: 20,
        }),
      });
      if (!res.ok) {
        const errTxt = await res.text().catch(() => "");
        return { success: false, detail: `Vision not supported or API Error: ${errTxt.slice(0, 100)}` };
      }
      const data = await res.json();
      const txt = data.choices?.[0]?.message?.content || "";
      return { success: true, detail: `Vision supported. Response: "${txt.trim()}"` };
    }

    if (testType === "reasoning") {
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          model: modelName,
          messages: [{ role: "user", content: "Explain step-by-step: If a drawer has 4 red socks and 4 blue socks, what is the minimum number of socks you need to pull out to guarantee a matching pair?" }],
          max_tokens: 150,
        }),
      });
      if (!res.ok) {
        const errTxt = await res.text().catch(() => "");
        return { success: false, detail: `API Error: ${errTxt.slice(0, 100)}` };
      }
      const data = await res.json();
      const txt = data.choices?.[0]?.message?.content || "";
      return { success: true, detail: `Completed logical puzzle. Answer: "${txt.trim().slice(0, 60)}..."` };
    }

    return { success: false, detail: "Unknown test type" };
  } catch (err: any) {
    return { success: false, detail: err.message || String(err) };
  }
}

app.post("/api/test-model", async (req, res) => {
  try {
    const { provider, model, testTypes } = req.body;
    if (!provider || !model || !testTypes || !Array.isArray(testTypes)) {
      return res.status(400).json({ error: "Provider configuration, model, and testTypes array are required." });
    }

    const results: Record<string, { success: boolean; detail: string }> = {};

    for (const testType of testTypes) {
      if (provider.isBuiltInGemini) {
        const ai = getGeminiClient();
        results[testType] = await testGeminiCapability(ai, model, testType);
      } else {
        results[testType] = await testOpenAICapability(provider, model, testType);
      }
    }

    return res.json({ model, results });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || String(err) });
  }
});

// Vite Middleware setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Chat Sidebar server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
