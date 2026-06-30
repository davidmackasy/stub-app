"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ProtectionDesktopRow,
  ProtectionMobileCard,
} from "@/components/protections/ProtectionListItems";
import { getAllEntries, getEntry, putEntry } from "@/lib/db/entries";
import { useReloadOnVisible } from "@/hooks/useReloadOnVisible";
import {
  PROTECTION_DISCLAIMER,
  buildProtectionRows,
  filterProtectionRows,
  getProtectionStats,
  getProtectionTabCounts,
  sortProtectionRows,
  type ProtectionRow,
  type ProtectionSort,
  type ProtectionTab,
} from "@/lib/protections";

const TABS: { key: ProtectionTab; label: string }[] = [
  { key: "all", label: "All active" },
  { key: "return", label: "Return windows" },
  { key: "warranty", label: "Warranties" },
  { key: "closed", label: "Closed" },
];

export function ProtectionsClient() {
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<ProtectionRow[]>([]);
  const [tab, setTab] = useState<ProtectionTab>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<ProtectionSort>("soonest");
  const [closingThisWeek, setClosingThisWeek] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const load = useCallback(async () => {
    const entries = await getAllEntries();
    setRows(buildProtectionRows(entries));
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("week") === "1") setClosingThisWeek(true);
    const row = params.get("row");
    if (row) setExpanded({ [row]: true });
  }, []);

  useReloadOnVisible(load);

  const stats = useMemo(() => getProtectionStats(rows), [rows]);
  const tabCounts = useMemo(() => getProtectionTabCounts(rows), [rows]);
  const { filtered, tabTotal } = useMemo(
    () => filterProtectionRows(rows, tab, query, closingThisWeek),
    [rows, tab, query, closingThisWeek]
  );
  const sorted = useMemo(() => sortProtectionRows(filtered, sort), [filtered, sort]);

  const hasAnyProtections = rows.length > 0;
  const emptyPage = !loading && !hasAnyProtections;
  const noMatches = !loading && hasAnyProtections && sorted.length === 0;

  async function updateEntry(entryId: string, patch: (entry: NonNullable<Awaited<ReturnType<typeof getEntry>>>) => void) {
    const entry = await getEntry(entryId);
    if (!entry) return;
    patch(entry);
    await putEntry(entry);
    await load();
  }

  function toggleExpanded(id: string) {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleToggleReminder(row: ProtectionRow) {
    updateEntry(row.entryId, (entry) => {
      if (row.kind === "return") {
        entry.returnReminderEnabled = !entry.returnReminderEnabled;
        if (entry.returnReminderEnabled && entry.returnReminderDaysBefore == null) {
          entry.returnReminderDaysBefore = 7;
        }
      } else {
        entry.warrantyReminderEnabled = !entry.warrantyReminderEnabled;
        if (entry.warrantyReminderEnabled && entry.warrantyReminderDaysBefore == null) {
          entry.warrantyReminderDaysBefore = 30;
        }
      }
    });
  }

  function handleMarkResolved(row: ProtectionRow) {
    const now = new Date().toISOString();
    updateEntry(row.entryId, (entry) => {
      if (row.kind === "return") {
        entry.returnResolvedAt = now;
        entry.returnReminderEnabled = false;
      } else {
        entry.warrantyResolvedAt = now;
        entry.warrantyReminderEnabled = false;
      }
    });
  }

  function handleReactivate(row: ProtectionRow) {
    updateEntry(row.entryId, (entry) => {
      if (row.kind === "return") {
        entry.returnResolvedAt = null;
      } else {
        entry.warrantyResolvedAt = null;
      }
    });
  }

  function selectTab(next: ProtectionTab) {
    setTab(next);
    setExpanded({});
  }

  const resultLabel =
    tab === "closed"
      ? `Showing ${sorted.length} of ${tabTotal} closed`
      : `Showing ${sorted.length} of ${tabTotal} active`;

  return (
    <div className="pb-10 pt-[max(0.75rem,env(safe-area-inset-top))] lg:pt-2">
      <div className="px-4 lg:px-0">
        <h1 className="text-[1.75rem] tracking-tight text-ink lg:text-[1.875rem]">Protections</h1>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-clay">
          Track how long you have left to return or claim each purchase — counted from the day you
          bought it.
        </p>

        {!loading && hasAnyProtections && (
          <>
            <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard
                value={stats.closingThisWeek}
                label="Closing this week"
                accent={stats.closingThisWeek > 0}
              />
              <StatCard value={stats.returnWindowsOpen} label="Return windows open" />
              <StatCard value={stats.warrantiesActive} label="Warranties active" />
              <StatCard
                value={stats.recentlyClosed}
                label="Recently closed"
                muted
              />
            </div>

            <div className="-mx-4 mt-7 flex gap-1 overflow-x-auto border-b border-hairline px-4 lg:mx-0 lg:px-0">
              {TABS.map((t) => {
                const active = tab === t.key;
                const count = tabCounts[t.key];
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => selectTab(t.key)}
                    className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-sm transition-colors ${
                      active
                        ? "border-receipt text-receipt"
                        : "border-transparent text-clay hover:text-ink"
                    }`}
                  >
                    <span className={active ? "font-medium" : ""}>{t.label}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        active ? "bg-receipt/10 text-receipt" : "bg-hairline/60 text-clay"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <label className="flex min-w-0 flex-1 items-center gap-2.5 rounded-[11px] border border-hairline bg-paper px-3.5 py-2.5 shadow-contact lg:max-w-sm">
                <span className="text-clay" aria-hidden>
                  ⌕
                </span>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by item or retailer"
                  className="min-w-0 flex-1 border-none bg-transparent text-sm text-ink outline-none placeholder:text-clay/70"
                />
              </label>
              <div className="flex flex-wrap items-center gap-2.5">
                {tab !== "closed" && (
                  <button
                    type="button"
                    onClick={() => setClosingThisWeek((v) => !v)}
                    className={`flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[13px] font-medium shadow-contact ${
                      closingThisWeek
                        ? "border-receipt/30 bg-receipt/10 text-receipt"
                        : "border-hairline bg-paper text-ink/80"
                    }`}
                  >
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-receipt" />
                    Closing this week
                  </button>
                )}
                <div className="relative">
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value as ProtectionSort)}
                    className="appearance-none rounded-[11px] border border-hairline bg-paper py-2 pl-3.5 pr-9 text-[13px] text-ink shadow-contact"
                  >
                    <option value="soonest">Closing soonest</option>
                    <option value="most_days">Most days left</option>
                    <option value="recent">Recently added</option>
                  </select>
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-clay">
                    ▼
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-3 text-[13px] text-clay">{resultLabel}</p>
          </>
        )}
      </div>

      <div className="mt-4 px-4 lg:px-0">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-receipt border-t-transparent" />
          </div>
        ) : emptyPage ? (
          <div className="rounded-2xl bg-paper px-6 py-16 text-center shadow-ambient">
            <p className="text-sm font-medium text-ink/80">
              Nothing to track yet — scan a receipt for something returnable or under warranty
            </p>
            <Link
              href="/capture"
              className="touch-target mt-5 inline-block rounded-xl bg-receipt px-6 py-3 text-sm font-medium text-paper shadow-receipt"
            >
              Add screenshot
            </Link>
          </div>
        ) : noMatches ? (
          <div className="rounded-2xl border border-hairline bg-paper px-6 py-14 text-center shadow-contact">
            <p className="text-sm font-medium text-ink/80">No protections match</p>
            <p className="mt-1 text-sm text-clay">Try a different tab or clear your search.</p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-hidden rounded-2xl border border-hairline/80 bg-paper shadow-ambient md:block">
              <div className="grid grid-cols-[minmax(0,1fr)_100px_118px_128px_168px_20px] gap-4 border-b border-hairline/80 px-5 py-3 text-[11px] font-medium uppercase tracking-wide text-clay">
                <div>Item</div>
                <div>Type</div>
                <div>Purchased</div>
                <div>Window ends</div>
                <div>Days left</div>
                <div />
              </div>
              {sorted.map((row) => (
                <ProtectionDesktopRow
                  key={row.id}
                  row={row}
                  expanded={!!expanded[row.id]}
                  onToggle={() => toggleExpanded(row.id)}
                  onToggleReminder={() => handleToggleReminder(row)}
                  onMarkResolved={() => handleMarkResolved(row)}
                  onReactivate={() => handleReactivate(row)}
                />
              ))}
            </div>

            <div className="space-y-3 md:hidden">
              {sorted.map((row) => (
                <ProtectionMobileCard
                  key={row.id}
                  row={row}
                  expanded={!!expanded[row.id]}
                  onToggle={() => toggleExpanded(row.id)}
                  onToggleReminder={() => handleToggleReminder(row)}
                  onMarkResolved={() => handleMarkResolved(row)}
                  onReactivate={() => handleReactivate(row)}
                />
              ))}
            </div>
          </>
        )}

        {!loading && hasAnyProtections && (
          <p className="mt-5 flex items-start gap-2 text-[13px] text-clay">
            <span className="text-amber" aria-hidden>
              ⓘ
            </span>
            {PROTECTION_DISCLAIMER}
          </p>
        )}
      </div>
    </div>
  );
}

function StatCard({
  value,
  label,
  accent,
  muted,
}: {
  value: number;
  label: string;
  accent?: boolean;
  muted?: boolean;
}) {
  return (
    <div className="rounded-[14px] border border-hairline/60 bg-paper px-4 py-3.5 shadow-contact">
      <p
        className={`font-mono text-2xl tracking-tight ${
          accent ? "text-receipt" : muted ? "text-clay" : "text-ink"
        }`}
      >
        {value}
      </p>
      <p className="mt-1 text-xs text-clay">{label}</p>
    </div>
  );
}
