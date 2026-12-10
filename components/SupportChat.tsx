"use client";

import * as React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, SendHorizonal, Trash2, X } from "lucide-react";
import {
  SUPPORT_GREETING,
  SUPPORT_QUICK_REPLIES,
  getSupportAnswer,
  type SupportLink,
} from "@/lib/supportFaq";

interface ChatMessage {
  role: "user" | "bot";
  text: string;
  links?: SupportLink[];
}

const CHAT_STORAGE_KEY = "internbd_support_chat";
const COOKIE_STORAGE_KEY = "internbd_cookies";

function greetingMessage(): ChatMessage {
  return { role: "bot", text: SUPPORT_GREETING.text, links: SUPPORT_GREETING.links };
}

function readCookieDismissed(): boolean {
  try {
    return localStorage.getItem(COOKIE_STORAGE_KEY) !== null;
  } catch {
    return true;
  }
}

function loadMessages(): ChatMessage[] {
  if (typeof window === "undefined") return [greetingMessage()];
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return [greetingMessage()];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) return [greetingMessage()];
    const valid = parsed.filter(
      (m): m is ChatMessage =>
        typeof m === "object" &&
        m !== null &&
        ((m as ChatMessage).role === "user" || (m as ChatMessage).role === "bot") &&
        typeof (m as ChatMessage).text === "string" &&
        ((m as ChatMessage).links === undefined || Array.isArray((m as ChatMessage).links))
    );
    return valid.length > 0 ? valid.slice(-60) : [greetingMessage()];
  } catch {
    return [greetingMessage()];
  }
}

export function SupportChat() {
  const pathname = usePathname();
  const isInternshipDetail = pathname?.startsWith("/internship/") ?? false;
  const isAdmin = pathname?.startsWith("/admin") ?? false;

  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [cookieReady, setCookieReady] = useState<boolean>(() =>
    typeof window !== "undefined" ? readCookieDismissed() : false
  );
  const [messages, setMessages] = useState<ChatMessage[]>(loadMessages);

  const rootRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<number | null>(null);

  // Wait until the cookie notice has been dismissed, so the launcher
  // does not overlap it. Poll + storage event (CookieNotice writes
  // "internbd_cookies" in the same tab, so polling is required).
  useEffect(() => {
    if (cookieReady) return;
    const check = () => {
      if (readCookieDismissed()) setCookieReady(true);
    };
    check();
    if (readCookieDismissed()) return;
    const id = window.setInterval(check, 800);
    window.addEventListener("storage", check);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("storage", check);
    };
  }, [cookieReady]);

  // Persist conversation (cap 60 messages).
  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-60)));
    } catch {
      // storage unavailable (private mode etc.) - chat still works in memory
    }
  }, [messages]);

  // Scroll to bottom on new message / typing / open.
  useEffect(() => {
    const el = messagesRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing, open]);

  // Focus input when opened.
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Close on outside click while open (panel + launcher live inside rootRef).
  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Cancel a pending bot reply on unmount.
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current !== null) window.clearTimeout(typingTimeoutRef.current);
    };
  }, []);

  const sendMessage = useCallback(
    (raw: string) => {
      const text = raw.trim();
      if (!text || typing) return;
      setMessages((prev) => [...prev, { role: "user", text }]);
      setInput("");
      setTyping(true);
      typingTimeoutRef.current = window.setTimeout(() => {
        const answer = getSupportAnswer(text);
        setMessages((prev) => [...prev, { role: "bot", text: answer.text, links: answer.links }]);
        setTyping(false);
        typingTimeoutRef.current = null;
      }, 650);
    },
    [typing]
  );

  const clearConversation = useCallback(() => {
    if (typingTimeoutRef.current !== null) {
      window.clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
    setTyping(false);
    setMessages([greetingMessage()]);
    setInput("");
  }, []);

  const hasUserMessage = messages.some((m) => m.role === "user");

  if (isAdmin || !cookieReady) return null;

  const panelBottomClass = isInternshipDetail ? "bottom-[168px] lg:bottom-[84px]" : "bottom-[84px]";
  const launcherBottomClass = isInternshipDetail ? "bottom-24 lg:bottom-4" : "bottom-4";

  return (
    <div ref={rootRef}>
      {open && (
        <div
          role="dialog"
          aria-label="InternBD support chat"
          className={`fixed right-4 z-[60] w-[min(384px,calc(100vw-32px))] max-h-[min(620px,78vh)] bg-card border border-border rounded-xl shadow-md flex flex-col overflow-hidden ${panelBottomClass}`}
        >
          <div className="px-4 py-3 border-b border-border flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-[15px] text-foreground">InternBD Support</p>
              <p className="text-xs text-muted-foreground">Instant answers · Bangla &amp; English</p>
            </div>
            <button
              type="button"
              onClick={clearConversation}
              aria-label="Clear conversation"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Trash2 className="h-[18px] w-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close support chat"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <X className="h-[18px] w-[18px]" />
            </button>
          </div>

          <div
            ref={messagesRef}
            aria-live="polite"
            className="flex-1 overflow-y-auto p-3 space-y-2 bg-background min-h-[180px]"
          >
            {messages.map((m, i) =>
              m.role === "bot" ? (
                <div key={i} className="flex">
                  <div className="bg-secondary text-foreground rounded-xl rounded-bl-sm px-3 py-2 text-sm leading-relaxed max-w-[88%]">
                    <p>{m.text}</p>
                    {m.links && m.links.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {m.links.map((link) => (
                          <Link
                            key={link.href + link.label}
                            href={link.href}
                            className="inline-flex items-center h-8 px-2.5 rounded-full border border-border bg-card text-xs font-medium text-primary transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                          >
                            {link.label}
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : (
                <div key={i} className="flex justify-end">
                  <div className="bg-primary text-white rounded-xl rounded-br-sm px-3 py-2 text-sm leading-relaxed max-w-[88%]">
                    {m.text}
                  </div>
                </div>
              )
            )}
            {typing ? (
              <div className="flex" aria-label="Support is typing">
                <div className="bg-secondary text-foreground rounded-xl rounded-bl-sm px-3 py-2.5 max-w-[88%]">
                  <span className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground animate-pulse" />
                    <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground animate-pulse [animation-delay:150ms]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground animate-pulse [animation-delay:300ms]" />
                  </span>
                </div>
              </div>
            ) : null}
          </div>

          {!hasUserMessage ? (
            <div className="border-t border-border px-3 py-2 flex gap-1.5 overflow-x-auto bg-card">
              {SUPPORT_QUICK_REPLIES.map((reply) => (
                <button
                  key={reply}
                  type="button"
                  onClick={() => sendMessage(reply)}
                  className="inline-flex h-9 shrink-0 items-center px-3 rounded-full border border-border bg-card text-xs font-medium text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {reply}
                </button>
              ))}
            </div>
          ) : null}

          <form
            className="border-t border-border p-2 flex gap-2 bg-card"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question…"
              aria-label="Type your question"
              className="flex-1 h-11 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              type="submit"
              disabled={!input.trim() || typing}
              aria-label="Send message"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary text-white transition-colors duration-150 hover:bg-primary/90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <SendHorizonal className="h-5 w-5" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open support chat"
        aria-expanded={open}
        className={`fixed right-4 z-[60] h-[52px] w-[52px] rounded-full bg-primary text-white shadow-sm flex items-center justify-center transition-colors duration-150 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${launcherBottomClass}`}
      >
        <MessageCircle className="h-6 w-6" />
      </button>
    </div>
  );
}
