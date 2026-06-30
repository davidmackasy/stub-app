import type { SpendEntry } from "@/lib/types";
import { daysBetween, formatProtectionDate } from "./dates";

export type TimeBarModel = {
  kind: "return" | "warranty";
  title: string;
  status: "active" | "closed";
  statusLabel: string;
  daysLeft: number;
  daysSincePurchase: number;
  totalDays: number;
  elapsedPercent: number;
  purchaseLabel: string;
  deadlineLabel: string;
  deadlineCaption: string;
  headline: string;
  subline: string;
};

function daysSincePurchase(purchasedAt: string, now: Date): number {
  const part = purchasedAt?.slice?.(0, 10);
  if (!part) return 0;
  const bought = new Date(part + "T12:00:00");
  if (Number.isNaN(bought.getTime())) return 0;
  const ms = now.getTime() - bought.getTime();
  return Math.max(0, Math.floor(ms / (1000 * 60 * 60 * 24)));
}

function totalWindowDays(purchasedAt: string, deadline: string): number {
  const start = purchasedAt?.slice?.(0, 10);
  const end = deadline?.slice?.(0, 10);
  if (!start || !end) return 1;
  const bought = new Date(start + "T12:00:00");
  const until = new Date(end + "T12:00:00");
  if (Number.isNaN(bought.getTime()) || Number.isNaN(until.getTime())) return 1;
  const ms = until.getTime() - bought.getTime();
  return Math.max(1, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}

export function buildReturnTimeBar(entry: SpendEntry, now = new Date()): TimeBarModel | null {
  if (!entry.returnableUntil) return null;

  const daysLeft = daysBetween(now, entry.returnableUntil);
  const since = daysSincePurchase(entry.purchasedAt, now);
  const total = totalWindowDays(entry.purchasedAt, entry.returnableUntil);
  const closed = daysLeft < 0;
  const elapsedPercent = closed ? 100 : Math.min(100, Math.max(0, (since / total) * 100));

  return {
    kind: "return",
    title: "Return window",
    status: closed ? "closed" : "active",
    statusLabel: closed ? "Closed" : "Active",
    daysLeft,
    daysSincePurchase: since,
    totalDays: total,
    elapsedPercent,
    purchaseLabel: formatProtectionDate(entry.purchasedAt),
    deadlineLabel: formatProtectionDate(entry.returnableUntil),
    deadlineCaption: "return closes",
    headline: closed
      ? `Closed ${Math.abs(daysLeft)} day${Math.abs(daysLeft) === 1 ? "" : "s"} ago`
      : `${daysLeft} day${daysLeft === 1 ? "" : "s"} left`,
    subline: closed
      ? `Return window closed ${Math.abs(daysLeft)} day${Math.abs(daysLeft) === 1 ? "" : "s"} ago`
      : `${since} day${since === 1 ? "" : "s"} since you bought it`,
  };
}

export function buildWarrantyTimeBar(entry: SpendEntry, now = new Date()): TimeBarModel | null {
  if (!entry.warrantyUntil) return null;

  const daysLeft = daysBetween(now, entry.warrantyUntil);
  const since = daysSincePurchase(entry.purchasedAt, now);
  const total = totalWindowDays(entry.purchasedAt, entry.warrantyUntil);
  const closed = daysLeft < 0;
  const elapsedPercent = closed ? 100 : Math.min(100, Math.max(0, (since / total) * 100));

  return {
    kind: "warranty",
    title: "Warranty",
    status: closed ? "closed" : "active",
    statusLabel: closed ? "Closed" : "Active",
    daysLeft,
    daysSincePurchase: since,
    totalDays: total,
    elapsedPercent,
    purchaseLabel: formatProtectionDate(entry.purchasedAt),
    deadlineLabel: formatProtectionDate(entry.warrantyUntil),
    deadlineCaption: "warranty ends",
    headline: closed
      ? `Expired ${Math.abs(daysLeft)} day${Math.abs(daysLeft) === 1 ? "" : "s"} ago`
      : `${daysLeft} days left`,
    subline: closed
      ? `Warranty expired ${Math.abs(daysLeft)} day${Math.abs(daysLeft) === 1 ? "" : "s"} ago`
      : `${since} days since you bought it`,
  };
}
