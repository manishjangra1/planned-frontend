"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { Bot, X, MessageCircle, Trash2, GripVertical } from "lucide-react";
import { useAppSelector } from "@/app/store/hooks";
import { getRole } from "@/app/store/reducers/life.selector";

type Message = { role: "user" | "assistant"; content: string };

const ASSISTANT_ROLES = ["admin", "sub_admin", "subadmin", "trusted_contact", "legacy_creator"];
const CHAT_STORAGE_KEY = "assistant_chat_messages";
const POSITION_STORAGE_KEY = "assistant_chat_position";
const DRAG_THRESHOLD = 5;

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

function loadPositionFromStorage(): { x: number; y: number } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(POSITION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (
      !parsed ||
      typeof parsed !== "object" ||
      typeof (parsed as { x?: number }).x !== "number" ||
      typeof (parsed as { y?: number }).y !== "number"
    )
      return null;
    return { x: (parsed as { x: number }).x, y: (parsed as { y: number }).y };
  } catch {
    return null;
  }
}

function savePositionToStorage(x: number, y: number) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(POSITION_STORAGE_KEY, JSON.stringify({ x, y }));
  } catch {
    // ignore
  }
}

function AssistantChatPanel({
  onClose,
  onDragStart,
}: {
  onClose: () => void;
  onDragStart?: (e: React.MouseEvent | React.TouchEvent) => void;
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
        <div
          className="flex items-center gap-2 cursor-grab active:cursor-grabbing min-w-0"
          onMouseDown={onDragStart as React.MouseEventHandler<HTMLDivElement>}
          onTouchStart={onDragStart as React.TouchEventHandler<HTMLDivElement>}
          role="button"
          tabIndex={0}
          aria-label="Drag to move chat"
        >
          {onDragStart && (
            <div className="text-[var(--color-text-secondary)] touch-none shrink-0" aria-hidden>
              <GripVertical className="w-4 h-4" />
            </div>
          )}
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
              className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-sm ${
                m.role === "user"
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
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{ clientX: number; clientY: number; startX: number; startY: number } | null>(null);
  const didDragRef = useRef(false);
  const positionRef = useRef<{ x: number; y: number } | null>(null);
  const role = useAppSelector(getRole);

  positionRef.current = position;
  const roleStr = typeof role === "string" ? role : (role as { name?: string })?.name;
  const normalizedRole = roleStr?.toLowerCase();
  const canShow = ASSISTANT_ROLES.includes(normalizedRole ?? "");

  useEffect(() => {
    const stored = loadPositionFromStorage();
    if (stored) setPosition(stored);
  }, []);

  const clampPosition = useCallback((x: number, y: number) => {
    if (typeof window === "undefined") return { x, y };
    const pw = Math.min(380, window.innerWidth - 32);
    const ph = Math.min(520, Math.floor(window.innerHeight * 0.7)) + 56 + 12;
    return {
      x: Math.max(0, Math.min(window.innerWidth - pw, x)),
      y: Math.max(0, Math.min(window.innerHeight - 60, y)),
    };
  }, []);

  const getClientCoords = useCallback((e: MouseEvent | TouchEvent) => {
    if ("touches" in e) return { clientX: e.touches[0].clientX, clientY: e.touches[0].clientY };
    return { clientX: e.clientX, clientY: e.clientY };
  }, []);

  const handleDragStart = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      didDragRef.current = false;
      const coords = getClientCoords(e.nativeEvent);
      let startX: number;
      let startY: number;
      if (position !== null) {
        startX = position.x;
        startY = position.y;
      } else if (wrapperRef.current) {
        const rect = wrapperRef.current.getBoundingClientRect();
        startX = rect.left;
        startY = rect.top;
        setPosition({ x: rect.left, y: rect.top });
      } else {
        return;
      }
      dragStartRef.current = {
        clientX: coords.clientX,
        clientY: coords.clientY,
        startX,
        startY,
      };
      setIsDragging(true);
    },
    [position, getClientCoords]
  );

  useEffect(() => {
    if (!isDragging) return;
    const handleMove = (e: MouseEvent | TouchEvent) => {
      const ref = dragStartRef.current;
      if (!ref) return;
      const coords = getClientCoords(e);
      const dx = coords.clientX - ref.clientX;
      const dy = coords.clientY - ref.clientY;
      const { x, y } = clampPosition(ref.startX + dx, ref.startY + dy);
      setPosition({ x, y });
    };
    const handleEnd = () => {
      const ref = dragStartRef.current;
      const currentPos = positionRef.current;
      if (ref && currentPos !== null) {
        const moved =
          Math.abs(currentPos.x - ref.startX) > DRAG_THRESHOLD ||
          Math.abs(currentPos.y - ref.startY) > DRAG_THRESHOLD;
        didDragRef.current = moved;
        const { x, y } = clampPosition(currentPos.x, currentPos.y);
        savePositionToStorage(x, y);
      }
      dragStartRef.current = null;
      setIsDragging(false);
    };
    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleEnd);
    window.addEventListener("touchmove", handleMove, { passive: true });
    window.addEventListener("touchend", handleEnd);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleEnd);
      window.removeEventListener("touchmove", handleMove);
      window.removeEventListener("touchend", handleEnd);
    };
  }, [isDragging, clampPosition, getClientCoords]);

  const handleButtonPointerDown = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      if (!open) handleDragStart(e);
    },
    [open, handleDragStart]
  );

  const handleButtonClick = useCallback((e: React.MouseEvent) => {
    if (open) {
      setOpen(false);
      return;
    }
    if (!didDragRef.current) setOpen(true);
  }, [open]);

  if (!canShow) return null;

  const wrapperStyle: React.CSSProperties =
    position !== null
      ? { left: position.x, top: position.y }
      : {};
  const wrapperClass =
    "fixed z-[100] flex flex-col items-end gap-0 " +
    (position === null ? "bottom-6 right-6" : "");

  return (
    <div
      ref={wrapperRef}
      className={wrapperClass}
      style={wrapperStyle}
      aria-label="Assistant chat"
    >
      {open && (
        <div
          className="w-[min(100vw-2rem,380px)] h-[min(70vh,520px)] mb-3 animate-fadeIn"
          style={{ animation: "fadeIn 0.25s ease-out" }}
        >
          <AssistantChatPanel onClose={() => setOpen(false)} onDragStart={handleDragStart} />
        </div>
      )}

      <button
        type="button"
        onMouseDown={handleButtonPointerDown}
        onTouchStart={handleButtonPointerDown}
        onClick={handleButtonClick}
        className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-[#425586] to-[#4A90E2] text-white shadow-[0 4px 24px rgba(66,85,134,0.4)] hover:shadow-[0 6px 28px rgba(66,85,134,0.5)] hover:scale-105 active:scale-98 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#4A90E2]/60 focus:ring-offset-2 select-none touch-none"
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
