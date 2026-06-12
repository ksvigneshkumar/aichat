"use client";
import { useState, useRef, useEffect } from "react";

interface Message {
  role: "user" | "assistant" | "error";
  content: string;
  timestamp: string;
}

type Tool =
  | "code-generator"
  | "code-review"
  | "commit"
  | "docs"
  | "learning"
  | "project"
  | "knowledge-base";


const tools = [
  {
    id: "code-generator" as Tool,
    icon: "💻",
    name: "Code Generator",
    color: "cyan",
    placeholder: "What do you want to build?\n\nExamples:\n- Create a login form in React\n- Write a Python function to sort a list\n- Build a REST API endpoint in FastAPI",
    description: "Generate complete working code",
  },
  {
    id: "code-review" as Tool,
    icon: "🚀",
    name: "Code Reviewer",
    color: "purple",
    placeholder: "Paste your code here and I'll review it for bugs, security issues, and optimizations...",
    description: "AI reviews your code",
  },
  {
    id: "commit" as Tool,
    icon: "📝",
    name: "Commit Generator",
    color: "green",
    placeholder: "Describe what changes you made...\n\nExample:\n- Added login form\n- Connected to backend API\n- Fixed validation bug",
    description: "Generate commit messages",
  },
  {
    id: "docs" as Tool,
    icon: "📄",
    name: "Docs Generator",
    color: "blue",
    placeholder: "Paste your function or class here and I'll generate complete documentation...",
    description: "Auto-generate documentation",
  },
  {
    id: "learning" as Tool,
    icon: "🎯",
    name: "Learning Roadmap",
    color: "yellow",
    placeholder: "What do you want to learn?\n\nExample:\nNext.js - I'm a beginner and have 4 weeks",
    description: "Personalized learning paths",
  },
  {
    id: "project" as Tool,
    icon: "🤖",
    name: "Project Explainer",
    color: "orange",
    placeholder: "Describe your project idea...\n\nExample:\nAn e-commerce app using Next.js and FastAPI with payment integration",
    description: "Explain project architecture",
  },
  {
    id: "knowledge-base" as Tool,
    icon: "📚",
    name: "Knowledge Base",
    color: "pink",
    placeholder: "Upload a PDF or TXT file first, then ask me anything about it...",
    description: "Chat with your documents",
  },
];

const colorMap: Record<string, string> = {
  cyan:   "text-cyan-400 bg-cyan-500/10 border-cyan-500/30 hover:bg-cyan-500/20",
  purple: "text-purple-400 bg-purple-500/10 border-purple-500/30 hover:bg-purple-500/20",
  green:  "text-green-400 bg-green-500/10 border-green-500/30 hover:bg-green-500/20",
  blue:   "text-blue-400 bg-blue-500/10 border-blue-500/30 hover:bg-blue-500/20",
  yellow: "text-yellow-400 bg-yellow-500/10 border-yellow-500/30 hover:bg-yellow-500/20",
  orange: "text-orange-400 bg-orange-500/10 border-orange-500/30 hover:bg-orange-500/20",
  pink:   "text-pink-400 bg-pink-500/10 border-pink-500/30 hover:bg-pink-500/20",
};

const activeBorderMap: Record<string, string> = {
  cyan:   "border-cyan-500 bg-cyan-500/10",
  purple: "border-purple-500 bg-purple-500/10",
  green:  "border-green-500 bg-green-500/10",
  blue:   "border-blue-500 bg-blue-500/10",
  yellow: "border-yellow-500 bg-yellow-500/10",
  orange: "border-orange-500 bg-orange-500/10",
  pink:   "border-pink-500 bg-pink-500/10",
};

const buttonColorMap: Record<string, string> = {
  cyan:   "bg-cyan-600 hover:bg-cyan-700",
  purple: "bg-purple-600 hover:bg-purple-700",
  green:  "bg-green-600 hover:bg-green-700",
  blue:   "bg-blue-600 hover:bg-blue-700",
  yellow: "bg-yellow-500 hover:bg-yellow-600 text-black",
  orange: "bg-orange-500 hover:bg-orange-600",
  pink:   "bg-pink-600 hover:bg-pink-700",
};

