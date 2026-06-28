import type { SpendEntry } from "@/lib/types";

export type SearchFilters = {
  query: string;
  dateFrom: string;
  dateTo: string;
  category: string;
  deductible: "all" | "yes" | "no";
  amountMin: string;
  amountMax: string;
};

export const emptyFilters: SearchFilters = {
  query: "",
  dateFrom: "",
  dateTo: "",
  category: "",
  deductible: "all",
  amountMin: "",
  amountMax: "",
};

export function filterEntries(
  entries: SpendEntry[],
  filters: SearchFilters
): SpendEntry[] {
  return entries.filter((entry) => {
    if (filters.query) {
      const q = filters.query.toLowerCase();
      const haystack = [
        entry.merchant,
        entry.notes ?? "",
        entry.rawText ?? "",
        entry.category,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    if (filters.dateFrom) {
      const from = new Date(filters.dateFrom);
      if (new Date(entry.purchasedAt) < from) return false;
    }

    if (filters.dateTo) {
      const to = new Date(filters.dateTo);
      to.setHours(23, 59, 59, 999);
      if (new Date(entry.purchasedAt) > to) return false;
    }

    if (filters.category && entry.category !== filters.category) return false;

    if (filters.deductible === "yes" && entry.isTaxDeductible !== true) return false;
    if (filters.deductible === "no" && entry.isTaxDeductible === true) return false;

    if (filters.amountMin) {
      const min = parseFloat(filters.amountMin);
      if (!Number.isNaN(min) && entry.total < min) return false;
    }

    if (filters.amountMax) {
      const max = parseFloat(filters.amountMax);
      if (!Number.isNaN(max) && entry.total > max) return false;
    }

    return true;
  });
}
