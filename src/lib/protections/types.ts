/** Return-window preset lengths in days; null = no return window. */
export type ReturnPreset = "none" | "14" | "30" | "60" | "90" | "custom";

/** Warranty preset lengths in days; null = no warranty. */
export type WarrantyPreset = "none" | "90" | "365" | "730" | "custom";

export type EntryProtection = {
  returnableUntil: string | null;
  returnReminderEnabled: boolean;
  returnReminderDaysBefore: number | null;
  warrantyUntil: string | null;
  warrantyReminderEnabled: boolean;
  warrantyReminderDaysBefore: number | null;
};

export type ProtectionFormState = EntryProtection & {
  returnPreset: ReturnPreset;
  warrantyPreset: WarrantyPreset;
};

export const PROTECTION_DISCLAIMER =
  "Estimated from your purchase date — confirm exact terms with the retailer.";

export const RETURN_REMINDER_OPTIONS = [3, 7] as const;
export const WARRANTY_REMINDER_OPTIONS = [7, 30] as const;
