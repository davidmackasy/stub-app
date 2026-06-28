"use client";

import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { EntryRow } from "@/components/entry/EntryRow";
import { getAllCategories, getAllEntries, getImage } from "@/lib/db/entries";
import {
  downloadBlob,
  entriesToCsv,
  entriesToPdf,
  filterEntriesForExport,
  type DatePreset,
  type ExportFilters,
} from "@/lib/export";
import { formatMoney } from "@/lib/format";
import { getSettings } from "@/lib/settings";
import type { SpendEntry } from "@/lib/types";

const defaultFilters: ExportFilters = {
  preset: "this_month",
  dateFrom: "",
  dateTo: "",
  category: "",
  deductible: "all",
};

export function ExportClient() {
  const [entries, setEntries] = useState<SpendEntry[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [filters, setFilters] = useState<ExportFilters>(defaultFilters);
  const [taxYearStart, setTaxYearStart] = useState(1);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportSettings, setExportSettings] = useState({
    includeNotes: true,
    includeImages: true,
  });

  useEffect(() => {
    Promise.all([getAllEntries(), getAllCategories(), getSettings()]).then(
      ([e, cats, settings]) => {
        setEntries(e);
        setCategories(cats.map((c) => c.name));
        setTaxYearStart(settings.taxYearStartMonth);
        setExportSettings({
          includeNotes: settings.exportIncludeNotes,
          includeImages: settings.exportIncludeImages,
        });
        setLoading(false);
      }
    );
  }, []);

  const preview = useMemo(
    () => filterEntriesForExport(entries, filters, taxYearStart),
    [entries, filters, taxYearStart]
  );

  const total = preview.reduce((sum, e) => sum + e.total, 0);

  function updateFilter<K extends keyof ExportFilters>(key: K, value: ExportFilters[K]) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  async function handleCsvExport() {
    setExporting(true);
    const csv = entriesToCsv(preview, exportSettings.includeNotes);
    downloadBlob(csv, `stub-export-${Date.now()}.csv`, "text/csv");
    setExporting(false);
  }

  async function handlePdfExport() {
    setExporting(true);
    const pdf = await entriesToPdf(
      preview,
      getImage,
      exportSettings.includeImages
    );
    downloadBlob(pdf, `stub-export-${Date.now()}.pdf`, "application/pdf");
    setExporting(false);
  }

  return (
    <>
      <PageHeader
        feature="export"
        title="Export"
        subtitle="CSV and PDF for tax time"
      />

      <div className="space-y-4 px-4 pb-8">
        <div>
          <p className="mb-2 text-xs font-medium text-stub-muted-foreground">Date range</p>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["this_month", "This month"],
                ["this_quarter", "This quarter"],
                ["this_tax_year", "This tax year"],
                ["custom", "Custom"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => updateFilter("preset", value as DatePreset)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                  filters.preset === value
                    ? "bg-stub-accent text-stub-accent-foreground"
                    : "bg-stub-muted text-stub-muted-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filters.preset === "custom" && (
          <div className="grid grid-cols-2 gap-3">
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => updateFilter("dateFrom", e.target.value)}
              className="rounded-lg border border-stub-border bg-stub-background px-3 py-2 text-sm"
            />
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => updateFilter("dateTo", e.target.value)}
              className="rounded-lg border border-stub-border bg-stub-background px-3 py-2 text-sm"
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <select
            value={filters.category}
            onChange={(e) => updateFilter("category", e.target.value)}
            className="rounded-lg border border-stub-border bg-stub-background px-3 py-2 text-sm"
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
              updateFilter("deductible", e.target.value as ExportFilters["deductible"])
            }
            className="rounded-lg border border-stub-border bg-stub-background px-3 py-2 text-sm"
          >
            <option value="all">All entries</option>
            <option value="yes">Deductible only</option>
            <option value="no">Non-deductible</option>
          </select>
        </div>

        <div className="rounded-xl border border-stub-border bg-stub-card p-4">
          <p className="text-xs font-medium uppercase text-stub-muted-foreground">
            What&apos;s included
          </p>
          <p className="mt-2 text-2xl font-bold">{preview.length} entries</p>
          <p className="text-sm text-stub-muted-foreground">
            Total: {formatMoney(total)}
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-4">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-stub-accent border-t-transparent" />
          </div>
        ) : entries.length === 0 ? (
          <div className="rounded-xl border border-stub-border bg-stub-card px-4 py-10 text-center">
            <p className="text-4xl" aria-hidden>
              📤
            </p>
            <p className="mt-4 font-medium">Nothing to export yet</p>
            <p className="mt-1 text-sm text-stub-muted-foreground">
              Save some receipts first, then come back for tax time.
            </p>
          </div>
        ) : (
          <div className="max-h-64 divide-y divide-stub-border overflow-y-auto rounded-xl border border-stub-border bg-stub-card">
            {preview.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <p className="font-medium">No entries in this range</p>
                <p className="mt-1 text-sm text-stub-muted-foreground">
                  Adjust the date range or filters to include saved receipts.
                </p>
              </div>
            ) : (
              preview.slice(0, 10).map((entry) => (
                <EntryRow key={entry.id} entry={entry} />
              ))
            )}
            {preview.length > 10 && (
              <p className="px-4 py-2 text-center text-xs text-stub-muted-foreground">
                + {preview.length - 10} more in export
              </p>
            )}
          </div>
        )}

        <div className="flex flex-col gap-3 pt-2">
          <button
            type="button"
            disabled={exporting || preview.length === 0}
            onClick={handleCsvExport}
            className="touch-target rounded-xl bg-stub-accent py-3.5 font-semibold text-stub-accent-foreground disabled:opacity-50"
          >
            Export CSV
          </button>
          <button
            type="button"
            disabled={exporting || preview.length === 0}
            onClick={handlePdfExport}
            className="touch-target rounded-xl border border-stub-border py-3.5 font-medium disabled:opacity-50"
          >
            Export PDF
          </button>
        </div>
      </div>
    </>
  );
}
