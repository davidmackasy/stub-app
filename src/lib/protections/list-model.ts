import type { SpendEntry } from "@/lib/types";
import { shouldOfferProtections } from "./consumables";
import { daysBetween, formatProtectionDate } from "./dates";
import { buildReturnTimeBar, buildWarrantyTimeBar } from "./time-bar";

export type ProtectionTab = "all" | "return" | "warranty" | "closed";
export type ProtectionSort = "soonest" | "recent" | "most_days";

export type ProtectionRow = {
  id: string;
  entryId: string;
  kind: "return" | "warranty";
  entry: SpendEntry;
  name: string;
  retailer: string;
  purchasedIso: string;
  deadlineIso: string;
  daysLeft: number;
  totalDays: number;
  elapsedPercent: number;
  isClosed: boolean;
  isResolved: boolean;
  resolvedAt: string | null;
  reminderEnabled: boolean;
  sourceLabel: string;
  windowLengthLabel: string;
  timelineEndLabel: string;
};

export type ProtectionStats = {
  closingThisWeek: number;
  returnWindowsOpen: number;
  warrantiesActive: number;
  recentlyClosed: number;
};

export type ProtectionTabCounts = {
  all: number;
  return: number;
  warranty: number;
  closed: number;
};

function isEligibleEntry(entry: SpendEntry): boolean {
  if (!entry.returnableUntil && !entry.warrantyUntil) return false;
  return shouldOfferProtections(entry.category, entry.merchant);
}

function captureSourceLabel(entry: SpendEntry): string {
  if (entry.sourceImageRef) return "Screenshot";
  if (entry.rawText?.trim()) return "Receipt scan";
  return "Receipt logged";
}

function windowLengthLabel(kind: "return" | "warranty", totalDays: number): string {
  if (kind === "return") {
    return `${totalDays}-day return window`;
  }
  if (totalDays >= 365) {
    const years = Math.round(totalDays / 365);
    return years === 1 ? "1-year warranty" : `${years}-year warranty`;
  }
  return `${totalDays}-day warranty`;
}

function buildRow(
  entry: SpendEntry,
  kind: "return" | "warranty",
  now: Date
): ProtectionRow | null {
  const bar =
    kind === "return" ? buildReturnTimeBar(entry, now) : buildWarrantyTimeBar(entry, now);
  if (!bar) return null;

  const resolvedAt =
    kind === "return" ? entry.returnResolvedAt ?? null : entry.warrantyResolvedAt ?? null;
  const isResolved = resolvedAt != null;
  const isClosed = isResolved || bar.daysLeft < 0;
  const deadlineIso =
    kind === "return" ? entry.returnableUntil! : entry.warrantyUntil!;

  return {
    id: `${entry.id}-${kind}`,
    entryId: entry.id,
    kind,
    entry,
    name: entry.merchant.trim() || "Unknown merchant",
    retailer: entry.category,
    purchasedIso: entry.purchasedAt.slice(0, 10),
    deadlineIso,
    daysLeft: bar.daysLeft,
    totalDays: bar.totalDays,
    elapsedPercent: bar.elapsedPercent,
    isClosed,
    isResolved,
    resolvedAt,
    reminderEnabled:
      kind === "return"
        ? !!entry.returnReminderEnabled
        : !!entry.warrantyReminderEnabled,
    sourceLabel: `${captureSourceLabel(entry)} · ${formatProtectionDate(entry.purchasedAt)}`,
    windowLengthLabel: windowLengthLabel(kind, bar.totalDays),
    timelineEndLabel: kind === "return" ? "Return by" : "Warranty ends",
  };
}

export function buildProtectionRows(entries: SpendEntry[], now = new Date()): ProtectionRow[] {
  const rows: ProtectionRow[] = [];

  for (const entry of entries) {
    if (!isEligibleEntry(entry)) continue;
    if (entry.returnableUntil) {
      const row = buildRow(entry, "return", now);
      if (row) rows.push(row);
    }
    if (entry.warrantyUntil) {
      const row = buildRow(entry, "warranty", now);
      if (row) rows.push(row);
    }
  }

  return rows;
}

function isRecentlyClosed(row: ProtectionRow, now: Date): boolean {
  if (row.isResolved && row.resolvedAt) {
    const ms = now.getTime() - new Date(row.resolvedAt).getTime();
    return ms <= 30 * 86400000;
  }
  if (!row.isResolved && row.daysLeft < 0) {
    return row.daysLeft >= -30;
  }
  return false;
}

export function getProtectionStats(rows: ProtectionRow[], now = new Date()): ProtectionStats {
  const active = rows.filter((r) => !r.isClosed);
  return {
    closingThisWeek: active.filter(
      (r) => r.kind === "return" && r.daysLeft >= 0 && r.daysLeft <= 7
    ).length,
    returnWindowsOpen: active.filter((r) => r.kind === "return").length,
    warrantiesActive: active.filter((r) => r.kind === "warranty").length,
    recentlyClosed: rows.filter((r) => r.isClosed && isRecentlyClosed(r, now)).length,
  };
}

export function getProtectionTabCounts(rows: ProtectionRow[]): ProtectionTabCounts {
  const active = rows.filter((r) => !r.isClosed);
  return {
    all: active.length,
    return: active.filter((r) => r.kind === "return").length,
    warranty: active.filter((r) => r.kind === "warranty").length,
    closed: rows.filter((r) => r.isClosed).length,
  };
}

export function filterProtectionRows(
  rows: ProtectionRow[],
  tab: ProtectionTab,
  query: string,
  closingThisWeek: boolean
): { filtered: ProtectionRow[]; tabTotal: number } {
  let list = rows.filter((r) => {
    if (tab === "all") return !r.isClosed;
    if (tab === "return") return !r.isClosed && r.kind === "return";
    if (tab === "warranty") return !r.isClosed && r.kind === "warranty";
    return r.isClosed;
  });

  const tabTotal = list.length;
  const q = query.trim().toLowerCase();
  if (q) {
    list = list.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.retailer.toLowerCase().includes(q) ||
        r.entry.merchant.toLowerCase().includes(q)
    );
  }

  if (closingThisWeek && tab !== "closed") {
    list = list.filter((r) => r.daysLeft >= 0 && r.daysLeft <= 7);
  }

  return { filtered: list, tabTotal };
}

export function sortProtectionRows(rows: ProtectionRow[], sort: ProtectionSort): ProtectionRow[] {
  const list = rows.slice();
  if (sort === "soonest") {
    list.sort((a, b) => a.daysLeft - b.daysLeft);
  } else if (sort === "most_days") {
    list.sort((a, b) => b.daysLeft - a.daysLeft);
  } else if (sort === "recent") {
    list.sort(
      (a, b) =>
        new Date(b.entry.createdAt).getTime() - new Date(a.entry.createdAt).getTime()
    );
  }
  return list;
}

/** Days between two ISO date strings (for stats). */
export function daysBetweenDates(from: Date, untilIso: string): number {
  return daysBetween(from, untilIso);
}
