"use client";

import React, { useState, useRef, useEffect } from "react";
import { Bot, X, MessageCircle, Trash2 } from "lucide-react";
import { useAppSelector } from "@/app/store/hooks";
import { getRole } from "@/app/store/reducers/life.selector";

type Message = { role: "user" | "assistant"; content: string };

const ASSISTANT_ROLES = ["admin", "sub_admin", "subadmin", "trusted_contact", "legacy_creator"];
const CHAT_STORAGE_KEY = "assistant_chat_messages";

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

function AssistantChatPanel({
  onClose,
}: {
  onClose: () => void;
}) {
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
      const reply = data.reply || "Something went wrong. Please try again.";
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Could not reach the assistant. Please try again." },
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
    <div className="flex flex-col w-full h-full min-h-0 rounded-2xl overflow-hidden bg-[var(--color-bg-soft-white)] border-2 border-[var(--custom-primary-light)]/50 shadow-[var(--shadow-large)]">
      <div className="flex items-center justify-between shrink-0 px-4 py-3 bg-gradient-to-r from-[var(--custom-primary)]/15 to-[var(--custom-primary-light)]/20 border-b-2 border-[var(--custom-primary-light)]/40">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--custom-primary)] to-[var(--custom-primary-light)] flex items-center justify-center shadow-[var(--shadow-soft)] shrink-0">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-[var(--color-text-primary)] truncate">
              Personal Assistant
            </h3>
            <p className="text-xs text-[var(--color-text-secondary)] truncate">
              Ask about features & user flows
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={clearChat}
            className="p-2 rounded-lg text-[var(--color-text-secondary)] hover:bg-[var(--custom-primary-light)]/15 hover:text-[var(--color-text-primary)] transition-colors"
            aria-label="Clear chat"
            title="Clear chat"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[var(--color-text-secondary)] hover:bg-[var(--custom-primary-light)]/15 hover:text-[var(--color-text-primary)] transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-0">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-sm ${m.role === "user"
                  ? "bg-gradient-to-br from-[var(--custom-primary)] to-[var(--custom-primary-light)] text-white shadow-[var(--shadow-soft)]"
                  : "bg-[var(--color-bg-mist)] border-2 border-[var(--custom-primary-light)]/25 text-[var(--color-text-primary)]"
                }`}
            >
              <p className="whitespace-pre-wrap">{m.content}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl px-3.5 py-2.5 bg-[var(--color-bg-mist)] border-2 border-[var(--custom-primary-light)]/25">
              <span className="text-sm text-[var(--color-text-secondary)] animate-pulse">
                Thinking…
              </span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      <div className="shrink-0 p-3 border-t-2 border-[var(--custom-primary-light)]/40 bg-[var(--color-bg-mist)]/80">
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
            placeholder="Ask about features or user flow..."
            className="flex-1 rounded-xl border-2 border-[var(--custom-primary-light)]/40 bg-white px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-light)] focus:outline-none focus:ring-2 focus:ring-[var(--custom-primary-light)]/50 focus:border-[var(--custom-primary-light)]"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="rounded-xl bg-gradient-to-r from-[var(--custom-primary)] to-[var(--custom-primary-light)] px-4 py-2.5 text-sm font-medium text-white shadow-[var(--shadow-soft)] hover:opacity-95 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[var(--custom-primary-light)]/50 transition-opacity"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

export default function FloatingAssistantChat() {
  const [open, setOpen] = useState(false);
  const role = useAppSelector(getRole);

  const roleStr = typeof role === "string" ? role : (role as { name?: string })?.name;
  const normalizedRole = roleStr?.toLowerCase();
  const canShow = ASSISTANT_ROLES.includes(normalizedRole ?? "");

  if (!canShow) return null;

  return (
    <div
      className="fixed z-[100] flex flex-col items-end gap-0 bottom-20 right-6"
      aria-label="Assistant chat"
    >
      {open && (
        <div
          className="w-[min(100vw-2rem,380px)] h-[min(70vh,520px)] mb-3 animate-fadeIn"
          style={{ animation: "fadeIn 0.25s ease-out" }}
        >
          <AssistantChatPanel onClose={() => setOpen(false)} />
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-[#425586] to-[#4A90E2] text-white shadow-[0_4px_24px_rgba(66,85,134,0.4)] hover:shadow-[0_6px_28px_rgba(66,85,134,0.5)] hover:scale-105 active:scale-98 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#4A90E2]/60 focus:ring-offset-2"
        aria-label={open ? "Close assistant" : "Open assistant"}
      >
        {open ? (
          <X className="w-6 h-6" />
        ) : (
          <MessageCircle className="w-6 h-6" />
        )}
      </button>
    </div>
  );
}
