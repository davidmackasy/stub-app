import type { StubStats } from "@/lib/stats";
import { computeCategoryTotals } from "@/lib/db/entries";
import { formatMoney, formatDate, monthKey } from "@/lib/format";
import type { SpendEntry } from "@/lib/types";

export type PresetQuestionId =
  | "total_logged"
  | "this_month"
  | "top_category"
  | "tax_flagged"
  | "total_tax"
  | "receipt_count"
  | "logging_streak"
  | "largest_receipt";

export type PresetQuestion = {
  id: PresetQuestionId;
  label: string;
};

export const PRESET_QUESTIONS: PresetQuestion[] = [
  { id: "total_logged", label: "How much have I logged in total?" },
  { id: "this_month", label: "What did I spend this month?" },
  { id: "top_category", label: "What's my top spending category?" },
  { id: "tax_flagged", label: "What's flagged for tax review?" },
  { id: "total_tax", label: "How much sales tax is recorded?" },
  { id: "receipt_count", label: "How many receipts do I have?" },
  { id: "logging_streak", label: "What's my logging streak?" },
  { id: "largest_receipt", label: "What's my largest receipt?" },
];

function monthTotal(entries: SpendEntry[]): number {
  const now = new Date();
  return entries
    .filter((e) => {
      const d = new Date(e.purchasedAt);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((sum, e) => sum + e.total, 0);
}

export function answerPresetQuestion(
  id: PresetQuestionId,
  entries: SpendEntry[],
  stats: StubStats,
  currency: string
): string {
  if (entries.length === 0) {
    return "You don't have any receipts saved yet. Tap Add screenshot and I'll help you track everything from there.";
  }

  switch (id) {
    case "total_logged": {
      const total = entries.reduce((s, e) => s + e.total, 0);
      return `You've logged ${formatMoney(total, currency)} across ${entries.length} receipt${entries.length === 1 ? "" : "s"}. Every one still has its proof attached.`;
    }
    case "this_month": {
      const total = monthTotal(entries);
      const count = entries.filter((e) => {
        const d = new Date(e.purchasedAt);
        const now = new Date();
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      }).length;
      if (count === 0) {
        return `Nothing logged this month yet — but you have ${entries.length} receipt${entries.length === 1 ? "" : "s"} in your tape from other dates. Check Export with "All saved" to include them.`;
      }
      return `This month you've logged ${formatMoney(total, currency)} across ${count} receipt${count === 1 ? "" : "s"}.`;
    }
    case "top_category": {
      const totals = computeCategoryTotals(entries);
      const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
      if (sorted.length === 0) return "No categories to report yet.";
      const [name, total] = sorted[0];
      return `Your top category is ${name} at ${formatMoney(total, currency)}.`;
    }
    case "tax_flagged": {
      const flagged = entries.filter((e) => e.isTaxDeductible === true);
      if (flagged.length === 0) {
        return "Nothing is flagged for tax review right now. Open any entry and tap Flag for review when you want me to mark it.";
      }
      const total = flagged.reduce((s, e) => s + e.total, 0);
      return `${flagged.length} receipt${flagged.length === 1 ? "" : "s"} flagged for review, totaling ${formatMoney(total, currency)}. These are suggestions only — not tax advice.`;
    }
    case "total_tax": {
      const withTax = entries.filter((e) => e.taxAmount != null && e.taxAmount > 0);
      const total = withTax.reduce((s, e) => s + (e.taxAmount ?? 0), 0);
      if (withTax.length === 0) {
        return "No sales tax recorded yet. If a receipt has tax, I'll pull it in when you scan — or add it on the entry detail screen.";
      }
      return `I have ${formatMoney(total, currency)} in recorded sales tax across ${withTax.length} receipt${withTax.length === 1 ? "" : "s"}.`;
    }
    case "receipt_count": {
      const protectedCount = entries.filter((e) => e.sourceImageRef).length;
      return `You have ${entries.length} saved receipt${entries.length === 1 ? "" : "s"}, and ${protectedCount} still ${protectedCount === 1 ? "has" : "have"} the original screenshot attached.`;
    }
    case "logging_streak": {
      if (stats.loggingStreakWeeks === 0) {
        return "No logging streak yet — add at least one receipt this week to start one.";
      }
      return `You're on a ${stats.loggingStreakWeeks}-week logging streak. Keep it up and tax time won't catch you off guard.`;
    }
    case "largest_receipt": {
      const largest = [...entries].sort((a, b) => b.total - a.total)[0];
      return `Your largest receipt is ${largest.merchant} — ${formatMoney(largest.total, largest.currency)} on ${formatDate(largest.purchasedAt)}.`;
    }
    default:
      return "I'm not sure how to answer that one yet. Try one of the suggested questions.";
  }
}

export function buildRollieContext(entries: SpendEntry[], stats: StubStats, currency: string) {
  const categoryTotals = computeCategoryTotals(entries);
  const byMonth = new Map<string, number>();
  for (const e of entries) {
    const key = monthKey(e.purchasedAt);
    byMonth.set(key, (byMonth.get(key) ?? 0) + e.total);
  }

  return {
    currency,
    entry_count: entries.length,
    total_logged: entries.reduce((s, e) => s + e.total, 0),
    this_month_total: monthTotal(entries),
    tax_ready_total: stats.taxReadyTotal,
    receipts_protected: stats.receiptsProtected,
    logging_streak_weeks: stats.loggingStreakWeeks,
    flagged_count: entries.filter((e) => e.isTaxDeductible === true).length,
    total_tax: entries.reduce((s, e) => s + (e.taxAmount ?? 0), 0),
    categories: Object.entries(categoryTotals)
      .sort((a, b) => b[1] - a[1])
      .map(([name, total]) => ({ name, total })),
    by_month: Object.fromEntries(byMonth),
    recent_entries: entries.slice(0, 12).map((e) => ({
      merchant: e.merchant,
      total: e.total,
      currency: e.currency,
      date: e.purchasedAt.slice(0, 10),
      category: e.category,
      tax_flagged: e.isTaxDeductible === true,
    })),
  };
}
