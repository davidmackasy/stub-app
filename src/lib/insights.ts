import type { AppSettings } from "@/lib/settings-types";
import type { SpendEntry } from "@/lib/types";
import { computeCategoryTotals } from "@/lib/db/entries";

export type InsightsPeriod = "month" | "quarter" | "tax_year" | "year" | "all";

export type MonthlyTrend = {
  month: string;
  label: string;
  total: number;
  count: number;
};

export type SpendingInsights = {
  period: InsightsPeriod;
  periodLabel: string;
  totalLogged: number;
  entryCount: number;
  ytdTotal: number;
  deductibleTotal: number;
  nonDeductibleTotal: number;
  categories: { name: string; total: number; count: number }[];
  monthlyTrend: MonthlyTrend[];
  currency: string;
};

const PERIOD_LABELS: Record<InsightsPeriod, string> = {
  month: "This month",
  quarter: "This quarter",
  tax_year: "Tax year",
  year: "Year to date",
  all: "All logged receipts",
};

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function startOfQuarter(d: Date) {
  const q = Math.floor(d.getMonth() / 3) * 3;
  return new Date(d.getFullYear(), q, 1);
}

function startOfTaxYear(d: Date, taxYearStartMonth: number) {
  const year = d.getMonth() + 1 >= taxYearStartMonth ? d.getFullYear() : d.getFullYear() - 1;
  return new Date(year, taxYearStartMonth - 1, 1);
}

function startOfCalendarYear(d: Date) {
  return new Date(d.getFullYear(), 0, 1);
}

export function getPeriodStart(
  period: InsightsPeriod,
  now: Date,
  settings: AppSettings
): Date | null {
  switch (period) {
    case "month":
      return startOfMonth(now);
    case "quarter":
      return startOfQuarter(now);
    case "tax_year":
      return startOfTaxYear(now, settings.taxYearStartMonth);
    case "year":
      return startOfCalendarYear(now);
    case "all":
      return null;
  }
}

export function filterEntriesByPeriod(
  entries: SpendEntry[],
  period: InsightsPeriod,
  settings: AppSettings,
  now = new Date()
): SpendEntry[] {
  const start = getPeriodStart(period, now, settings);
  if (!start) return entries;
  const startMs = start.getTime();
  return entries.filter((e) => new Date(e.purchasedAt).getTime() >= startMs);
}

function monthKey(iso: string): string {
  return iso.slice(0, 7);
}

function monthLabel(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-CA", { month: "short", year: "numeric" });
}

export function computeSpendingInsights(
  entries: SpendEntry[],
  period: InsightsPeriod,
  settings: AppSettings,
  now = new Date()
): SpendingInsights {
  const filtered = filterEntriesByPeriod(entries, period, settings, now);
  const currency = filtered[0]?.currency ?? entries[0]?.currency ?? settings.defaultCurrency;

  const categoryMap = computeCategoryTotals(filtered);
  const categories = Object.entries(categoryMap)
    .map(([name, total]) => ({
      name,
      total,
      count: filtered.filter((e) => e.category === name).length,
    }))
    .sort((a, b) => b.total - a.total);

  const deductibleTotal = filtered
    .filter((e) => e.isTaxDeductible === true)
    .reduce((s, e) => s + e.total, 0);
  const totalLogged = filtered.reduce((s, e) => s + e.total, 0);

  const ytdEntries = filterEntriesByPeriod(entries, "year", settings, now);
  const ytdTotal = ytdEntries.reduce((s, e) => s + e.total, 0);

  const trendMap = new Map<string, { total: number; count: number }>();
  for (const e of filtered) {
    const key = monthKey(e.purchasedAt);
    const cur = trendMap.get(key) ?? { total: 0, count: 0 };
    cur.total += e.total;
    cur.count += 1;
    trendMap.set(key, cur);
  }

  const monthlyTrend = [...trendMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, data]) => ({
      month,
      label: monthLabel(month),
      total: data.total,
      count: data.count,
    }));

  return {
    period,
    periodLabel: PERIOD_LABELS[period],
    totalLogged,
    entryCount: filtered.length,
    ytdTotal,
    deductibleTotal,
    nonDeductibleTotal: totalLogged - deductibleTotal,
    categories,
    monthlyTrend,
    currency,
  };
}
