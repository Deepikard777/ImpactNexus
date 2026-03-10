import { useState, useRef, useEffect } from "react";
import { chatAPI } from "../api/client";
import type { ChatMessage } from "../types";
import { Send, Mic, ThumbsUp, ThumbsDown, Copy, Share2, Sparkles } from "lucide-react";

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

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] max-w-4xl mx-auto">

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-6 mb-4 pr-2">
        {messages.map((m) => (
          <div key={m.id} className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}>

            {/* AI avatar */}
            {m.role === "assistant" && (
              <div className="flex-shrink-0 w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center mt-1">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
            )}

            <div className={`max-w-[75%] ${m.role === "user" ? "order-first" : ""}`}>
              {/* Name + Time header */}
              <div className={`flex items-center gap-2 mb-1.5 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <span className="text-[13px] font-semibold text-slate-700">
                  {m.role === "user" ? "You" : "TaxTwin AI"}
                </span>
                <span className="text-[11px] text-slate-400">{formatTime(m.timestamp)}</span>
              </div>

              {/* Message bubble */}
              <div
                className={`rounded-2xl px-5 py-3.5 text-[14px] leading-relaxed ${m.role === "user"
                    ? "bg-slate-100 text-slate-800 rounded-tr-md"
                    : "bg-white border border-surface-border text-slate-700 shadow-card rounded-tl-md"
                  }`}
              >
                <p className="whitespace-pre-wrap">{m.content}</p>

                {m.suggestions && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {m.suggestions.map((s, i) => (
                      <button
                        key={i}
                        onClick={() => sendMessage(s)}
                        className="text-[12px] bg-primary-50 hover:bg-primary-100 text-primary-700 px-3 py-1.5 rounded-full transition-colors border border-primary-200 font-medium"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* AI reaction buttons */}
              {m.role === "assistant" && m.id !== "0" && (
                <div className="flex items-center gap-1 mt-2">
                  {[ThumbsUp, ThumbsDown, Copy, Share2].map((Icon, i) => (
                    <button key={i} className="p-1.5 rounded-md hover:bg-slate-100 transition-colors text-slate-400 hover:text-slate-600 border-0 bg-transparent">
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* User avatar */}
            {m.role === "user" && (
              <div className="flex-shrink-0 w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mt-1">
                <span className="text-white text-xs font-bold">JD</span>
              </div>
            )}
          </div>
        ))}

        {/* Loading animation */}
        {loading && (
          <div className="flex gap-3 justify-start">
            <div className="flex-shrink-0 w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="bg-white border border-surface-border rounded-2xl rounded-tl-md px-5 py-4 shadow-card">
              <div className="flex gap-1.5">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-primary-400 rounded-full animate-bounce"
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
            className="text-[12px] text-slate-500 hover:text-primary-600 bg-white border border-surface-border hover:border-primary-300 px-4 py-2 rounded-full transition-all font-medium shadow-card"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="bg-white border border-surface-border rounded-2xl flex items-center gap-2 px-4 py-2 shadow-card">
        <Sparkles className="w-5 h-5 text-primary-500 flex-shrink-0" />
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
          placeholder="Ask TaxTwin anything about your finances..."
          className="flex-1 bg-transparent text-[14px] text-slate-700 placeholder-slate-400 outline-none border-0 py-2"
        />

        <button className="p-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-400 border-0 bg-transparent">
          <Mic className="w-5 h-5" />
        </button>

        <button
          onClick={() => sendMessage(input)}
          disabled={loading}
          className="bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white p-2.5 rounded-xl transition-colors border-0 shadow-md shadow-primary-600/20"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

      {/* Disclaimer */}
      <p className="text-center text-[10px] text-slate-400 mt-2 tracking-wide uppercase">
        TaxTwin AI can make mistakes. Verify important financial decisions with a professional.
      </p>
    </div>
  );
}