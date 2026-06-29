"use client";

import { useState } from "react";
import { Rollie } from "@/components/mascot/Rollie";
import {
  PRESET_QUESTIONS,
  answerPresetQuestion,
  buildRollieContext,
  type PresetQuestionId,
} from "@/lib/rollie/answers";
import type { StubStats } from "@/lib/stats";
import type { SpendEntry } from "@/lib/types";

type RollieAssistantProps = {
  entries: SpendEntry[];
  stats: StubStats;
  currency: string;
  compact?: boolean;
};

export function RollieAssistant({ entries, stats, currency, compact }: RollieAssistantProps) {
  const [answer, setAnswer] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<PresetQuestionId | null>(null);
  const [customQuestion, setCustomQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function askPreset(id: PresetQuestionId) {
    setActiveId(id);
    setError(null);
    setAnswer(answerPresetQuestion(id, entries, stats, currency));
  }

  async function askCustom(e: React.FormEvent) {
    e.preventDefault();
    const q = customQuestion.trim();
    if (!q) return;

    setLoading(true);
    setError(null);
    setActiveId(null);
    setAnswer(null);

    try {
      const res = await fetch("/api/rollie", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          context: buildRollieContext(entries, stats, currency),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message ?? "Rollie couldn't answer that right now.");
        return;
      }
      setAnswer(data.answer);
    } catch {
      setError("Something went wrong. Try a suggested question below.");
    } finally {
      setLoading(false);
    }
  }

  const visibleQuestions = compact ? PRESET_QUESTIONS.slice(0, 4) : PRESET_QUESTIONS;

  return (
    <section
      className="rounded-2xl border border-hairline bg-paper-elevated shadow-contact"
      aria-label="Ask Rollie about your receipts"
    >
      <div className="flex items-start gap-3 border-b border-hairline px-4 py-4">
        <div className="shrink-0 rounded-xl border border-hairline bg-paper p-1.5 shadow-contact">
          <Rollie size={48} stamping={loading} ariaHidden={false} />
        </div>
        <div className="min-w-0 pt-1">
          <p className="text-sm text-ink">Ask Rollie</p>
          <p className="mt-0.5 text-xs leading-relaxed text-clay">
            I answer from your saved receipts — amounts, categories, and flags.
          </p>
        </div>
      </div>

      <div className="px-4 py-3">
        <p className="mb-2 text-xs text-clay">Suggested questions</p>
        <div className="flex flex-wrap gap-2">
          {visibleQuestions.map((q) => (
            <button
              key={q.id}
              type="button"
              onClick={() => askPreset(q.id)}
              className={`rounded-full px-3 py-1.5 text-left text-xs transition-colors ${
                activeId === q.id
                  ? "bg-receipt text-paper shadow-receipt"
                  : "border border-hairline bg-paper text-ink shadow-contact hover:border-receipt/40"
              }`}
            >
              {q.label}
            </button>
          ))}
        </div>
      </div>

      {(answer || error || loading) && (
        <div className="mx-4 mb-4 rounded-xl border border-hairline bg-paper px-4 py-3 shadow-contact">
          {loading && <p className="text-sm text-clay">Checking your receipts…</p>}
          {error && (
            <p className="text-sm text-receipt" role="alert">
              {error}
            </p>
          )}
          {answer && !loading && (
            <p className="text-sm leading-relaxed text-ink" role="status">
              {answer}
            </p>
          )}
        </div>
      )}

      {!compact && (
        <form onSubmit={askCustom} className="border-t border-hairline px-4 py-3">
          <label htmlFor="rollie-custom" className="mb-2 block text-xs text-clay">
            Or ask your own
          </label>
          <div className="flex gap-2">
            <input
              id="rollie-custom"
              type="text"
              value={customQuestion}
              onChange={(e) => setCustomQuestion(e.target.value)}
              placeholder="e.g. How much at Starbucks this year?"
              className="min-w-0 flex-1 rounded-xl border border-hairline bg-paper px-3 py-2.5 text-sm shadow-contact outline-none focus:border-receipt"
            />
            <button
              type="submit"
              disabled={loading || !customQuestion.trim()}
              className="touch-target shrink-0 rounded-xl bg-receipt px-4 py-2.5 text-sm text-paper shadow-receipt disabled:opacity-50"
            >
              Ask
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
