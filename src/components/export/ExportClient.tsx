"use client";

import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { EntryRow, ReceiptDivider, ReceiptTape } from "@/components/entry/EntryRow";
import { EmptyState } from "@/components/ui/EmptyState";
import { HeroCard } from "@/components/ui/HeroCard";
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
  const currency = preview[0]?.currency ?? entries[0]?.currency ?? "CAD";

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
    const pdf = await entriesToPdf(preview, getImage, exportSettings.includeImages);
    downloadBlob(pdf, `stub-export-${Date.now()}.pdf`, "application/pdf");
    setExporting(false);
  }

  return (
    <div className="py-6 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8 lg:py-8">
      <div>
        <PageHeader
          feature="export"
          title="Export"
          subtitle="Build your tax-ready statement"
        />

        <div className="mt-6">
          <HeroCard
            label="Statement total"
            amount={formatMoney(total, currency)}
            subtitle={`${preview.length} entr${preview.length === 1 ? "y" : "ies"} in range`}
          />
        </div>

        <div className="mt-8 space-y-4">
          <p className="text-sm text-clay">Date range</p>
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
                className={`rounded-full px-3 py-1.5 text-xs ${
                  filters.preset === value
                    ? "bg-receipt text-paper shadow-receipt"
                    : "bg-paper-elevated text-clay shadow-contact"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {filters.preset === "custom" && (
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => updateFilter("dateFrom", e.target.value)}
                className="rounded-xl border border-hairline bg-paper-elevated px-3 py-2.5 font-mono text-sm shadow-contact"
              />
              <input
                type="date"
                value={filters.dateTo}
                onChange={(e) => updateFilter("dateTo", e.target.value)}
                className="rounded-xl border border-hairline bg-paper-elevated px-3 py-2.5 font-mono text-sm shadow-contact"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <select
              value={filters.category}
              onChange={(e) => updateFilter("category", e.target.value)}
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
                updateFilter("deductible", e.target.value as ExportFilters["deductible"])
              }
              className="rounded-xl border border-hairline bg-paper-elevated px-3 py-2.5 text-sm shadow-contact"
            >
              <option value="all">All entries</option>
              <option value="yes">Flagged only</option>
              <option value="no">Not flagged</option>
            </select>
          </div>
        </div>

        <div className="mt-8">
          <p className="mb-3 text-sm text-clay">What&apos;s included</p>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-receipt border-t-transparent" />
            </div>
          ) : entries.length === 0 ? (
            <EmptyState
              emoji="📤"
              title="Nothing to export yet"
              description="Save some receipts first, then come back for tax time."
              actionLabel="Add screenshot"
              actionHref="/capture"
            />
          ) : preview.length === 0 ? (
            <EmptyState
              emoji="📅"
              title="No entries in this range"
              description="Adjust the date range or filters to include saved receipts."
            />
          ) : (
            <ReceiptTape>
              {preview.slice(0, 8).map((entry, index) => (
                <div key={entry.id}>
                  {index > 0 && <ReceiptDivider />}
                  <EntryRow entry={entry} index={index} showTaxBadge />
                </div>
              ))}
            </ReceiptTape>
          )}
        </div>

        <div className="mt-8 flex flex-col gap-3">
          <button
            type="button"
            disabled={exporting || preview.length === 0}
            onClick={handleCsvExport}
            className="touch-target rounded-xl bg-receipt py-3.5 text-sm text-paper shadow-receipt disabled:opacity-50"
          >
            Export CSV
          </button>
          <button
            type="button"
            disabled={exporting || preview.length === 0}
            onClick={handlePdfExport}
            className="touch-target rounded-xl border border-hairline bg-paper-elevated py-3.5 text-sm text-ink shadow-contact disabled:opacity-50"
          >
            Export PDF
          </button>
          <p className="text-xs leading-relaxed text-clay">
            PDF includes a summary table, receipt thumbnails where available, and a
            disclaimer: flagged items are for review only — not professional tax advice.
          </p>
        </div>
      </div>

      <aside className="hidden lg:block">
        <div className="sticky top-6 rounded-2xl bg-paper-elevated p-5 shadow-ambient">
          <p className="text-sm text-clay">Export summary</p>
          <p className="mt-2 font-mono text-3xl text-receipt">{formatMoney(total, currency)}</p>
          <p className="mt-4 text-sm text-clay">{preview.length} lines with source proof attached</p>
        </div>
      </aside>
    </div>
  );
}
