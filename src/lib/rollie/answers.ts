import type { StubStats } from "@/lib/stats";
import { computeCategoryTotals } from "@/lib/db/entries";
import { formatMoney, formatDate, monthKey } from "@/lib/format";
import {
  getActiveWarranties,
  getClosingSoonReturns,
  getOpenReturnWindows,
} from "@/lib/protections";
import { computeSpendingInsights } from "@/lib/insights";
import { DEFAULT_SETTINGS } from "@/lib/settings-types";
import type { SpendEntry } from "@/lib/types";

export type PresetQuestionId =
  | "total_logged"
  | "this_month"
  | "top_category"
  | "tax_flagged"
  | "total_tax"
  | "receipt_count"
  | "logging_streak"
  | "largest_receipt"
  | "return_closing"
  | "deductible_logged"
  | "ytd_logged";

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
  { id: "return_closing", label: "What return windows are closing soon?" },
  { id: "deductible_logged", label: "How much is flagged deductible?" },
  { id: "ytd_logged", label: "How much have I logged this year?" },
];

function monthTotal(entries: SpendEntry[], ref = new Date()): number {
  return entries
    .filter((e) => {
      const d = new Date(e.purchasedAt);
      return d.getMonth() === ref.getMonth() && d.getFullYear() === ref.getFullYear();
    })
    .reduce((sum, e) => sum + e.total, 0);
}

function monthEntryCount(entries: SpendEntry[], ref = new Date()): number {
  return entries.filter((e) => {
    const d = new Date(e.purchasedAt);
    return d.getMonth() === ref.getMonth() && d.getFullYear() === ref.getFullYear();
  }).length;
}

function buildMerchantTotals(entries: SpendEntry[]) {
  const map = new Map<
    string,
    { merchant: string; total: number; count: number; lastDate: string }
  >();

  for (const e of entries) {
    const key = e.merchant.trim().toLowerCase();
    const cur = map.get(key) ?? {
      merchant: e.merchant,
      total: 0,
      count: 0,
      lastDate: e.purchasedAt,
    };
    cur.total += e.total;
    cur.count += 1;
    if (e.purchasedAt > cur.lastDate) cur.lastDate = e.purchasedAt;
    map.set(key, cur);
  }

  return [...map.values()].sort((a, b) => b.total - a.total);
}

function findMerchantMatches(entries: SpendEntry[], question: string) {
  const q = question.toLowerCase();
  const words = q.split(/\s+/).filter((w) => w.length > 2);
  const merchants = buildMerchantTotals(entries);

  return merchants
    .filter((m) => {
      const name = m.merchant.toLowerCase();
      if (q.includes(name) || name.includes(q.trim())) return true;
      return words.some((w) => name.includes(w));
    })
    .slice(0, 15)
    .map((m) => ({
      merchant: m.merchant,
      total: m.total,
      count: m.count,
      last_date: m.lastDate.slice(0, 10),
    }));
}

