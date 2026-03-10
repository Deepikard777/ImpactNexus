import { useState, useRef, useEffect } from "react";
import { chatAPI } from "../api/client";
import type { ChatMessage } from "../types";

const SUGGESTIONS = [
  "What is Section 80C deduction?",
  "Should I choose old or new tax regime?",
  "How much HRA can I claim?",
  "What are the NPS tax benefits?",
];

export default function ChatAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "0",
      role: "assistant",
      content:
        "👋 Hi! I'm TaxTwin AI. Ask me anything about Indian income tax — deductions, regimes, filing tips, and more!",
      timestamp: new Date(),
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom when new message appears
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      timestamp: new Date(),
    };

    setMessages((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await chatAPI.sendMessage(text);

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: res.data.answer,
        timestamp: new Date(),
        suggestions: res.data.suggestions,
      };

      setMessages((m) => [...m, aiMsg]);
    } catch (err) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 2).toString(),
        role: "assistant",
        content:
          "⚠️ Sorry, I couldn't reach the TaxTwin AI server. Please try again.",
        timestamp: new Date(),
      };

      setMessages((m) => [...m, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] max-w-3xl mx-auto">

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${
              m.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                m.role === "user"
                  ? "bg-cyan-500 text-gray-950 font-medium"
                  : "bg-gray-900 border border-gray-800 text-gray-100"
              }`}
            >
              <p className="text-sm leading-relaxed">{m.content}</p>

              {m.suggestions && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {m.suggestions.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => sendMessage(s)}
                      className="text-xs bg-gray-800 hover:bg-gray-700 text-cyan-400 px-3 py-1 rounded-full border border-gray-700 transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Loading animation */}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl px-4 py-3">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Quick Suggestions */}
      <div className="flex gap-2 flex-wrap mb-3">
        {SUGGESTIONS.map((s, i) => (
          <button
            key={i}
            onClick={() => sendMessage(s)}
            className="text-xs text-gray-400 hover:text-cyan-400 bg-gray-900 border border-gray-800 px-3 py-1.5 rounded-full transition-colors"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
          placeholder="Ask about tax deductions, regimes, exemptions..."
          className="flex-1 bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-cyan-500 transition-colors"
        />

        <button
          onClick={() => sendMessage(input)}
          disabled={loading}
          className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-gray-950 font-semibold px-6 rounded-xl transition-colors"
        >
          Send
        </button>
      </div>

    </div>
  );
}