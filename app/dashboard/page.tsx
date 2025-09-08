"use client";

import { useState } from "react";

export default function Home() {
  const [inputText, setInputText] = useState("");
  const [rewrittenText, setRewrittenText] = useState("");
  const [loading, setLoading] = useState(false);
  const [canCopy, setCanCopy] = useState(false);
  const [error, setError] = useState("");

  const handleRewrite = async () => {
    if (!inputText.trim()) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://127.0.0.1:8000/rewrite", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: inputText, style: "natural" }),
      });

      if (!res.ok) throw new Error(`Error ${res.status}`);

      const data = await res.json();
      setRewrittenText(data.rewritten_text || "");
      setCanCopy(data.can_copy || false);
    } catch (err: any) {
      setError("❌ Failed to rewrite. Is backend running?");
    } finally {
      setLoading(false);
    }
  };

  const handleUnlock = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/rewrite", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-UNLOCK-KEY": "dev-unlock-key", // match backend UNLOCK_KEY
        },
        body: JSON.stringify({ text: inputText, style: "natural" }),
      });

      if (!res.ok) throw new Error(`Error ${res.status}`);
      const data = await res.json();
      setRewrittenText(data.rewritten_text || "");
      setCanCopy(data.can_copy || false);
    } catch (err: any) {
      setError("❌ Unlock failed.");
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#fefefe]">
      <div className="w-full max-w-2xl">
        <h1 className="text-4xl font-extrabold mb-6 text-center uppercase tracking-wide">
          ✍️ AI Humanizer
        </h1>

        {/* Input */}
        <textarea
          className="w-full p-4 mb-4 rounded-xl border-4 border-black bg-yellow-200 shadow-[6px_6px_0px_black] focus:outline-none focus:ring-2 focus:ring-black resize-none"
          rows={6}
          placeholder="Paste your text here..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
        />

        {/* Rewrite Button */}
        <button
          onClick={handleRewrite}
          disabled={loading}
          className="px-6 py-3 rounded-xl bg-pink-300 border-4 border-black shadow-[6px_6px_0px_black] font-bold hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-none transition"
        >
          {loading ? "⏳ Rewriting..." : "⚡ Rewrite"}
        </button>

        {error && <p className="mt-3 text-red-600 font-bold">{error}</p>}

        {/* Output */}
        {rewrittenText && (
          <div className="mt-6 p-4 rounded-xl border-4 border-black bg-green-200 shadow-[6px_6px_0px_black]">
            <h2 className="font-bold mb-2 text-xl">✨ Rewritten Text:</h2>
            <p
              className={`whitespace-pre-wrap font-mono ${
                canCopy ? "select-text blur-0" : "select-none blur-sm"
              }`}
              onCopy={(e) => {
                if (!canCopy) {
                  e.preventDefault();
                  alert("🚫 Unlock to copy this text!");
                }
              }}
            >
              {rewrittenText}
            </p>

            {!canCopy && (
              <button
                onClick={handleUnlock}
                className="mt-4 px-4 py-2 bg-blue-300 border-4 border-black shadow-[4px_4px_0px_black] rounded-xl font-bold hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition"
              >
                🔓 Unlock to Copy
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