export function answerPresetQuestion(
  id: PresetQuestionId,
  entries: SpendEntry[],
  stats: StubStats,
  currency: string
): string {
  if (entries.length === 0) {
    return "You don't have any receipts saved yet. Use Add screenshot in the header and I'll help you track everything from there.";
  }

  switch (id) {
    case "total_logged": {
      const total = entries.reduce((s, e) => s + e.total, 0);
      return `You've logged ${formatMoney(total, currency)} across ${entries.length} receipt${entries.length === 1 ? "" : "s"}. Every one still has its proof attached.`;
    }
    case "this_month": {
      const now = new Date();
      const total = monthTotal(entries, now);
      const count = monthEntryCount(entries, now);
      const label = now.toLocaleDateString("en-CA", { month: "long", year: "numeric" });
      if (count === 0) {
        return `Nothing in ${label} yet. You have ${entries.length} receipt${entries.length === 1 ? "" : "s"} in other months — ask me "How much have I logged in total?" or name a specific month.`;
      }
      return `In ${label} you've logged ${formatMoney(total, currency)} across ${count} receipt${count === 1 ? "" : "s"}.`;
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
    case "return_closing": {
      const closing = getClosingSoonReturns(entries, 7);
      if (closing.length === 0) {
        return "No return windows closing in the next 7 days — or none are set on your receipts yet.";
      }
      const lines = closing
        .slice(0, 5)
        .map(
          (c) =>
            `${c.entry.merchant} (${c.daysLeft} day${c.daysLeft === 1 ? "" : "s"} left, until ${formatDate(c.entry.returnableUntil!)})`
        );
      return `You have ${closing.length} return window${closing.length === 1 ? "" : "s"} closing within 7 days: ${lines.join("; ")}. These are estimates from purchase dates — confirm with the retailer.`;
    }
    case "deductible_logged": {
      const flagged = entries.filter((e) => e.isTaxDeductible === true);
      const total = flagged.reduce((s, e) => s + e.total, 0);
      if (flagged.length === 0) {
        return "Nothing is flagged for tax review yet. Of what you've logged, $0 is marked deductible — not tax advice.";
      }
      return `Of what you've logged, ${formatMoney(total, currency)} across ${flagged.length} receipt${flagged.length === 1 ? "" : "s"} is flagged for review. That's a heads-up only — not professional tax advice.`;
    }
    case "ytd_logged": {
      const insights = computeSpendingInsights(entries, "year", DEFAULT_SETTINGS);
      return `You've logged ${formatMoney(insights.ytdTotal, currency)} year-to-date across ${insights.entryCount} receipt${insights.entryCount === 1 ? "" : "s"} in the calendar year. That's only what you've captured in Stub.`;
    }
    default:
      return "I'm not sure how to answer that one yet. Try one of the suggested questions.";
  }
}

export function buildRollieContext(
  entries: SpendEntry[],
  stats: StubStats,
  currency: string,
  question?: string
) {
  const now = new Date();
  const categoryTotals = computeCategoryTotals(entries);
  const byMonth = new Map<string, { total: number; count: number }>();
  for (const e of entries) {
    const key = monthKey(e.purchasedAt);
    const cur = byMonth.get(key) ?? { total: 0, count: 0 };
    cur.total += e.total;
    cur.count += 1;
    byMonth.set(key, cur);
  }

  const merchantTotals = buildMerchantTotals(entries);
  const dates = entries.map((e) => e.purchasedAt.slice(0, 10)).sort();

  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const closingReturns = getClosingSoonReturns(entries, 7);
  const openReturns = getOpenReturnWindows(entries);
  const activeWarranties = getActiveWarranties(entries);
  const ytdInsights = computeSpendingInsights(entries, "year", DEFAULT_SETTINGS);

  return {
    currency,
    today: now.toISOString().slice(0, 10),
    entry_count: entries.length,
    total_logged: entries.reduce((s, e) => s + e.total, 0),
    date_range:
      dates.length > 0 ? { earliest: dates[0], latest: dates[dates.length - 1] } : null,
    this_month: {
      label: now.toLocaleDateString("en-CA", { month: "long", year: "numeric" }),
      total: monthTotal(entries, now),
      count: monthEntryCount(entries, now),
    },
    last_month: {
      label: lastMonth.toLocaleDateString("en-CA", { month: "long", year: "numeric" }),
      total: monthTotal(entries, lastMonth),
      count: monthEntryCount(entries, lastMonth),
    },
    tax_ready_total: stats.taxReadyTotal,
    receipts_protected: stats.receiptsProtected,
    logging_streak_weeks: stats.loggingStreakWeeks,
    flagged_count: entries.filter((e) => e.isTaxDeductible === true).length,
    flagged_total: entries
      .filter((e) => e.isTaxDeductible === true)
      .reduce((s, e) => s + e.total, 0),
    ytd_logged_total: ytdInsights.ytdTotal,
    ytd_logged_count: ytdInsights.entryCount,
    protections: {
      return_windows_closing_7d: closingReturns.map((c) => ({
        merchant: c.entry.merchant,
        days_left: c.daysLeft,
        returnable_until: c.entry.returnableUntil,
      })),
      open_return_windows: openReturns.slice(0, 20).map((c) => ({
        merchant: c.entry.merchant,
        days_left: c.daysLeft,
        returnable_until: c.entry.returnableUntil,
      })),
      active_warranties: activeWarranties.slice(0, 20).map((c) => ({
        merchant: c.entry.merchant,
        days_left: c.daysLeft,
        warranty_until: c.entry.warrantyUntil,
      })),
    },
    total_tax: entries.reduce((s, e) => s + (e.taxAmount ?? 0), 0),
    categories: Object.entries(categoryTotals)
      .sort((a, b) => b[1] - a[1])
      .map(([name, total]) => ({ name, total })),
    by_month: Object.fromEntries(
      [...byMonth.entries()].map(([month, data]) => [month, data])
    ),
    top_merchants: merchantTotals.slice(0, 40).map((m) => ({
      merchant: m.merchant,
      total: m.total,
      count: m.count,
    })),
    merchant_matches: question ? findMerchantMatches(entries, question) : [],
    entries: entries.map((e) => ({
      merchant: e.merchant,
      amount: e.total,
      date: e.purchasedAt.slice(0, 10),
      category: e.category,
      tax_flagged: e.isTaxDeductible === true,
      tax_amount: e.taxAmount ?? null,
      returnable_until: e.returnableUntil ?? null,
      warranty_until: e.warrantyUntil ?? null,
    })),
  };
}

/** Shown when the Rollie API is unavailable — chips still work locally. */
export const ROLLIE_API_UNAVAILABLE =
  "I can't reach my brain right now — try the quick questions below.";

export type RollieChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type RollieApiResponse = {
  type: "answer" | "clarify";
  message: string;
  options?: string[];
};
