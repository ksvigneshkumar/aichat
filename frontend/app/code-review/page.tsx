"use client";
import { useState } from "react";

export default function CodeReview() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [review, setReview] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReview = async () => {
    if (!code.trim()) return;
    setLoading(true);
    setReview("");

    try {
      const response = await fetch("http://localhost:8000/api/code/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language }),
      });
      const data = await response.json();
      setReview(data.review);
    } catch (error) {
      setReview("Error occurred. Backend running aa check pannanu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      
      {/* Header */}
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold text-purple-400 mb-2">
          🚀 AI Code Reviewer
        </h1>
        <p className="text-gray-400 mb-8">
          Paste your code → AI will find bugs, security issues & optimizations
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Left - Code Input */}
          <div className="bg-gray-900 rounded-xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Your Code</h2>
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
            </div>

            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Paste your code here..."
              className="w-full h-80 bg-gray-800 text-green-400 font-mono text-sm p-4 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-purple-500"
            />

            <button
              onClick={handleReview}
              disabled={loading}
              className="mt-4 w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white font-semibold py-3 rounded-lg transition-all"
            >
              {loading ? "⏳ Reviewing..." : "🔍 Review My Code"}
            </button>
          </div>

          {/* Right - AI Review Output */}
          <div className="bg-gray-900 rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-4">AI Review</h2>

            {!review && !loading && (
              <div className="h-80 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <div className="text-5xl mb-4">🤖</div>
                  <p>Paste code and click Review</p>
                </div>
              </div>
            )}

            {loading && (
              <div className="h-80 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-5xl mb-4 animate-pulse">⚡</div>
                  <p className="text-purple-400">AI is reviewing your code...</p>
                </div>
              </div>
            )}

            {review && (
              <div className="h-80 overflow-y-auto">
                <pre className="text-gray-300 text-sm whitespace-pre-wrap font-sans leading-relaxed">
                  {review}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}