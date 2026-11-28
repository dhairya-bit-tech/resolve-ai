import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { api } from "../services/api";
import { Bot, Send, Shield, BookOpen, AlertCircle, Sparkles, ExternalLink } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
  citations?: any[];
  isSufficient?: boolean;
}

export function AssistantPage() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I am ResolveAI's Consumer Rights Assistant. I provide statutory guidance grounded in the Consumer Protection Act, 2019, Central Consumer Protection Authority (CCPA) regulations, and E-Commerce Rules, 2020. How can I assist you with your consumer grievance today?",
      isSufficient: true,
    },
  ]);

  const askMutation = useMutation({
    mutationFn: async (queryText: string) => {
      const res = await api.post("/ai/ask", { question: queryText });
      return res.data.data;
    },
    onSuccess: (data) => {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer,
          citations: data.citations,
          isSufficient: data.isSufficientEvidence,
        },
      ]);
    },
    onError: (err: any) => {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Error: ${err.response?.data?.error?.message || "Failed to retrieve grounded answer."}`,
          isSufficient: false,
        },
      ]);
    },
  });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || askMutation.isPending) return;

    const userQ = question.trim();
    setMessages((prev) => [...prev, { role: "user", content: userQ }]);
    setQuestion("");
    askMutation.mutate(userQ);
  };

  const handleSuggestedClick = (suggested: string) => {
    setMessages((prev) => [...prev, { role: "user", content: suggested }]);
    askMutation.mutate(suggested);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">
              Grounded Consumer Rights AI Assistant
            </h1>
            <p className="text-xs text-slate-500">
              Grounded exclusively in Consumer Protection Act, 2019 & E-Commerce Rules
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
          <Shield className="w-3.5 h-3.5" />
          pgvector RAG Verified
        </span>
      </div>

      {/* Chat Messages Log */}
      <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 overflow-y-auto space-y-4">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-2xl rounded-2xl p-4 text-sm leading-relaxed ${
                m.role === "user"
                  ? "bg-brand-600 text-white"
                  : "bg-slate-50 border border-slate-200 text-slate-800"
              }`}
            >
              <p className="whitespace-pre-wrap">{m.content}</p>

              {/* Citations Box */}
              {m.citations && m.citations.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-200/60 space-y-1.5">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5" />
                    Verified Citations & Statutory References
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {m.citations.map((c: any, cIdx: number) => (
                      <div
                        key={cIdx}
                        className="text-xs p-2 rounded-lg bg-white border border-slate-200 text-slate-700 flex items-center justify-between"
                      >
                        <div>
                          <span className="font-semibold text-brand-700">{c.sourceTitle}</span>
                          <span className="text-slate-400 ml-1.5">• {c.section}</span>
                        </div>
                        <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                          Relevance: {(c.relevanceScore * 100).toFixed(0)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {askMutation.isPending && (
          <div className="flex justify-start">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-slate-500 text-xs flex items-center gap-2">
              <Bot className="w-4 h-4 text-brand-600 animate-spin" />
              <span>Querying verified legal corpus and generating cited statutory answer...</span>
            </div>
          </div>
        )}
      </div>

      {/* Suggested Quick Queries */}
      <div className="py-2 flex items-center gap-2 overflow-x-auto text-xs">
        <span className="text-slate-400 font-semibold flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5" /> Try:
        </span>
        <button
          type="button"
          onClick={() => handleSuggestedClick("What constitutes a deficiency in service under CPA 2019?")}
          className="px-3 py-1 bg-white hover:bg-slate-50 border border-slate-200 rounded-full text-slate-600 truncate"
        >
          What constitutes deficiency in service?
        </button>
        <button
          type="button"
          onClick={() => handleSuggestedClick("What are the mandatory duties of an e-commerce seller regarding refunds in India?")}
          className="px-3 py-1 bg-white hover:bg-slate-50 border border-slate-200 rounded-full text-slate-600 truncate"
        >
          E-Commerce refund rules in India
        </button>
        <button
          type="button"
          onClick={() => handleSuggestedClick("Can a company refuse warranty without technical inspection?")}
          className="px-3 py-1 bg-white hover:bg-slate-50 border border-slate-200 rounded-full text-slate-600 truncate"
        >
          Warranty refusal without inspection
        </button>
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSend} className="mt-1 flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask any question regarding Indian consumer protection statutes or merchant liabilities..."
          className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none shadow-sm"
        />
        <button
          type="submit"
          disabled={!question.trim() || askMutation.isPending}
          className="px-5 py-3 rounded-xl bg-brand-600 text-white font-semibold text-sm hover:bg-brand-500 disabled:opacity-50 shadow-sm flex items-center gap-1.5 transition-colors"
        >
          <Send className="w-4 h-4" />
          <span>Ask</span>
        </button>
      </form>
    </div>
  );
}
