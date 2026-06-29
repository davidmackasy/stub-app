import type { SpendEntry } from "@/lib/types";
import { daysBetween, formatProtectionDate, formatProtectionMonth } from "./dates";

export type WindowStatus = "none" | "open" | "closing_soon" | "closed";

export type ReturnStatus = {
  status: WindowStatus;
  daysLeft: number | null;
  label: string;
};

export type WarrantyStatus = {
  status: WindowStatus;
  daysLeft: number | null;
  label: string;
};

const CLOSING_SOON_DAYS = 7;

export function getReturnStatus(entry: SpendEntry, now = new Date()): ReturnStatus {
  if (!entry.returnableUntil) {
    return { status: "none", daysLeft: null, label: "No return window set" };
  }

  const daysLeft = daysBetween(now, entry.returnableUntil);

  if (daysLeft < 0) {
    return { status: "closed", daysLeft, label: "Return window closed" };
  }

  if (daysLeft <= CLOSING_SOON_DAYS) {
    const dayWord = daysLeft === 1 ? "day" : "days";
    return {
      status: "closing_soon",
      daysLeft,
      label: `Returnable — ${daysLeft} ${dayWord} left`,
    };
  }

  return {
    status: "open",
    daysLeft,
    label: `Returnable — ${daysLeft} days left`,
  };
}

export function getWarrantyStatus(entry: SpendEntry, now = new Date()): WarrantyStatus {
  if (!entry.warrantyUntil) {
    return { status: "none", daysLeft: null, label: "No warranty set" };
  }

  const daysLeft = daysBetween(now, entry.warrantyUntil);

  if (daysLeft < 0) {
    return { status: "closed", daysLeft, label: "Warranty expired" };
  }

  if (daysLeft <= 30) {
    return {
      status: "closing_soon",
      daysLeft,
      label: `Warranty ending soon — until ${formatProtectionMonth(entry.warrantyUntil)}`,
    };
  }

  return {
    status: "open",
    daysLeft,
    label: `Under warranty until ${formatProtectionMonth(entry.warrantyUntil)}`,
  };
}

export function formatReturnWindowLine(
  returnPresetDays: number | null,
  returnableUntil: string | null
): string {
  if (!returnableUntil) return "No return window";
  const days = returnPresetDays != null ? `${returnPresetDays} days · ` : "";
  return `${days}Returnable until ${formatProtectionDate(returnableUntil)}`;
}

export function formatWarrantyLine(
  warrantyPresetDays: number | null,
  warrantyUntil: string | null
): string {
  if (!warrantyUntil) return "No warranty";
  const label =
    warrantyPresetDays === 365
      ? "1 year"
      : warrantyPresetDays === 730
        ? "2 years"
        : warrantyPresetDays === 90
          ? "90 days"
          : warrantyPresetDays != null
            ? `${warrantyPresetDays} days`
            : "";
  const prefix = label ? `${label} · ` : "";
  return `${prefix}Covered until ${formatProtectionDate(warrantyUntil)}`;
}

export function presetDaysFromReturn(
  preset: string,
  purchasedAt: string,
  customUntil: string | null
): { until: string | null; days: number | null } {
  switch (preset) {
    case "none":
      return { until: null, days: null };
    case "14":
      return { until: addDays(purchasedAt, 14), days: 14 };
    case "30":
      return { until: addDays(purchasedAt, 30), days: 30 };
    case "60":
      return { until: addDays(purchasedAt, 60), days: 60 };
    case "90":
      return { until: addDays(purchasedAt, 90), days: 90 };
    case "custom":
      return { until: customUntil, days: null };
    default:
      return { until: null, days: null };
  }
}

function addDays(purchasedAt: string, days: number): string {
  const base = new Date(purchasedAt.slice(0, 10) + "T12:00:00");
  base.setDate(base.getDate() + days);
  return base.toISOString().slice(0, 10);
}
