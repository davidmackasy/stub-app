"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Rollie } from "@/components/mascot/Rollie";
import { getAllEntries } from "@/lib/db/entries";
import { useReloadOnVisible } from "@/hooks/useReloadOnVisible";
import { getSettings } from "@/lib/settings";
import { DEFAULT_SETTINGS } from "@/lib/settings-types";
import { computeStats } from "@/lib/stats";
import {
  PRESET_QUESTIONS,
  ROLLIE_API_UNAVAILABLE,
  answerPresetQuestion,
  buildRollieContext,
  type PresetQuestionId,
  type RollieApiResponse,
} from "@/lib/rollie/answers";
import type { SpendEntry } from "@/lib/types";

const HIDDEN_ON = ["/onboarding", "/review", "/capture", "/entry", "/protection"];

type UiMessage = {
  id: string;
  role: "user" | "rollie";
  text: string;
  options?: string[];
};

function newId() {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function RollieChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<SpendEntry[]>([]);
  const [currency, setCurrency] = useState("CAD");
  const [stats, setStats] = useState(() => computeStats([], DEFAULT_SETTINGS));
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [dataReady, setDataReady] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const hidden = HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  const loadData = useCallback(async () => {
    const [ents, settings] = await Promise.all([getAllEntries(), getSettings()]);
    setEntries(ents);
    setCurrency(ents[0]?.currency ?? settings.defaultCurrency);
    setStats(computeStats(ents, settings));
    setDataReady(true);
  }, []);

  useEffect(() => {
    if (open && !dataReady) loadData();
  }, [open, dataReady, loadData]);

  useReloadOnVisible(() => {
    if (open) loadData();
  });

  useEffect(() => {
    if (open) {
      loadData();
      setTimeout(() => inputRef.current?.focus(), 200);
    }
  }, [open, loadData]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function openChat() {
    setOpen(true);
    if (messages.length === 0) {
      setMessages([
        {
          id: newId(),
          role: "rollie",
          text: "Hi — I'm Rollie. Ask about your receipts, or pick a question below. I read your saved data before I answer.",
        },
      ]);
    }
  }

  function addRollieMessage(res: RollieApiResponse) {
    setMessages((prev) => [
      ...prev,
      {
        id: newId(),
        role: "rollie",
        text: res.message,
        options: res.type === "clarify" ? res.options : undefined,
      },
    ]);
  }

  async function sendToRollie(userText: string, history: UiMessage[]) {
    setLoading(true);
    const chatTurns = history
      .filter((m) => m.role === "user" || (m.role === "rollie" && !m.options))
      .map((m) => ({
        role: m.role === "user" ? ("user" as const) : ("assistant" as const),
        content: m.text,
      }));
    chatTurns.push({ role: "user", content: userText });

    try {
      const res = await fetch("/api/rollie", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: chatTurns,
          context: buildRollieContext(entries, stats, currency, userText),
        }),
      });
      const data = (await res.json()) as RollieApiResponse & { message?: string };
      if (!res.ok) {
        addRollieMessage({
          type: "answer",
          message: data.message ?? ROLLIE_API_UNAVAILABLE,
        });
        return;
      }
      addRollieMessage(data);
    } catch {
      addRollieMessage({
        type: "answer",
        message: ROLLIE_API_UNAVAILABLE,
      });
    } finally {
      setLoading(false);
    }
  }

  function submitUserText(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setInput("");
    const userMsg: UiMessage = { id: newId(), role: "user", text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    sendToRollie(trimmed, [...messages, userMsg]);
  }

  function askPreset(id: PresetQuestionId) {
    const label = PRESET_QUESTIONS.find((q) => q.id === id)?.label ?? "";
    const answer = answerPresetQuestion(id, entries, stats, currency);
    const userMsg: UiMessage = { id: newId(), role: "user", text: label };
    const rollieMsg: UiMessage = { id: newId(), role: "rollie", text: answer };
    setMessages((prev) => [...prev, userMsg, rollieMsg]);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    submitUserText(input);
  }

  if (hidden) return null;

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={openChat}
          aria-label="Chat with Rollie"
          className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full border border-hairline bg-paper-elevated shadow-fab transition active:scale-95 lg:bottom-8 lg:right-8"
        >
          <Rollie size={40} ariaHidden={false} />
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-end p-0 sm:p-4 lg:p-8">
          <button
            type="button"
            aria-label="Close chat"
            className="absolute inset-0 bg-ink/20 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          />
          <div
            role="dialog"
            aria-label="Ask Rollie"
            className="relative flex h-[min(560px,85dvh)] w-full flex-col overflow-hidden rounded-t-2xl border border-hairline bg-paper-elevated shadow-ambient sm:mb-0 sm:max-w-md sm:rounded-2xl"
          >
            <header className="flex shrink-0 items-center gap-3 border-b border-hairline px-4 py-3">
              <div className="rounded-xl border border-hairline bg-paper p-1.5 shadow-contact">
                <Rollie size={40} stamping={loading} ariaHidden={false} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-ink">Ask Rollie</p>
                <p className="text-xs text-clay">
                  {entries.length > 0
                    ? `${entries.length} receipt${entries.length === 1 ? "" : "s"} loaded`
                    : "No receipts yet"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-clay hover:bg-hairline/50"
                aria-label="Close"
              >
                ✕
              </button>
            </header>

            <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
              <div className="space-y-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        msg.role === "user"
                          ? "bg-receipt text-paper shadow-receipt"
                          : "border border-hairline bg-paper text-ink shadow-contact"
                      }`}
                    >
                      {msg.text}
                      {msg.options && msg.options.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {msg.options.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              disabled={loading}
                              onClick={() => submitUserText(opt)}
                              className="rounded-full border border-hairline bg-paper-elevated px-2.5 py-1 text-xs text-receipt hover:border-receipt/40"
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex justify-start" aria-live="polite" aria-busy="true">
                    <div className="flex items-center gap-2 rounded-2xl border border-hairline bg-paper px-3.5 py-2.5 text-sm text-clay">
                      <span>Rollie is typing</span>
                      <span className="inline-flex gap-0.5" aria-hidden="true">
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-clay [animation-delay:0ms]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-clay [animation-delay:150ms]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-clay [animation-delay:300ms]" />
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="shrink-0 border-t border-hairline bg-paper-elevated px-3 py-2">
              <p className="mb-2 px-1 text-[10px] uppercase tracking-wide text-clay">
                Suggested
              </p>
              <div className="mb-2 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {PRESET_QUESTIONS.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    disabled={loading}
                    onClick={() => askPreset(q.id)}
                    className="shrink-0 rounded-full border border-hairline bg-paper px-3 py-1.5 text-xs text-ink shadow-contact hover:border-receipt/40"
                  >
                    {q.label}
                  </button>
                ))}
              </div>
              <form onSubmit={handleSubmit} className="flex gap-2 px-1 pb-1">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about your receipts…"
                  disabled={loading}
                  className="min-w-0 flex-1 rounded-xl border border-hairline bg-paper px-3 py-2.5 text-sm shadow-contact outline-none focus:border-receipt disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="touch-target shrink-0 rounded-xl bg-receipt px-4 py-2.5 text-sm text-paper shadow-receipt disabled:opacity-50"
                >
                  Send
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
