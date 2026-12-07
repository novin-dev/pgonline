"use client";

import {
  Bot,
  ChevronDown,
  Compass,
  GraduationCap,
  Loader2,
  MapPin,
  MessageCircle,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

/* ------------------------------------------------------------------ */
/*  Quick suggestion chips                                             */
/* ------------------------------------------------------------------ */

const QUICK_QUESTIONS = [
  { icon: MapPin, label: "PG distance from GCU", q: "How far are PGs from GCU campus?" },
  { icon: Compass, label: "PG distance from ADBU", q: "What's the distance from PGs to ADBU Azara?" },
  { icon: GraduationCap, label: "Compare GCU & ADBU area", q: "Compare PG areas near GCU vs ADBU" },
  { icon: Sparkles, label: "Amenities & food guide", q: "What amenities and food facilities do PGs near GCU and ADBU have?" },
] as const;

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

let _msgId = 0;
function nextId(): string {
  return `msg-${Date.now()}-${++_msgId}`;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatMarkdown(text: string): string {
  let html = escapeHtml(text);
  // Bold **text**
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-[#172B4D]">$1</strong>');
  // Convert bullet points
  html = html.replace(/^[•●]\s*/gm, '<span class="text-[#29B887] mr-1">•</span>');
  // Convert lines starting with - to bullets
  html = html.replace(/^-\s+/gm, '<span class="text-[#29B887] mr-1">•</span>');
  return html;
}

/* ------------------------------------------------------------------ */
/*  Typing dots animation                                              */
/* ------------------------------------------------------------------ */

function TypingIndicator() {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#172B4D] to-[#2D4A7A] shadow-sm">
        <Bot className="h-3.5 w-3.5 text-[#FFB547]" />
      </div>
      <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm bg-[#F4F7FB] border border-[#E8EDF5] px-4 py-2.5">
        <span className="h-1.5 w-1.5 rounded-full bg-[#4A5D7A] animate-[bounce_1.4s_ease-in-out_infinite]" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#4A5D7A] animate-[bounce_1.4s_ease-in-out_0.2s_infinite]" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#4A5D7A] animate-[bounce_1.4s_ease-in-out_0.4s_infinite]" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Chat bubble                                                        */
/* ------------------------------------------------------------------ */

function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end px-4 py-1.5 animate-[fadeSlideUp_0.3s_ease-out]">
        <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-[#172B4D] px-4 py-2.5 text-sm text-white leading-relaxed shadow-sm">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2.5 px-4 py-1.5 animate-[fadeSlideUp_0.3s_ease-out]">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#172B4D] to-[#2D4A7A] shadow-sm mt-0.5">
        <Bot className="h-3.5 w-3.5 text-[#FFB547]" />
      </div>
      <div className="max-w-[80%] rounded-2xl rounded-tl-sm bg-[#F4F7FB] border border-[#E8EDF5] px-4 py-2.5 text-sm text-[#2D3B4E] leading-relaxed shadow-sm">
        {message.content.split("\n").map((line, i) => (
          <p
            key={i}
            className={line.trim() === "" ? "h-2" : ""}
            dangerouslySetInnerHTML={{ __html: formatMarkdown(line) }}
          />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export function AIChatbot() {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin") ?? false;

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [showPulse, setShowPulse] = useState(true);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Stop pulse animation after 10 seconds
  useEffect(() => {
    const timer = setTimeout(() => setShowPulse(false), 10000);
    return () => clearTimeout(timer);
  }, []);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isLoading) return;

      const userMsg: ChatMessage = {
        id: nextId(),
        role: "user",
        content: content.trim(),
        timestamp: new Date(),
      };

      const updatedMessages = [...messages, userMsg];
      setMessages(updatedMessages);
      setInput("");
      setIsLoading(true);
      setHasInteracted(true);

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: updatedMessages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
          }),
        });

        const data = await response.json();

        const botMsg: ChatMessage = {
          id: nextId(),
          role: "assistant",
          content: data.reply || "Sorry, I couldn't process that. Please try again!",
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, botMsg]);
      } catch {
        const errorMsg: ChatMessage = {
          id: nextId(),
          role: "assistant",
          content:
            "Oops! I'm having trouble connecting right now. 😅 Please try again in a moment, or message us directly on WhatsApp for immediate help!",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorMsg]);
      } finally {
        setIsLoading(false);
      }
    },
    [messages, isLoading]
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      sendMessage(input);
    },
    [input, sendMessage]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendMessage(input);
      }
    },
    [input, sendMessage]
  );

  if (isAdminRoute) return null;

  return (
    <>
      {/* ---- Chat Window ---- */}
      <div
        className={`fixed bottom-20 right-4 z-50 w-[calc(100vw-2rem)] max-w-[400px] transition-all duration-300 ease-out origin-bottom-right ${
          isOpen
            ? "scale-100 opacity-100 translate-y-0 pointer-events-auto"
            : "scale-95 opacity-0 translate-y-4 pointer-events-none"
        }`}
      >
        <div className="flex flex-col rounded-2xl border border-[#DCE4EE] bg-white shadow-2xl overflow-hidden max-h-[min(600px,calc(100vh-8rem))]">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#172B4D] via-[#1E3A5F] to-[#172B4D] px-4 py-3.5 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm border border-white/20">
                  <Bot className="h-5 w-5 text-[#FFB547]" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#172B4D] bg-[#29B887]" />
              </div>
              <div className="min-w-0">
                <h3 className="font-heading text-sm font-bold text-white leading-tight truncate">
                  PG Buddy
                </h3>
                <p className="text-[10px] text-slate-300 leading-tight">
                  AI Assistant • pgonline
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#FFB547] border border-white/10">
                <Sparkles className="h-2.5 w-2.5" />
                AI
              </span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Minimize chat"
                className="rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-white/15 hover:text-white"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setMessages([]);
                  setHasInteracted(false);
                }}
                aria-label="Close chat"
                className="rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto py-3 min-h-0" style={{ maxHeight: "400px" }}>
            {/* Welcome message */}
            {!hasInteracted && messages.length === 0 && (
              <div className="px-4 py-2 space-y-4 animate-[fadeSlideUp_0.4s_ease-out]">
                <div className="flex items-start gap-2.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#172B4D] to-[#2D4A7A] shadow-sm mt-0.5">
                    <Bot className="h-3.5 w-3.5 text-[#FFB547]" />
                  </div>
                  <div className="rounded-2xl rounded-tl-sm bg-[#F4F7FB] border border-[#E8EDF5] px-4 py-3 text-sm text-[#2D3B4E] leading-relaxed shadow-sm space-y-2">
                    <p>
                      Hey! 👋 I&apos;m <strong className="text-[#172B4D]">PG Buddy</strong>, your AI
                      assistant for finding PG accommodation near GCU &amp; ADBU, Guwahati.
                    </p>
                    <p className="text-xs text-[#5C6F8C]">
                      Ask me about distances, amenities, area safety — anything about student PGs!
                    </p>
                  </div>
                </div>

                {/* Quick question chips */}
                <div className="pl-9 space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                    Quick questions
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_QUESTIONS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => sendMessage(item.q)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE4EE] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#4A5D7A] transition-all hover:border-[#172B4D] hover:bg-[#172B4D] hover:text-white hover:shadow-sm active:scale-95"
                        >
                          <Icon className="h-3 w-3" />
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Chat messages */}
            {messages.map((msg) => (
              <ChatBubble key={msg.id} message={msg} />
            ))}

            {/* Typing indicator */}
            {isLoading && <TypingIndicator />}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="shrink-0 border-t border-[#E8EDF5] bg-white px-3 py-2.5 flex items-end gap-2"
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about PGs, distances, amenities..."
              rows={1}
              disabled={isLoading}
              className="flex-1 resize-none rounded-xl border border-[#DCE4EE] bg-[#F9FAFB] px-3.5 py-2.5 text-sm text-[#172B4D] placeholder:text-[#94A3B8] focus:border-[#172B4D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFB547]/30 disabled:opacity-50 max-h-20 leading-relaxed"
              style={{ minHeight: "40px" }}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#172B4D] text-white transition-all hover:bg-[#0F1D36] disabled:opacity-30 disabled:cursor-not-allowed active:scale-95 shadow-sm"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="shrink-0 bg-[#FAFBFC] border-t border-[#F0F3F7] px-4 py-1.5 text-center">
            <span className="text-[9px] font-medium text-[#B0BAC9]">
              Powered by pgonline AI • Responses may not always be accurate
            </span>
          </div>
        </div>
      </div>

      {/* ---- Floating Action Button ---- */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close chat" : "Open PG Buddy AI assistant"}
        className={`fixed bottom-4 right-4 z-50 flex items-center justify-center rounded-full shadow-lg transition-all duration-300 active:scale-90 ${
          isOpen
            ? "h-12 w-12 bg-[#172B4D] hover:bg-[#0F1D36] rotate-0"
            : "h-14 w-14 bg-gradient-to-br from-[#FFB547] to-[#F5A32B] hover:from-[#F5A32B] hover:to-[#E8961D] hover:shadow-xl"
        }`}
      >
        {isOpen ? (
          <ChevronDown className="h-5 w-5 text-white" />
        ) : (
          <>
            <MessageCircle className="h-6 w-6 text-[#172B4D]" />
            {/* Pulse ring */}
            {showPulse && (
              <span className="absolute inset-0 rounded-full bg-[#FFB547] animate-ping opacity-30" />
            )}
            {/* AI badge */}
            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#172B4D] border-2 border-white shadow-sm">
              <Sparkles className="h-2.5 w-2.5 text-[#FFB547]" />
            </span>
          </>
        )}
      </button>

      {/* ---- CSS Animations ---- */}
      <style jsx global>{`
        @keyframes fadeSlideUp {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </>
  );
}
