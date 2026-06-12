"use client";
import { useState, useRef } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function KnowledgeBase() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("http://localhost:8000/api/kb/upload", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      setUploadedFiles((prev) => [...prev, file.name]);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `✅ **${file.name}** uploaded! ${data.chunks_stored} chunks stored. Now you can ask questions about this document!`,
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "❌ Upload failed. Try again." },
      ]);
    } finally {
      setUploading(false);
    }
  };

  const handleAsk = async () => {
    if (!question.trim()) return;

    const userMessage = question;
    setQuestion("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setLoading(true);

    try {
      const response = await fetch("http://localhost:8000/api/kb/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: userMessage }),
      });
      const data = await response.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "❌ Error occurred. Try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <h1 className="text-3xl font-bold text-pink-400 mb-2">
          📚 RAG Knowledge Base
        </h1>
        <p className="text-gray-400 mb-6">
          Upload your docs → Chat with them like ChatGPT
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left - Upload Panel */}
          <div className="bg-gray-900 rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-4">📁 Documents</h2>

            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="w-full border-2 border-dashed border-gray-600 hover:border-pink-500 rounded-xl p-6 text-center transition-all mb-4"
            >
              {uploading ? (
                <div>
                  <div className="text-3xl mb-2 animate-pulse">⏳</div>
                  <p className="text-pink-400 text-sm">Uploading...</p>
                </div>
              ) : (
                <div>
                  <div className="text-3xl mb-2">📄</div>
                  <p className="text-gray-400 text-sm">
                    Click to upload PDF or TXT
                  </p>
                </div>
              )}
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt"
              onChange={handleUpload}
              className="hidden"
            />

            {/* Uploaded Files */}
            {uploadedFiles.length > 0 && (
              <div>
                <p className="text-xs text-gray-500 mb-2">Uploaded:</p>
                {uploadedFiles.map((file, i) => (
                  <div
                    key={i}
                    className="bg-gray-800 rounded-lg px-3 py-2 text-xs text-green-400 mb-2 truncate"
                  >
                    ✅ {file}
                  </div>
                ))}
              </div>
            )}

            {/* Sample Questions */}
            {uploadedFiles.length > 0 && (
              <div className="mt-4">
                <p className="text-xs text-gray-500 mb-2">Try asking:</p>
                {[
                  "Give me a summary",
                  "What are the main topics?",
                  "Explain the key concepts",
                ].map((q) => (
                  <button
                    key={q}
                    onClick={() => setQuestion(q)}
                    className="w-full text-left bg-gray-800 hover:bg-gray-700 text-gray-400 text-xs px-3 py-2 rounded-lg mb-1 transition-all"
                  >
                    💬 {q}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right - Chat Panel */}
          <div className="lg:col-span-2 bg-gray-900 rounded-xl p-6 flex flex-col h-[600px]">
            <h2 className="text-lg font-semibold mb-4">💬 Chat</h2>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto space-y-4 mb-4">
              {messages.length === 0 && (
                <div className="h-full flex items-center justify-center text-gray-500">
                  <div className="text-center">
                    <div className="text-5xl mb-4">📚</div>
                    <p>Upload a document and start chatting!</p>
                  </div>
                </div>
              )}

              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-3 rounded-xl text-sm ${
                      msg.role === "user"
                        ? "bg-pink-600 text-white"
                        : "bg-gray-800 text-gray-300"
                    }`}
                  >
                    <pre className="whitespace-pre-wrap font-sans">
                      {msg.content}
                    </pre>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="bg-gray-800 px-4 py-3 rounded-xl">
                    <div className="flex gap-1">
                      <span className="animate-bounce">●</span>
                      <span className="animate-bounce delay-100">●</span>
                      <span className="animate-bounce delay-200">●</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAsk()}
                placeholder="Ask anything about your documents..."
                className="flex-1 bg-gray-800 text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
              <button
                onClick={handleAsk}
                disabled={loading}
                className="bg-pink-600 hover:bg-pink-700 disabled:bg-gray-600 text-white px-4 py-3 rounded-lg transition-all"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}