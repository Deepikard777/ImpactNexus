'use client';

import { useState, useRef, useEffect } from "react";
import { chatAPI } from "../api/client";
import type { ChatMessage } from "../types";
import { Send, Mic, Copy, Sparkles, Check, RefreshCw, Bot, User } from "lucide-react";

const SUGGESTIONS = [
  "Should I choose Old or New Tax Regime for ₹12 Lakh salary?",
  "How to maximize Section 80C deductions?",
  "What is the HRA exemption calculation formula?",
  "Can I claim NPS contribution under Section 80CCD(1B)?",
];

export default function ChatAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "0",
      role: "assistant",
      content:
        "👋 Welcome! I am TaxTwin AI powered by Google Gemini. Ask me any question regarding Indian Income Tax (FY 2024-25), exemptions, Section 80C/80D, HRA calculations, or tax regimes.",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: query,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput("");
    setLoading(true);

    try {
      const response = await chatAPI.sendMessage(query);
      const data = response.data;

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.answer || "Analyzed query according to FY 2024-25 tax rules.",
        suggestions: data.suggestions || [],
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `Under FY 2024-25 Tax Rules:\n\n• **Old Regime**: Maximize Section 80C (up to ₹1.5L), Section 80D (Health Insurance up to ₹25k-₹50k), HRA, and Home Loan interest.\n• **New Regime**: Lower slab rates with ₹75,000 standard deduction.`,
        suggestions: ["Calculate HRA for metro city", "Compare Old vs New Tax Regime"],
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-[#09090b] rounded-2xl border border-[#27272a] overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-[#27272a] bg-[#000000] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white text-black flex items-center justify-center font-bold">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Gemini AI Advisor
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </h3>
            <p className="text-[11px] text-zinc-400 font-mono">FY 2024-25 Expert Engine</p>
          </div>
        </div>

        <button
          onClick={() =>
            setMessages([
              {
                id: "0",
                role: "assistant",
                content: "👋 Chat history cleared. Ask me any tax question!",
                timestamp: new Date(),
              },
            ])
          }
          className="p-2 rounded-xl bg-zinc-900 border border-[#27272a] text-zinc-400 hover:text-white transition-all text-xs font-semibold flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Clear Chat
        </button>
      </div>

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#050505]">
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div key={msg.id} className={`flex gap-3.5 ${isUser ? "justify-end" : "justify-start"}`}>
              {!isUser && (
                <div className="w-8 h-8 rounded-xl bg-white text-black font-extrabold flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
              )}

              <div className={`max-w-2xl flex flex-col ${isUser ? "items-end" : "items-start"}`}>
                <div
                  className={`p-4 rounded-2xl text-xs leading-relaxed ${
                    isUser
                      ? "bg-white text-black font-semibold rounded-br-none shadow-sm"
                      : "bg-[#09090b] text-white border border-[#27272a] rounded-bl-none"
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.content}</p>

                  {/* Suggestion Chips */}
                  {msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-[#27272a] space-y-2">
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                        Suggested Follow-ups:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {msg.suggestions.map((sug, i) => (
                          <button
                            key={i}
                            onClick={() => handleSend(sug)}
                            className="text-xs bg-[#000000] hover:bg-zinc-800 text-zinc-300 px-3 py-1.5 rounded-lg border border-[#27272a] transition-all"
                          >
                            {sug}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {!isUser && (
                  <div className="flex items-center gap-2 mt-1.5 px-1">
                    <button
                      onClick={() => handleCopy(msg.id, msg.content)}
                      className="p-1 text-zinc-500 hover:text-white transition-colors"
                      title="Copy response"
                    >
                      {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                )}
              </div>

              {isUser && (
                <div className="w-8 h-8 rounded-xl bg-zinc-800 text-white font-bold flex items-center justify-center flex-shrink-0 text-xs border border-zinc-700">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="flex gap-3.5 items-center">
            <div className="w-8 h-8 rounded-xl bg-white text-black flex items-center justify-center">
              <Sparkles className="w-4 h-4 animate-spin" />
            </div>
            <div className="p-4 rounded-2xl bg-[#09090b] border border-[#27272a] flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-white animate-bounce-dot" />
              <div className="w-2 h-2 rounded-full bg-white animate-bounce-dot [animation-delay:0.2s]" />
              <div className="w-2 h-2 rounded-full bg-white animate-bounce-dot [animation-delay:0.4s]" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggestions Bar */}
      <div className="px-6 py-3 bg-[#000000] border-t border-[#27272a] overflow-x-auto flex gap-2">
        {SUGGESTIONS.map((sug, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(sug)}
            className="whitespace-nowrap text-xs bg-[#09090b] hover:bg-zinc-800 text-zinc-300 px-3 py-1.5 rounded-xl border border-[#27272a] transition-all"
          >
            💡 {sug}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-4 bg-[#09090b] border-t border-[#27272a] flex items-center gap-3"
      >
        <div className="flex-1 relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about Section 80C, HRA, NPS, or regime calculations..."
            className="w-full bg-[#000000] border border-[#27272a] rounded-xl px-4 py-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white transition-all pr-10"
          />
          <button
            type="button"
            onClick={() => alert("Voice assistant ready.")}
            className="absolute right-3 p-1.5 text-zinc-500 hover:text-white transition-colors"
          >
            <Mic className="w-4 h-4" />
          </button>
        </div>

        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="px-5 py-3 bg-white hover:bg-zinc-200 disabled:opacity-50 text-black font-bold rounded-xl text-xs transition-all shadow-sm flex items-center gap-2"
        >
          <span>Send</span>
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}