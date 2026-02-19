"use client";

import React, { useState, useRef, useEffect } from "react";
import { Trash2 } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };

const CHAT_STORAGE_KEY = "project_assistant_chat_messages";

const DEFAULT_WELCOME: Message[] = [
  {
    role: "assistant",
    content:
      "I'm your Personal assistant. I can explain what the platform does, how users use it, and the main user flows—from a user perspective only. Ask me anything about features, user journeys, or how the system works for users.",
  },
];

function loadMessagesFromStorage(): Message[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    const valid = parsed.every(
      (m) => m && typeof m === "object" && (m.role === "user" || m.role === "assistant") && typeof (m as Message).content === "string"
    );
    if (!valid) return null;
    return parsed as Message[];
  } catch {
    return null;
  }
}

function saveMessagesToStorage(messages: Message[]) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
  } catch {
    // ignore quota or other storage errors
  }
}

function clearChatFromStorage() {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(CHAT_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export default function ProjectAssistantChat() {
  const [messages, setMessages] = useState<Message[]>(DEFAULT_WELCOME);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const hydrated = useRef(false);

  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;
    const stored = loadMessagesFromStorage();
    if (stored) setMessages(stored);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!hydrated.current) return;
    saveMessagesToStorage(messages);
  }, [messages]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    const nextMessages = [...messages, { role: "user" as const, content: text }];
    setMessages(nextMessages);
    setLoading(true);
    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history }),
      });
      const data = await res.json();
      const reply =
        data.reply ||
        "Something went wrong. Please try again.";
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Could not reach the assistant. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    clearChatFromStorage();
    setMessages(DEFAULT_WELCOME);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] min-h-[420px] rounded-2xl border border-[var(--color-sage-200)] bg-[var(--color-cream-50)] shadow-sm overflow-hidden">
      <div className="px-4 py-3 border-b border-[var(--color-sage-200)] bg-[var(--color-cream-100)] flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-[var(--color-sage-800)]">
            Personal assistant
          </h2>
          <p className="text-sm text-[var(--color-sage-600)] mt-0.5">
            Ask how the platform works from a user perspective
          </p>
        </div>
        <button
          type="button"
          onClick={clearChat}
          className="shrink-0 p-2 rounded-lg text-[var(--color-sage-600)] hover:bg-[var(--color-sage-200)] hover:text-[var(--color-sage-800)] transition-colors"
          aria-label="Clear chat"
          title="Clear chat"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
                m.role === "user"
                  ? "bg-[var(--color-coral-500)] text-white"
                  : "bg-white border border-[var(--color-sage-200)] text-[var(--color-sage-800)]"
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{m.content}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl px-4 py-2.5 bg-white border border-[var(--color-sage-200)]">
              <span className="text-sm text-[var(--color-sage-600)]">
                Thinking…
              </span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      <div className="p-4 border-t border-[var(--color-sage-200)] bg-white">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about features, user flow, or how something works..."
            className="flex-1 rounded-xl border border-[var(--color-sage-200)] bg-[var(--color-cream-50)] px-4 py-2.5 text-sm text-[var(--color-sage-800)] placeholder-[var(--color-sage-400)] focus:outline-none focus:ring-2 focus:ring-[var(--color-coral-400)]"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="rounded-xl bg-[var(--color-coral-500)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-coral-600)] disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[var(--color-coral-400)]"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