// ─── Main Component ───────────────────────────────────────
export default function DevMateAI() {
  const [activeTool, setActiveTool] = useState<Tool>("code-generator");
  const [messages, setMessages] = useState<Record<Tool, Message[]>>({
    "code-generator": [],
    "code-review": [],
    commit: [],
    docs: [],
    learning: [],
    project: [],
    "knowledge-base": [],
  });
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState("javascript");
  const [level, setLevel] = useState("Beginner");
  const [duration, setDuration] = useState("4 weeks");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const currentTool = tools.find((t) => t.id === activeTool)!;
  const currentMessages = messages[activeTool];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, activeTool]);

  const addMessage = (tool: Tool, message: Message) => {
    setMessages((prev) => ({
      ...prev,
      [tool]: [...prev[tool], message],
    }));
  };

  const now = () =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  // ─── API Call ────────────────────────────────────────────
  const callAPI = async (tool: Tool, userInput: string) => {
    const prevContext = messages["code-generator"]
      .slice(-4)
      .map((m) => `${m.role}: ${m.content}`)
      .join("\n");

    const endpoints: Record<Tool, { url: string; body: object }> = {
      "code-generator": {
        url: "http://localhost:8000/api/generate/generate",
        body: { prompt: userInput, language, context: prevContext },
      },
      "code-review": {
        url: "http://localhost:8000/api/code/review",
        body: { code: userInput, language },
      },
      commit: {
        url: "http://localhost:8000/api/commit/generate",
        body: { changes: userInput, project_type: language },
      },
      docs: {
        url: "http://localhost:8000/api/docs/generate",
        body: { code: userInput, language, doc_type: "Markdown" },
      },
      learning: {
        url: "http://localhost:8000/api/learning/roadmap",
        body: { topic: userInput, level, duration },
      },
      project: {
        url: "http://localhost:8000/api/project/explain",
        body: { project_description: userInput, tech_stack: "", code_snippet: "" },
      },
      "knowledge-base": {
        url: "http://localhost:8000/api/kb/ask",
        body: { question: userInput },
      },
    };

    const { url, body } = endpoints[tool];
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || `Server error ${response.status}`);
    }

    const data = await response.json();
    return (
      data.full_response ||
      data.review ||
      data.commits ||
      data.documentation ||
      data.roadmap ||
      data.explanation ||
      data.answer
    );
  };

  // ─── Send Message ────────────────────────────────────────
  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userInput = input.trim();
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    addMessage(activeTool, { role: "user", content: userInput, timestamp: now() });
    setLoading(true);

    try {
      const result = await callAPI(activeTool, userInput);
      addMessage(activeTool, { role: "assistant", content: result, timestamp: now() });
    } catch (err: any) {
      let errorMsg = "";
      if (err.message.includes("fetch") || err.message.includes("Failed")) {
        errorMsg = "⚠️ Backend connect aagala!\n\nFix: Terminal-la ippadi run pannanu:\nuvicorn main:app --reload";
      } else if (err.message.includes("429") || err.message.includes("quota")) {
        errorMsg = "⚠️ API limit reached!\n\nFix: Konjam neram wait pannitu try pannanu.\nOr Groq console-la usage check pannanu.";
      } else if (err.message.includes("500")) {
        errorMsg = "⚠️ Backend error!\n\nFix: Backend terminal-la error message paaru.\nRoutes correct-aa register aachaa check pannanu.";
      } else {
        errorMsg = `⚠️ Something went wrong!\n\nError: ${err.message}\n\nFix: Backend terminal check pannanu.`;
      }
      addMessage(activeTool, { role: "error", content: errorMsg, timestamp: now() });
    } finally {
      setLoading(false);
    }
  };

  // ─── File Upload ─────────────────────────────────────────
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("http://localhost:8000/api/kb/upload", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      setUploadedFiles((prev) => [...prev, file.name]);
      addMessage("knowledge-base", {
        role: "assistant",
        content: `✅ "${file.name}" uploaded successfully!\n📦 ${data.chunks_stored} chunks stored.\n\nNow ask me anything about this document!`,
        timestamp: now(),
      });
    } catch {
      addMessage("knowledge-base", {
        role: "error",
        content: "⚠️ Upload failed!\n\nFix: Backend running aa check pannanu.\nuvicorn main:app --reload",
        timestamp: now(),
      });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // ─── Copy Code ───────────────────────────────────────────
  const handleCopy = (code: string, idx: number) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // ─── Render Message Content ──────────────────────────────
  const renderContent = (msg: Message, msgIndex: number) => {
    if (msg.role === "assistant" && (activeTool === "code-generator" || activeTool === "code-review" || activeTool === "docs")) {
      const parts = msg.content.split(/(```[\s\S]*?```)/g);
      return (
        <div>
          {parts.map((part, idx) => {
            if (part.startsWith("```")) {
              const langMatch = part.match(/^```(\w*)\n/);
              const lang = langMatch ? langMatch[1] : "code";
              const code = part.replace(/^```\w*\n?/, "").replace(/```$/, "");
              const uniqueIdx = msgIndex * 100 + idx;
              return (
                <div key={idx} className="mt-3 mb-3">
                  <div className="bg-gray-950 rounded-xl border border-gray-700 overflow-hidden">
                    <div className="flex justify-between items-center px-4 py-2 bg-gray-900 border-b border-gray-700">
                      <span className="text-xs text-gray-400 font-mono">{lang || "code"}</span>
                      <button
                        onClick={() => handleCopy(code, uniqueIdx)}
                        className="text-xs bg-cyan-600 hover:bg-cyan-700 px-3 py-1 rounded-lg transition-all"
                      >
                        {copiedIndex === uniqueIdx ? "✅ Copied!" : "📋 Copy Code"}
                      </button>
                    </div>
                    <pre className="p-4 text-green-400 font-mono text-xs overflow-x-auto whitespace-pre leading-relaxed">
                      {code}
                    </pre>
                  </div>
                </div>
              );
            }
            return part.trim() ? (
              <p key={idx} className="whitespace-pre-wrap leading-relaxed">{part}</p>
            ) : null;
          })}
        </div>
      );
    }
    return <pre className="whitespace-pre-wrap font-sans leading-relaxed">{msg.content}</pre>;
  };

  // ─── Render ──────────────────────────────────────────────
  return (
    <div className="flex h-screen bg-gray-950 text-white overflow-hidden">

      {/* ── Sidebar ── */}
      <div className={`${sidebarOpen ? "w-64" : "w-16"} bg-gray-900 border-r border-gray-800 flex flex-col transition-all duration-300 flex-shrink-0`}>

        {/* Logo */}
        <div className="p-4 border-b border-gray-800 flex items-center gap-3">
          <span className="text-2xl flex-shrink-0">⚡</span>
          {sidebarOpen && (
            <div className="flex-1 min-w-0">
              <h1 className="font-bold text-white">DevMate AI</h1>
              <p className="text-xs text-gray-500">Developer Productivity</p>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-gray-500 hover:text-white flex-shrink-0"
          >
            {sidebarOpen ? "◀" : "▶"}
          </button>
        </div>

        {/* Tools List */}
        <div className="flex-1 p-3 space-y-1 overflow-y-auto">
          {sidebarOpen && (
            <p className="text-xs text-gray-500 px-2 mb-3 uppercase tracking-wider">Tools</p>
          )}
          {tools.map((tool) => (
            <button
              key={tool.id}
              onClick={() => setActiveTool(tool.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all ${
                activeTool === tool.id
                  ? activeBorderMap[tool.color]
                  : "border-transparent hover:bg-gray-800"
              }`}
            >
              <span className="text-xl flex-shrink-0">{tool.icon}</span>
              {sidebarOpen && (
                <div className="text-left flex-1 min-w-0">
                  <p className={`text-sm font-medium truncate ${
                    activeTool === tool.id
                      ? colorMap[tool.color].split(" ")[0]
                      : "text-gray-300"
                  }`}>
                    {tool.name}
                  </p>
                  <p className="text-xs text-gray-500 truncate">{tool.description}</p>
                </div>
              )}
              {messages[tool.id].length > 0 && activeTool !== tool.id && (
                <div className="ml-auto w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
              )}
            </button>
          ))}
        </div>

        {/* Bottom */}
        {sidebarOpen && (
          <div className="p-4 border-t border-gray-800">
            <p className="text-xs text-gray-600 text-center">Powered by Groq + Llama 3.3</p>
          </div>
        )}
      </div>

      {/* ── Main Area ── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Header */}
        <div className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{currentTool.icon}</span>
            <div>
              <h2 className="font-semibold">{currentTool.name}</h2>
              <p className="text-xs text-gray-500">{currentTool.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {(activeTool === "code-generator" || activeTool === "code-review" || activeTool === "docs" || activeTool === "commit") && (
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-gray-800 text-white text-sm px-3 py-1.5 rounded-lg border border-gray-700 focus:outline-none"
              >
                <option value="javascript">JavaScript</option>
                <option value="typescript">TypeScript</option>
                <option value="python">Python</option>
                <option value="react">React</option>
                <option value="nextjs">Next.js</option>
                <option value="fastapi">FastAPI</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
              </select>
            )}
            {activeTool === "learning" && (
              <>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="bg-gray-800 text-white text-sm px-3 py-1.5 rounded-lg border border-gray-700 focus:outline-none"
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="bg-gray-800 text-white text-sm px-3 py-1.5 rounded-lg border border-gray-700 focus:outline-none"
                >
                  <option>2 weeks</option>
                  <option>4 weeks</option>
                  <option>8 weeks</option>
                  <option>12 weeks</option>
                </select>
              </>
            )}
            {activeTool === "knowledge-base" && (
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="bg-pink-600 hover:bg-pink-700 disabled:bg-gray-600 text-white text-sm px-4 py-1.5 rounded-lg transition-all"
              >
                {uploading ? "⏳ Uploading..." : "📁 Upload Doc"}
              </button>
            )}
            {currentMessages.length > 0 && (
              <button
                onClick={() => setMessages((prev) => ({ ...prev, [activeTool]: [] }))}
                className="text-gray-500 hover:text-white text-sm px-3 py-1.5 rounded-lg hover:bg-gray-800 transition-all"
              >
                🗑️ Clear
              </button>
            )}
          </div>
        </div>

        {/* Uploaded files */}
        {activeTool === "knowledge-base" && uploadedFiles.length > 0 && (
          <div className="bg-gray-900 border-b border-gray-800 px-6 py-2 flex gap-2 flex-wrap flex-shrink-0">
            {uploadedFiles.map((f, i) => (
              <span key={i} className="bg-pink-500/20 text-pink-400 text-xs px-3 py-1 rounded-full">
                📄 {f}
              </span>
            ))}
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {currentMessages.length === 0 && (
            <div className="h-full flex items-center justify-center">
              <div className="text-center max-w-lg">
                <div className="text-7xl mb-6">{currentTool.icon}</div>
                <h3 className="text-2xl font-semibold text-gray-300 mb-3">{currentTool.name}</h3>
                <p className="text-gray-500 text-sm mb-6 leading-relaxed whitespace-pre-line">
                  {currentTool.placeholder}
                </p>
                {activeTool === "knowledge-base" && (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-pink-600 hover:bg-pink-700 text-white px-6 py-2.5 rounded-xl text-sm transition-all"
                  >
                    📁 Upload your first document
                  </button>
                )}
                {activeTool === "code-generator" && (
                  <div className="flex flex-wrap justify-center gap-2">
                    {["Login form in React", "FastAPI CRUD endpoint", "Python data class", "Next.js API route"].map((example) => (
                      <button
                        key={example}
                        onClick={() => setInput(example)}
                        className="bg-gray-800 hover:bg-cyan-500/20 border border-gray-700 hover:border-cyan-500 text-gray-400 hover:text-cyan-400 text-xs px-4 py-2 rounded-full transition-all"
                      >
                        {example}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {currentMessages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              {msg.role !== "user" && (
                <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-sm flex-shrink-0 mt-1">
                  {msg.role === "error" ? "⚠️" : currentTool.icon}
                </div>
              )}
              <div className={`max-w-2xl ${msg.role === "user" ? "" : "flex-1"}`}>
                <div className={`px-4 py-3 rounded-2xl text-sm ${
                  msg.role === "user"
                    ? `${buttonColorMap[currentTool.color]} text-white rounded-tr-sm`
                    : msg.role === "error"
                    ? "bg-red-500/10 border border-red-500/30 text-red-300 rounded-tl-sm"
                    : "bg-gray-800 text-gray-200 rounded-tl-sm"
                }`}>
                  {renderContent(msg, i)}
                </div>
                <p className="text-xs text-gray-600 mt-1 px-1">{msg.timestamp}</p>
              </div>
              {msg.role === "user" && (
                <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-sm flex-shrink-0 mt-1">
                  👤
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-sm flex-shrink-0">
                {currentTool.icon}
              </div>
              <div className="bg-gray-800 px-5 py-4 rounded-2xl rounded-tl-sm">
                <div className="flex gap-1.5 items-center">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="bg-gray-900 border-t border-gray-800 p-4 flex-shrink-0">
          <div className="max-w-4xl mx-auto">
            <div className={`flex gap-3 items-end bg-gray-800 rounded-2xl border ${activeBorderMap[currentTool.color]} p-3`}>
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  e.target.style.height = "auto";
                  e.target.style.height = Math.min(e.target.scrollHeight, 200) + "px";
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={currentTool.placeholder.split("\n")[0]}
                rows={1}
                className="flex-1 bg-transparent text-white placeholder-gray-500 resize-none focus:outline-none text-sm leading-relaxed"
                style={{ maxHeight: "200px" }}
              />
              <button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                className={`${buttonColorMap[currentTool.color]} disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed text-white px-5 py-2.5 rounded-xl transition-all flex-shrink-0 text-sm font-semibold`}
              >
                {loading ? "⏳" : "Send ↑"}
              </button>
            </div>
            <p className="text-xs text-gray-600 text-center mt-2">
              Enter to send • Shift+Enter for new line
            </p>
          </div>
        </div>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.txt"
        onChange={handleUpload}
        className="hidden"
      />
    </div>
  );
}
