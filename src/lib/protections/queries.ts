import type { SpendEntry } from "@/lib/types";
import { getReturnStatus, getWarrantyStatus } from "./status";

export type ProtectionListItem = {
  entry: SpendEntry;
  kind: "return" | "warranty";
  daysLeft: number;
  label: string;
};

export function getOpenReturnWindows(entries: SpendEntry[], now = new Date()): ProtectionListItem[] {
  const items: ProtectionListItem[] = [];

  for (const entry of entries) {
    if (!entry.returnableUntil) continue;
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
    if (!entry.warrantyUntil) continue;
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
  const ret = getReturnStatus(entry, now);
  const war = getWarrantyStatus(entry, now);
  return ret.status === "open" || ret.status === "closing_soon" || war.status === "open" || war.status === "closing_soon";
}
