"use client";
import { useState } from "react";

export default function ProjectExplainer() {
  const [projectDescription, setProjectDescription] = useState("");
  const [techStack, setTechStack] = useState("");
  const [codeSnippet, setCodeSnippet] = useState("");
  const [explanation, setExplanation] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("description");

  const exampleProjects = [
    {
      name: "E-Commerce App",
      description: "Online shopping platform with cart and payment",
      tech: "Next.js, FastAPI, PostgreSQL, Stripe",
    },
    {
      name: "Chat App",
      description: "Real-time chat application with rooms",
      tech: "React, Node.js, Socket.io, MongoDB",
    },
    {
      name: "AI SaaS",
      description: "AI powered productivity tool for developers",
      tech: "Next.js, FastAPI, Groq, ChromaDB",
    },
  ];

  const handleGenerate = async () => {
    if (!projectDescription.trim()) return;
    setLoading(true);
    setExplanation("");

    try {
      const response = await fetch("http://localhost:8000/api/project/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_description: projectDescription,
          tech_stack: techStack,
          code_snippet: codeSnippet,
        }),
      });
      const data = await response.json();
      setExplanation(data.explanation);
    } catch (error) {
      setExplanation("Error occurred. Backend running aa check pannanu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <h1 className="text-3xl font-bold text-orange-400 mb-2">
          🤖 AI Project Explainer
        </h1>
        <p className="text-gray-400 mb-8">
          Describe your project → AI explains architecture, data flow & more
        </p>

        {/* Example Projects */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {exampleProjects.map((proj) => (
            <button
              key={proj.name}
              onClick={() => {
                setProjectDescription(proj.description);
                setTechStack(proj.tech);
              }}
              className="bg-gray-900 hover:bg-gray-800 border border-gray-700 hover:border-orange-500 rounded-xl p-4 text-left transition-all"
            >
              <p className="text-orange-400 font-semibold text-sm mb-1">
                {proj.name}
              </p>
              <p className="text-gray-400 text-xs">{proj.tech}</p>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Left - Input */}
          <div className="bg-gray-900 rounded-xl p-6">

            {/* Tabs */}
            <div className="flex gap-2 mb-4">
              {["description", "techstack", "code"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1 rounded-lg text-sm capitalize transition-all ${
                    activeTab === tab
                      ? "bg-orange-500 text-white"
                      : "bg-gray-800 text-gray-400"
                  }`}
                >
                  {tab === "description"
                    ? "📝 Description"
                    : tab === "techstack"
                    ? "🛠️ Tech Stack"
                    : "💻 Code (Optional)"}
                </button>
              ))}
            </div>

            {activeTab === "description" && (
              <textarea
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                placeholder="Describe your project idea...\n\nExample:\nAn AI-powered developer productivity platform where developers can review code, generate documentation, and get personalized learning roadmaps."
                className="w-full h-64 bg-gray-800 text-gray-200 text-sm p-4 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            )}

            {activeTab === "techstack" && (
              <textarea
                value={techStack}
                onChange={(e) => setTechStack(e.target.value)}
                placeholder="List your tech stack...\n\nExample:\nFrontend: Next.js, TailwindCSS\nBackend: FastAPI, Python\nAI: Groq, LangChain\nDatabase: PostgreSQL"
                className="w-full h-64 bg-gray-800 text-gray-200 text-sm p-4 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            )}

            {activeTab === "code" && (
              <textarea
                value={codeSnippet}
                onChange={(e) => setCodeSnippet(e.target.value)}
                placeholder="Paste any code snippet (optional)..."
                className="w-full h-64 bg-gray-800 text-green-400 font-mono text-sm p-4 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            )}

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="mt-4 w-full bg-orange-500 hover:bg-orange-600 disabled:bg-gray-600 text-white font-bold py-3 rounded-lg transition-all"
            >
              {loading ? "⏳ Analyzing Project..." : "🔍 Explain My Project"}
            </button>
          </div>

          {/* Right - Output */}
          <div className="bg-gray-900 rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-4 text-orange-400">
              Project Analysis
            </h2>

            {!explanation && !loading && (
              <div className="h-64 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <div className="text-5xl mb-4">🏗️</div>
                  <p>Describe your project and analyze</p>
                </div>
              </div>
            )}

            {loading && (
              <div className="h-64 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-5xl mb-4 animate-pulse">🤖</div>
                  <p className="text-orange-400">Analyzing your project...</p>
                </div>
              </div>
            )}

            {explanation && (
              <div className="h-96 overflow-y-auto">
                <pre className="text-gray-300 text-sm whitespace-pre-wrap font-sans leading-relaxed">
                  {explanation}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
