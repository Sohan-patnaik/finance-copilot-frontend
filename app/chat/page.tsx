"use client";
import { useState, useRef, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import RecommendationCard from "@/components/ui/RecommendationCard";
import { sendChat } from "../api/route";
import { ChatResponse } from "@/types";
import { Send, Sparkles, TrendingUp, Newspaper, BarChart2 } from "lucide-react";
import clsx from "clsx";

const SUGGESTIONS = [
  "Should I invest in AAPL?",
  "Analyze TSLA stock",
  "Is MSFT a good buy right now?",
  "What is the risk of investing in GOOGL?",
];

interface Message {
  role: "user" | "assistant";
  content: string;
  data?: ChatResponse;
}

function ChatContent() {
  const searchParams = useSearchParams();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState(searchParams.get("q") || "");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (query?: string) => {
    const q = query || input.trim();
    if (!q || loading) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", content: q }]);
    setLoading(true);
    try {
      const data: ChatResponse = await sendChat(q);
      setMessages((m) => [...m, { role: "assistant", content: "", data }]);
    } catch (err: any) {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content:
            err.response?.data?.detail || "Analysis failed. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-bg-primary">
      <Sidebar />
      <main className="ml-56 flex-1 flex flex-col h-screen">
        <div className="px-8 py-5 border-b border-bg-border flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-accent-green-dim border border-accent-green-border flex items-center justify-center">
            <Sparkles size={15} className="text-accent-green" />
          </div>
          <div>
            <h1 className="font-display font-700 text-text-primary">AI Chat</h1>
            <p className="text-text-muted text-xs">
              Ask about any stock — get analysis, not just prices
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full gap-8 animate-fade-in">
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-accent-green-dim border border-accent-green-border flex items-center justify-center mx-auto mb-4">
                  <Sparkles size={28} className="text-accent-green" />
                </div>
                <h2 className="font-display text-xl font-700 text-text-primary">
                  Ask anything about stocks
                </h2>
                <p className="text-text-secondary text-sm mt-2">
                  I analyze market data, news, and fundamentals to give you
                  explainable insights.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 w-full max-w-lg">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="card card-hover p-3 text-left text-sm text-text-secondary hover:text-text-primary transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              className={clsx(
                "animate-fade-up",
                msg.role === "user" ? "flex justify-end" : "",
              )}
            >
              {msg.role === "user" ? (
                <div className="bg-accent-green-dim border border-accent-green-border text-text-primary px-4 py-2.5 rounded-2xl rounded-tr-sm max-w-lg text-sm">
                  {msg.content}
                </div>
              ) : msg.data ? (
                <div className="max-w-2xl w-full">
                  <RecommendationCard data={msg.data} />
                  {msg.data.news_data?.articles &&
                    msg.data.news_data.articles.length > 0 && (
                      <div className="card p-4 mt-3">
                        <div className="flex items-center gap-2 mb-3">
                          <Newspaper size={14} className="text-text-muted" />
                          <span className="text-text-secondary text-xs font-mono uppercase tracking-widest">
                            Related News
                          </span>
                          <span
                            className={clsx(
                              "tag ml-auto",
                              msg.data.news_data.label === "bullish"
                                ? "tag-green"
                                : msg.data.news_data.label === "bearish"
                                  ? "tag-red"
                                  : "tag-gray",
                            )}
                          >
                            {msg.data.news_data.label}
                          </span>
                        </div>
                        <ul className="space-y-2">
                          {msg.data.news_data.articles
                            .slice(0, 3)
                            .map((a, j) => (
                              <li key={j}>
                                <a
                                  href={a.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-sm text-text-secondary hover:text-accent-green transition-colors line-clamp-1"
                                >
                                  {a.headline}
                                </a>
                              </li>
                            ))}
                        </ul>
                      </div>
                    )}
                  {msg.data.fundamentals_data && (
                    <div className="card p-4 mt-3">
                      <div className="flex items-center gap-2 mb-3">
                        <BarChart2 size={14} className="text-text-muted" />
                        <span className="text-text-secondary text-xs font-mono uppercase tracking-widest">
                          Fundamentals
                        </span>
                        {msg.data.fundamentals_data.quality && (
                          <span
                            className={clsx(
                              "tag ml-auto",
                              msg.data.fundamentals_data.quality ===
                                "excellent" ||
                                msg.data.fundamentals_data.quality === "good"
                                ? "tag-green"
                                : msg.data.fundamentals_data.quality === "fair"
                                  ? "tag-amber"
                                  : "tag-red",
                            )}
                          >
                            {msg.data.fundamentals_data.quality}
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          {
                            label: "P/E",
                            value:
                              msg.data.fundamentals_data.pe_ratio?.toFixed(1),
                          },
                          {
                            label: "EPS",
                            value: msg.data.fundamentals_data.eps?.toFixed(2),
                          },
                          {
                            label: "ROE",
                            value: msg.data.fundamentals_data.roe
                              ? `${(msg.data.fundamentals_data.roe * 100).toFixed(1)}%`
                              : null,
                          },
                        ]
                          .filter((f) => f.value)
                          .map(({ label, value }) => (
                            <div
                              key={label}
                              className="bg-bg-secondary rounded-lg p-2.5 text-center"
                            >
                              <p className="text-text-muted text-xs font-mono">
                                {label}
                              </p>
                              <p className="text-text-primary font-mono font-500 text-sm mt-0.5">
                                {value}
                              </p>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="card p-4 text-text-secondary text-sm max-w-lg">
                  {msg.content}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-3 items-center animate-fade-in">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-accent-green animate-bounce"
                    style={{ animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </div>
              <span className="text-text-muted text-xs font-mono">
                Analyzing...
              </span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="px-8 py-4 border-t border-bg-border shrink-0">
          <div className="flex gap-3 max-w-3xl">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
              placeholder="Ask about a stock... e.g. Should I buy AAPL?"
              className="flex-1 px-4 py-3 text-sm"
              disabled={loading}
            />
            <button
              onClick={() => send()}
              disabled={loading || !input.trim()}
              className="btn-primary px-4"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
export default function ChatPage() {
  return (
    <Suspense>
      <ChatContent />
    </Suspense>
  );
}
