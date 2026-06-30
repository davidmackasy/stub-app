import type { SpendEntry } from "@/lib/types";
import { computeCategoryTotals } from "@/lib/db/entries";
import {
  buildProtectionRows,
  type ProtectionRow,
} from "@/lib/protections/list-model";

export type HomeCategoryRow = {
  name: string;
  total: number;
  count: number;
};

export type HomeDashboard = {
  currency: string;
  monthTotal: number;
  monthCount: number;
  allTimeTotal: number;
  allTimeCount: number;
  receiptsProtected: number;
  closingThisWeek: number;
  recentEntries: SpendEntry[];
  categories: HomeCategoryRow[];
  maxCategoryTotal: number;
  urgentProtections: ProtectionRow[];
};

function isThisMonth(iso: string, now: Date): boolean {
  const d = new Date(iso);
  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
}

export function computeHomeDashboard(
  entries: SpendEntry[],
  now = new Date()
): HomeDashboard {
  const currency = entries[0]?.currency ?? "CAD";
  const monthEntries = entries.filter((e) => isThisMonth(e.purchasedAt, now));
  const monthTotal = monthEntries.reduce((sum, e) => sum + e.total, 0);
  const allTimeTotal = entries.reduce((sum, e) => sum + e.total, 0);

  const protectionRows = buildProtectionRows(entries, now);
  const active = protectionRows.filter((r) => !r.isClosed);
  const protectedIds = new Set(active.map((r) => r.entryId));

  const closingThisWeek = active.filter(
    (r) => r.kind === "return" && r.daysLeft >= 0 && r.daysLeft <= 7
  ).length;

  const urgentProtections = active
    .slice()
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, 2);

  const categoryMap = computeCategoryTotals(entries);
  const categories = Object.entries(categoryMap)
    .map(([name, total]) => ({
      name,
      total,
      count: entries.filter((e) => e.category === name).length,
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  const maxCategoryTotal = categories[0]?.total ?? 0;

  return {
    currency,
    monthTotal,
    monthCount: monthEntries.length,
    allTimeTotal,
    allTimeCount: entries.length,
    receiptsProtected: protectedIds.size,
    closingThisWeek,
    recentEntries: entries.slice(0, 6),
    categories,
    maxCategoryTotal,
    urgentProtections,
  };
}

export function timeGreeting(now = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function formatTodayHeading(now = new Date()): string {
  return now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

const CATEGORY_BAR: Record<string, string> = {
  Electronics: "bg-receipt",
  Travel: "bg-sage",
  "Travel & Lodging": "bg-sage",
  Groceries: "bg-amber",
  "Home & Hardware": "bg-[#7A8A5B]",
  "Gas & Fuel": "bg-[#8A6FAE]",
  "Office & Supplies": "bg-[#4F7AA8]",
  "Shopping & Retail": "bg-[#B25A42]",
};

const BAR_FALLBACK = ["bg-receipt", "bg-sage", "bg-amber", "bg-[#4F7AA8]", "bg-[#8A6FAE]"];

export function categoryBarClass(name: string, index: number): string {
  return CATEGORY_BAR[name] ?? BAR_FALLBACK[index % BAR_FALLBACK.length];
}
