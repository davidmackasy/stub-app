"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  ReceiptDivider,
  ReceiptRow,
  ReceiptTape,
  groupEntriesByMonth,
} from "@/components/ui/ReceiptRow";
import { getAllCategories, getAllEntries } from "@/lib/db/entries";
import { useReloadOnVisible } from "@/hooks/useReloadOnVisible";
import { emptyFilters, filterEntries, type SearchFilters } from "@/lib/search";
import { formatMoney } from "@/lib/format";
import type { SpendEntry } from "@/lib/types";

export function HistoryClient() {
  const [entries, setEntries] = useState<SpendEntry[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [filters, setFilters] = useState<SearchFilters>(emptyFilters);
  const [taxMode, setTaxMode] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [e, cats] = await Promise.all([getAllEntries(), getAllCategories()]);
    setEntries(e);
    setCategories(cats.map((c) => c.name));
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useReloadOnVisible(load);

  const filtered = useMemo(() => {
    let list = filterEntries(entries, filters);
    if (taxMode) list = list.filter((e) => e.isTaxDeductible === true);
    return list;
  }, [entries, filters, taxMode]);

  const groups = groupEntriesByMonth(filtered);
  const hasActiveFilters = Object.entries(filters).some(([key, value]) => {
    if (key === "deductible") return value !== "all";
    return value !== "";
  });

  return (
    <div className="py-6 lg:py-8">
      <PageHeader
        feature="history"
        title="History"
        subtitle="Search, filter, and review flagged entries"
      />

      <div className="mt-6 space-y-4">
        <input
          type="search"
          placeholder="Search merchant, notes, OCR text…"
          value={filters.query}
          onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
          className="w-full rounded-xl border border-hairline bg-paper-elevated px-4 py-3 text-sm shadow-contact outline-none focus:border-receipt"
        />

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <input
            type="date"
            value={filters.dateFrom}
            onChange={(e) => setFilters((f) => ({ ...f, dateFrom: e.target.value }))}
            className="rounded-xl border border-hairline bg-paper-elevated px-3 py-2.5 text-sm shadow-contact"
          />
          <input
            type="date"
            value={filters.dateTo}
            onChange={(e) => setFilters((f) => ({ ...f, dateTo: e.target.value }))}
            className="rounded-xl border border-hairline bg-paper-elevated px-3 py-2.5 text-sm shadow-contact"
          />
          <select
            value={filters.category}
            onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
            className="rounded-xl border border-hairline bg-paper-elevated px-3 py-2.5 text-sm shadow-contact"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={filters.deductible}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                deductible: e.target.value as SearchFilters["deductible"],
              }))
            }
            className="rounded-xl border border-hairline bg-paper-elevated px-3 py-2.5 text-sm shadow-contact"
          >
            <option value="all">All tax flags</option>
            <option value="yes">Flagged only</option>
            <option value="no">Not flagged</option>
          </select>
        </div>

        <label className="flex items-center justify-between rounded-xl border border-hairline bg-paper-elevated px-4 py-3 shadow-contact">
          <span className="text-sm text-ink">Tax mode — show flagged for review</span>
          <input
            type="checkbox"
            checked={taxMode}
            onChange={(e) => setTaxMode(e.target.checked)}
            className="h-5 w-5 accent-sage"
          />
        </label>

        {taxMode && (
          <p className="rounded-xl bg-sage/10 px-4 py-3 text-sm text-sage">
            Flagged for review. Not a substitute for professional tax advice.
          </p>
        )}

        {(hasActiveFilters || taxMode) && (
          <button
            type="button"
            onClick={() => {
              setFilters(emptyFilters);
              setTaxMode(false);
            }}
            className="text-sm text-receipt"
          >
            Clear all filters
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-receipt border-t-transparent" />
        </div>
      ) : entries.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            withRollie
            title="No entries yet"
            description="Your receipt tape is empty. Add a screenshot to start building history."
            actionLabel="Add screenshot"
            actionHref="/capture"
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            emoji="🔍"
            title="No matching entries"
            description="Try different keywords or clear your filters."
          />
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {groups.map((group) => (
            <section key={group.month}>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm text-ink">{group.month}</h2>
                <span className="font-mono text-sm text-receipt">
                  {formatMoney(group.total, group.currency)}
                </span>
              </div>
              <ReceiptTape>
                {group.items.map((entry, index) => (
                  <div key={entry.id}>
                    {index > 0 && <ReceiptDivider />}
                    <ReceiptRow entry={entry} index={index} showTaxBadge />
                  </div>
                ))}
              </ReceiptTape>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
