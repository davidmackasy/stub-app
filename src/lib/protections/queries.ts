import type { SpendEntry } from "@/lib/types";
import { shouldOfferProtections } from "./consumables";
import { getReturnStatus, getWarrantyStatus } from "./status";

export type ProtectionListItem = {
  entry: SpendEntry;
  kind: "return" | "warranty";
  daysLeft: number;
  label: string;
};

export function entryHasProtection(entry: SpendEntry): boolean {
  return !!(entry.returnableUntil || entry.warrantyUntil);
}

function isEligibleEntry(entry: SpendEntry): boolean {
  if (!entryHasProtection(entry)) return false;
  if (!shouldOfferProtections(entry.category, entry.merchant)) return false;
  return true;
}

function isReturnActive(entry: SpendEntry): boolean {
  return !entry.returnResolvedAt;
}

function isWarrantyActive(entry: SpendEntry): boolean {
  return !entry.warrantyResolvedAt;
}

export function getOpenReturnWindows(entries: SpendEntry[], now = new Date()): ProtectionListItem[] {
  const items: ProtectionListItem[] = [];

  for (const entry of entries) {
    if (!isEligibleEntry(entry) || !entry.returnableUntil || !isReturnActive(entry)) continue;
    const status = getReturnStatus(entry, now);
    if (status.status === "closed" || status.status === "none" || status.daysLeft == null) continue;
    items.push({
      entry,
      kind: "return",
      daysLeft: status.daysLeft,
      label: status.label,
    });
  }

  return items.sort((a, b) => a.daysLeft - b.daysLeft);
}

export function getActiveWarranties(entries: SpendEntry[], now = new Date()): ProtectionListItem[] {
  const items: ProtectionListItem[] = [];

  for (const entry of entries) {
    if (!isEligibleEntry(entry) || !entry.warrantyUntil || !isWarrantyActive(entry)) continue;
    const status = getWarrantyStatus(entry, now);
    if (status.status === "closed" || status.status === "none" || status.daysLeft == null) continue;
    items.push({
      entry,
      kind: "warranty",
      daysLeft: status.daysLeft,
      label: status.label,
    });
  }

  return items.sort((a, b) => a.daysLeft - b.daysLeft);
}

export function getClosingSoonReturns(
  entries: SpendEntry[],
  withinDays = 7,
  now = new Date()
): ProtectionListItem[] {
  return getOpenReturnWindows(entries, now).filter((item) => item.daysLeft <= withinDays);
}

export function entryHasOpenProtection(entry: SpendEntry, now = new Date()): boolean {
  if (!isEligibleEntry(entry)) return false;
  const ret =
    entry.returnableUntil && isReturnActive(entry) ? getReturnStatus(entry, now) : null;
  const war =
    entry.warrantyUntil && isWarrantyActive(entry) ? getWarrantyStatus(entry, now) : null;
  return (
    (ret != null && (ret.status === "open" || ret.status === "closing_soon")) ||
    (war != null && (war.status === "open" || war.status === "closing_soon"))
  );
}

/** Unique entries with at least one open protection, soonest deadline first. */
export function getProtectedEntries(entries: SpendEntry[], now = new Date()): SpendEntry[] {
  const seen = new Set<string>();
  const items: { entry: SpendEntry; soonest: number }[] = [];

  for (const entry of entries) {
    if (!isEligibleEntry(entry) || seen.has(entry.id)) continue;
    const ret =
      entry.returnableUntil && isReturnActive(entry) ? getReturnStatus(entry, now) : null;
    const war =
      entry.warrantyUntil && isWarrantyActive(entry) ? getWarrantyStatus(entry, now) : null;
    const open =
      (ret && ret.status !== "closed" && ret.status !== "none" && ret.daysLeft != null) ||
      (war && war.status !== "closed" && war.status !== "none" && war.daysLeft != null);
    if (!open) continue;

    const soonest = Math.min(
      ret?.daysLeft ?? Number.POSITIVE_INFINITY,
      war?.daysLeft ?? Number.POSITIVE_INFINITY
    );
    seen.add(entry.id);
    items.push({ entry, soonest });
  }

  return items.sort((a, b) => a.soonest - b.soonest).map((i) => i.entry);
}
