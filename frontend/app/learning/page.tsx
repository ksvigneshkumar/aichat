"use client";
import { useState } from "react";

export default function LearningRoadmap() {
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState("Beginner");
  const [duration, setDuration] = useState("4 weeks");
  const [roadmap, setRoadmap] = useState("");
  const [loading, setLoading] = useState(false);

  const suggestedTopics = [
    "Next.js", "FastAPI", "React", "Python",
    "TypeScript", "Docker", "PostgreSQL", "TailwindCSS"
  ];

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setRoadmap("");

    try {
      const response = await fetch("http://localhost:8000/api/learning/roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, level, duration }),
      });
      const data = await response.json();
      setRoadmap(data.roadmap);
    } catch (error) {
      setRoadmap("Error occurred. Backend running aa check pannanu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <h1 className="text-3xl font-bold text-yellow-400 mb-2">
          🎯 Learning Roadmap Assistant
        </h1>
        <p className="text-gray-400 mb-8">
          Tell me what you want to learn → Get a personalized roadmap
        </p>

        {/* Input Card */}
        <div className="bg-gray-900 rounded-xl p-6 mb-6">

          {/* Topic Input */}
          <div className="mb-4">
            <label className="text-sm text-gray-400 mb-2 block">
              What do you want to learn?
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Next.js, Machine Learning, FastAPI..."
              className="w-full bg-gray-800 text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
            />
          </div>

          {/* Suggested Topics */}
          <div className="flex flex-wrap gap-2 mb-6">
            {suggestedTopics.map((t) => (
              <button
                key={t}
                onClick={() => setTopic(t)}
                className="bg-gray-800 hover:bg-yellow-600 text-gray-300 hover:text-white text-sm px-3 py-1 rounded-full transition-all"
              >
                {t}
              </button>
            ))}
          </div>

          {/* Level & Duration */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="text-sm text-gray-400 mb-2 block">
                Your Current Level
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full bg-gray-800 text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-2 block">
                Available Time
              </label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full bg-gray-800 text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
              >
                <option>2 weeks</option>
                <option>4 weeks</option>
                <option>8 weeks</option>
                <option>12 weeks</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-600 text-black font-bold py-3 rounded-lg transition-all"
          >
            {loading ? "⏳ Generating Roadmap..." : "🚀 Generate My Roadmap"}
          </button>
        </div>

        {/* Output */}
        {loading && (
          <div className="bg-gray-900 rounded-xl p-12 text-center">
            <div className="text-6xl mb-4 animate-pulse">🗺️</div>
            <p className="text-yellow-400 text-lg">
              Creating your personalized roadmap...
            </p>
          </div>
        )}

        {roadmap && (
          <div className="bg-gray-900 rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-4 text-yellow-400">
              📋 Your Personalized Roadmap
            </h2>
            <pre className="text-gray-300 text-sm whitespace-pre-wrap font-sans leading-relaxed">
              {roadmap}
            </pre>
          </div>
        )}

      </div>
    </div>
  );
}