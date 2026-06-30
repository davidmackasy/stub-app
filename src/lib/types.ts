export type SpendEntryStatus = "parsed" | "needs_review" | "confirmed";

export type SpendEntry = {
  id: string;
  createdAt: string;
  purchasedAt: string;
  merchant: string;
  total: number;
  currency: string;
  taxAmount: number | null;
  category: string;
  paymentMethod: string | null;
  notes: string | null;
  sourceImageRef: string;
  rawText: string | null;
  status: SpendEntryStatus;
  isTaxDeductible: boolean | null;
  collectionIds?: string[];
  /** ISO date (YYYY-MM-DD) end of estimated return window; null = none */
  returnableUntil?: string | null;
  returnReminderEnabled?: boolean;
  returnReminderDaysBefore?: number | null;
  /** ISO date (YYYY-MM-DD) end of estimated warranty; null = none */
  warrantyUntil?: string | null;
  warrantyReminderEnabled?: boolean;
  warrantyReminderDaysBefore?: number | null;
  /** ISO datetime when user marked return tracking resolved (receipt kept) */
  returnResolvedAt?: string | null;
  /** ISO datetime when user marked warranty tracking resolved (receipt kept) */
  warrantyResolvedAt?: string | null;
};

export type CollectionKind = "client" | "trip" | "tax_year" | "custom";

export type Collection = {
  id: string;
  name: string;
  description?: string;
  kind: CollectionKind;
  createdAt: string;
};

export type MerchantCategoryRule = {
  id: string;
  merchantKey: string;
  category: string;
  updatedAt: string;
};

export type MilestoneId = "first_10" | "first_export" | "first_1000";

export const MILESTONE_LABELS: Record<MilestoneId, string> = {
  first_10: "First 10 receipts logged",
  first_export: "First statement exported",
  first_1000: "$1,000 tax-ready",
};

export type Category = {
  id: string;
  name: string;
  isDefaultDeductible: boolean;
  createdAt: string;
};

export const DEFAULT_CURRENCY = "CAD";
export const UNCATEGORIZED_CATEGORY = "Uncategorized";

export { DEFAULT_CATEGORIES, OTHER_CATEGORY } from "@/lib/categories";
