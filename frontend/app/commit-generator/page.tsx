"use client";
import { useState } from "react";

export default function CommitGenerator() {
  const [changes, setChanges] = useState("");
  const [projectType, setProjectType] = useState("Next.js");
  const [commits, setCommits] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState<number | null>(null);

  const handleGenerate = async () => {
    if (!changes.trim()) return;
    setLoading(true);
    setCommits("");

    try {
      const response = await fetch("http://localhost:8000/api/commit/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          changes,
          project_type: projectType,
        }),
      });
      const data = await response.json();
      setCommits(data.commits);
    } catch (error) {
      setCommits("Error occurred. Backend running aa check pannanu.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopied(index);
    setTimeout(() => setCopied(null), 2000);
  };

  const commitLines = commits
    ? commits.split("\n").filter((line) => line.trim())
    : [];

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <h1 className="text-3xl font-bold text-green-400 mb-2">
          📝 AI Commit Message Generator
        </h1>
        <p className="text-gray-400 mb-8">
          Describe your changes → AI generates perfect commit messages
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Left - Input */}
          <div className="bg-gray-900 rounded-xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Your Changes</h2>
              <select
                value={projectType}
                onChange={(e) => setProjectType(e.target.value)}
                className="bg-gray-800 text-white px-3 py-1 rounded-lg text-sm"
              >
                <option>Next.js</option>
                <option>React</option>
                <option>FastAPI</option>
                <option>Python</option>
                <option>Node.js</option>
                <option>Flutter</option>
              </select>
            </div>

            <textarea
              value={changes}
              onChange={(e) => setChanges(e.target.value)}
              placeholder={`Describe what you changed...\n\nExample:\n- Added login form with email and password\n- Connected to FastAPI backend\n- Added JWT token storage`}
              className="w-full h-72 bg-gray-800 text-gray-200 text-sm p-4 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-green-500"
            />

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="mt-4 w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white font-semibold py-3 rounded-lg transition-all"
            >
              {loading ? "⏳ Generating..." : "✨ Generate Commit Messages"}
            </button>
          </div>

          {/* Right - Output */}
          <div className="bg-gray-900 rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-4">Generated Commits</h2>

            {!commits && !loading && (
              <div className="h-72 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <div className="text-5xl mb-4">💬</div>
                  <p>Describe changes and generate</p>
                </div>
              </div>
            )}

            {loading && (
              <div className="h-72 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-5xl mb-4 animate-pulse">⚡</div>
                  <p className="text-green-400">Generating commit messages...</p>
                </div>
              </div>
            )}

            {commits && (
              <div className="space-y-3">
                {commitLines.map((line, index) => (
                  <div
                    key={index}
                    className="bg-gray-800 rounded-lg p-3 flex justify-between items-center group"
                  >
                    <code className="text-green-300 text-sm">{line}</code>
                    <button
                      onClick={() => handleCopy(line, index)}
                      className="ml-2 text-gray-500 hover:text-white text-xs bg-gray-700 px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-all"
                    >
                      {copied === index ? "✅ Copied" : "Copy"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}