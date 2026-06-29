"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { EntryRow } from "@/components/entry/EntryRow";
import { getAllCategories, getAllEntries } from "@/lib/db/entries";
import { useReloadOnVisible } from "@/hooks/useReloadOnVisible";
import { emptyFilters, filterEntries, type SearchFilters } from "@/lib/search";
import type { SpendEntry } from "@/lib/types";

export function SearchClient() {
  const [entries, setEntries] = useState<SpendEntry[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [filters, setFilters] = useState<SearchFilters>(emptyFilters);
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

  const results = useMemo(
    () => filterEntries(entries, filters),
    [entries, filters]
  );

  function updateFilter<K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function clearFilters() {
    setFilters(emptyFilters);
  }

  const hasActiveFilters = Object.entries(filters).some(([key, value]) => {
    if (key === "deductible") return value !== "all";
    return value !== "";
  });

  return (
    <>
      <PageHeader
        feature="search"
        title="Search"
        subtitle="Find entries by merchant, note, or OCR text"
      />

      <div className="space-y-4 px-4 pb-8">
        <input
          type="search"
          placeholder="Search merchant, notes, OCR text…"
          value={filters.query}
          onChange={(e) => updateFilter("query", e.target.value)}
          className="w-full rounded-xl border border-hairline bg-paper-elevated px-4 py-3 text-sm shadow-contact outline-none focus:border-receipt"
        />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs text-clay">From</label>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => updateFilter("dateFrom", e.target.value)}
              className="w-full rounded-xl border border-hairline bg-paper-elevated px-3 py-2.5 text-sm shadow-contact"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-clay">To</label>
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => updateFilter("dateTo", e.target.value)}
              className="w-full rounded-xl border border-hairline bg-paper-elevated px-3 py-2.5 text-sm shadow-contact"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs text-clay">Category</label>
            <select
              value={filters.category}
              onChange={(e) => updateFilter("category", e.target.value)}
              className="w-full rounded-xl border border-hairline bg-paper-elevated px-3 py-2.5 text-sm shadow-contact"
            >
              <option value="">All</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-clay">Deductible</label>
            <select
              value={filters.deductible}
              onChange={(e) =>
                updateFilter("deductible", e.target.value as SearchFilters["deductible"])
              }
              className="w-full rounded-xl border border-hairline bg-paper-elevated px-3 py-2.5 text-sm shadow-contact"
            >
              <option value="all">All</option>
              <option value="yes">Deductible only</option>
              <option value="no">Non-deductible</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs text-clay">Min amount</label>
            <input
              type="number"
              value={filters.amountMin}
              onChange={(e) => updateFilter("amountMin", e.target.value)}
              className="w-full rounded-xl border border-hairline bg-paper-elevated px-3 py-2.5 font-mono text-sm shadow-contact"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-clay">Max amount</label>
            <input
              type="number"
              value={filters.amountMax}
              onChange={(e) => updateFilter("amountMax", e.target.value)}
              className="w-full rounded-xl border border-hairline bg-paper-elevated px-3 py-2.5 font-mono text-sm shadow-contact"
            />
          </div>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-sm text-receipt underline"
          >
            Clear all filters
          </button>
        )}

        {loading ? (
          <div className="flex justify-center py-8">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-receipt border-t-transparent" />
          </div>
        ) : (
          <>
            <p className="text-xs text-clay">
              {results.length} result{results.length !== 1 ? "s" : ""}
            </p>
            {results.length === 0 ? (
              <EmptyState
                withRollie={entries.length === 0 && !hasActiveFilters}
                emoji={entries.length === 0 && !hasActiveFilters ? undefined : "🔍"}
                title={
                  entries.length === 0 && !hasActiveFilters
                    ? "No entries yet"
                    : "No matching entries"
                }
                description={
                  entries.length === 0 && !hasActiveFilters
                    ? "Capture a receipt first, then search it here."
                    : "Try different keywords or clear your filters."
                }
                actionLabel={
                  entries.length === 0 && !hasActiveFilters ? "Add screenshot" : undefined
                }
                actionHref={
                  entries.length === 0 && !hasActiveFilters ? "/capture" : undefined
                }
              />
            ) : (
              <div className="divide-y divide-hairline rounded-2xl bg-paper-elevated shadow-contact">
                {results.map((entry) => (
                  <EntryRow key={entry.id} entry={entry} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
