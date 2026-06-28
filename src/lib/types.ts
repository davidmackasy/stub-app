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
};

export type Category = {
  id: string;
  name: string;
  isDefaultDeductible: boolean;
  createdAt: string;
};

export const DEFAULT_CURRENCY = "CAD";
export const UNCATEGORIZED_CATEGORY = "Uncategorized";

export const DEFAULT_CATEGORIES: Omit<Category, "id" | "createdAt">[] = [
  { name: "Meals", isDefaultDeductible: false },
  { name: "Software", isDefaultDeductible: true },
  { name: "Supplies", isDefaultDeductible: true },
  { name: "Travel", isDefaultDeductible: true },
  { name: "Other", isDefaultDeductible: false },
];
