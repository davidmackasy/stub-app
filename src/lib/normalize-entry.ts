import type { SpendEntry } from "@/lib/types";
import { UNCATEGORIZED_CATEGORY } from "@/lib/types";

/** Coerce legacy IndexedDB rows missing newer optional fields. */
export function normalizeSpendEntry(raw: SpendEntry): SpendEntry {
  return {
    ...raw,
    merchant: raw.merchant ?? "",
    category: raw.category ?? UNCATEGORIZED_CATEGORY,
    currency: raw.currency ?? "CAD",
    taxAmount: raw.taxAmount ?? null,
    paymentMethod: raw.paymentMethod ?? null,
    notes: raw.notes ?? null,
    rawText: raw.rawText ?? null,
    isTaxDeductible: raw.isTaxDeductible ?? null,
    collectionIds: raw.collectionIds,
    returnableUntil: raw.returnableUntil ?? null,
    returnReminderEnabled: raw.returnReminderEnabled ?? false,
    returnReminderDaysBefore: raw.returnReminderDaysBefore ?? null,
    warrantyUntil: raw.warrantyUntil ?? null,
    warrantyReminderEnabled: raw.warrantyReminderEnabled ?? false,
    warrantyReminderDaysBefore: raw.warrantyReminderDaysBefore ?? null,
    returnResolvedAt: raw.returnResolvedAt ?? null,
    warrantyResolvedAt: raw.warrantyResolvedAt ?? null,
  };
}
