"use client";
import { useState } from "react";

export default function DocsGenerator() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [docType, setDocType] = useState("JSDoc");
  const [documentation, setDocumentation] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!code.trim()) return;
    setLoading(true);
    setDocumentation("");

    try {
      const response = await fetch("http://localhost:8000/api/docs/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          language,
          doc_type: docType,
        }),
      });
      const data = await response.json();
      setDocumentation(data.documentation);
    } catch (error) {
      setDocumentation("Error occurred. Backend running aa check pannanu.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(documentation);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <h1 className="text-3xl font-bold text-blue-400 mb-2">
          📄 Documentation Generator
        </h1>
        <p className="text-gray-400 mb-8">
          Paste your code → AI generates complete documentation
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Left - Input */}
          <div className="bg-gray-900 rounded-xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Your Code</h2>
              <div className="flex gap-2">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="bg-gray-800 text-white px-3 py-1 rounded-lg text-sm"
                >
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                  <option value="typescript">TypeScript</option>
                  <option value="java">Java</option>
                  <option value="cpp">C++</option>
                </select>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="bg-gray-800 text-white px-3 py-1 rounded-lg text-sm"
                >
                  <option value="JSDoc">JSDoc</option>
                  <option value="Markdown">Markdown</option>
                  <option value="Docstring">Docstring</option>
                  <option value="README">README</option>
                </select>
              </div>
            </div>

            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Paste your function or class here..."
              className="w-full h-80 bg-gray-800 text-green-400 font-mono text-sm p-4 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="mt-4 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-semibold py-3 rounded-lg transition-all"
            >
              {loading ? "⏳ Generating..." : "📄 Generate Documentation"}
            </button>
          </div>

          {/* Right - Output */}
          <div className="bg-gray-900 rounded-xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Generated Docs</h2>
              {documentation && (
                <button
                  onClick={handleCopy}
                  className="text-xs bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-lg"
                >
                  {copied ? "✅ Copied!" : "📋 Copy All"}
                </button>
              )}
            </div>

            {!documentation && !loading && (
              <div className="h-80 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <div className="text-5xl mb-4">📝</div>
                  <p>Paste code and generate docs</p>
                </div>
              </div>
            )}

            {loading && (
              <div className="h-80 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-5xl mb-4 animate-pulse">📄</div>
                  <p className="text-blue-400">Generating documentation...</p>
                </div>
              </div>
            )}

            {documentation && (
              <div className="h-80 overflow-y-auto">
                <pre className="text-gray-300 text-sm whitespace-pre-wrap font-sans leading-relaxed">
                  {documentation}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}