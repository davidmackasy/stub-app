"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { getCategoryGradient, getCategoryIcon } from "@/lib/category-icons";
import { getAllEntries } from "@/lib/db/entries";
import { formatDate, formatMoney } from "@/lib/format";
import {
  categoryBarClass,
  computeHomeDashboard,
  formatTodayHeading,
  timeGreeting,
} from "@/lib/home/dashboard";
import { useReloadOnVisible } from "@/hooks/useReloadOnVisible";
import { formatProtectionDate } from "@/lib/protections";
import {
  formatDaysLeft,
  getUrgencyLevel,
  urgencyTextClass,
} from "@/lib/protections/urgency";
import type { SpendEntry } from "@/lib/types";

export function HomeClient() {
  const [entries, setEntries] = useState<SpendEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setEntries(await getAllEntries());
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useReloadOnVisible(load);

  const dashboard = useMemo(() => computeHomeDashboard(entries), [entries]);
  const greeting = timeGreeting();
  const today = formatTodayHeading();

  return (
    <div className="pb-8 pt-[max(0.5rem,env(safe-area-inset-top))] lg:pt-2">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[1.75rem] tracking-tight text-ink lg:text-[1.875rem]">{greeting}</h1>
          <p className="mt-2 text-[15px] text-clay">
            Here&apos;s where your receipts and protections stand today.
          </p>
        </div>
        <p className="font-mono text-sm text-clay">{today}</p>
      </div>

      {!loading && (
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <SummaryTile
            label="Tracked this month"
            value={formatMoney(dashboard.monthTotal, dashboard.currency)}
            sub={`${dashboard.monthCount} entr${dashboard.monthCount === 1 ? "y" : "ies"} logged`}
          />
          <SummaryTile
            label="All-time tracked"
            value={formatMoney(dashboard.allTimeTotal, dashboard.currency)}
            sub={`${dashboard.allTimeCount} entr${dashboard.allTimeCount === 1 ? "y" : "ies"} logged`}
          />
          <SummaryTile
            label="Receipts protected"
            value={String(dashboard.receiptsProtected)}
            sub="tax-ready & filed"
          />
          <SummaryTile
            label="Closing this week"
            value={String(dashboard.closingThisWeek)}
            sub="return windows · view →"
            href="/protections?week=1"
            accent={dashboard.closingThisWeek > 0}
          />
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-receipt border-t-transparent" />
        </div>
      ) : entries.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            withRollie
            title="No receipts yet"
            description="Snap a screenshot to start tracking spend and protections."
            actionLabel="Add screenshot"
            actionHref="/capture"
          />
          <StatementCard className="mt-8" />
        </div>
      ) : (
        <>
          <div className="mt-8 lg:grid lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-6 lg:items-start">
            <section className="rounded-2xl border border-hairline/70 bg-paper shadow-ambient">
              <div className="flex items-center justify-between border-b border-hairline/70 px-5 py-4">
                <h2 className="text-sm font-medium text-ink">Recent entries</h2>
                <Link href="/history" className="text-sm text-receipt">
                  See all →
                </Link>
              </div>
              <ul className="divide-y divide-hairline/70">
                {dashboard.recentEntries.map((entry) => (
                  <RecentEntryRow key={entry.id} entry={entry} />
                ))}
              </ul>
            </section>

            <div className="mt-6 space-y-6 lg:mt-0">
              {dashboard.categories.length > 0 && (
                <section className="rounded-2xl border border-hairline/70 bg-paper p-5 shadow-ambient">
                  <h2 className="text-sm font-medium text-ink">Spending by category</h2>
                  <p className="mt-1 text-xs text-clay">Based on receipts you&apos;ve logged.</p>
                  <ul className="mt-4 space-y-4">
                    {dashboard.categories.map((cat, index) => (
                      <li key={cat.name}>
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="text-sm text-ink">{cat.name}</span>
                          <span className="font-mono text-sm text-ink">
                            {formatMoney(cat.total, dashboard.currency)}
                          </span>
                        </div>
                        <div className="mt-2 h-1 overflow-hidden rounded-full bg-hairline">
                          <div
                            className={`h-full rounded-full ${categoryBarClass(cat.name, index)}`}
                            style={{
                              width: `${
                                dashboard.maxCategoryTotal > 0
                                  ? Math.max(8, (cat.total / dashboard.maxCategoryTotal) * 100)
                                  : 0
                              }%`,
                            }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {dashboard.urgentProtections.length > 0 && (
                <section className="rounded-2xl border border-hairline/70 bg-paper shadow-ambient">
                  <div className="flex items-center justify-between border-b border-hairline/70 px-5 py-4">
                    <h2 className="text-sm font-medium text-ink">Closing soon</h2>
                    <Link href="/protections" className="text-sm text-receipt">
                      All protections →
                    </Link>
                  </div>
                  <ul className="divide-y divide-hairline/70">
                    {dashboard.urgentProtections.map((row) => {
                      const level = getUrgencyLevel(row.daysLeft, row.isClosed);
                      const endLabel =
                        row.kind === "return"
                          ? `Return by ${formatProtectionDate(row.deadlineIso)}`
                          : `Until ${formatProtectionDate(row.deadlineIso)}`;
                      return (
                        <li key={row.id}>
                          <Link
                            href={`/protections?row=${encodeURIComponent(row.id)}`}
                            className="flex items-center gap-3 px-5 py-4 transition-colors hover:bg-paper-elevated/80"
                          >
                            <span
                              className={`h-2 w-2 shrink-0 rounded-full ${
                                level === "urgent"
                                  ? "bg-receipt"
                                  : level === "soon"
                                    ? "bg-amber"
                                    : "bg-sage"
                              }`}
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-ink">{row.name}</p>
                              <p className="truncate text-xs text-clay">{endLabel}</p>
                            </div>
                            <span
                              className={`shrink-0 font-mono text-sm ${urgencyTextClass(level)}`}
                            >
                              {formatDaysLeft(row.daysLeft)} left
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
            </div>
          </div>

          <StatementCard className="mt-6" />
        </>
      )}
    </div>
  );
}

function SummaryTile({
  label,
  value,
  sub,
  href,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  href?: string;
  accent?: boolean;
}) {
  const inner = (
    <>
      <p className="text-xs text-clay">{label}</p>
      <p
        className={`mt-1 font-mono text-2xl tracking-tight ${
          accent ? "text-receipt" : "text-ink"
        }`}
      >
        {value}
      </p>
      <p className={`mt-1 text-xs ${accent ? "text-receipt" : "text-clay"}`}>{sub}</p>
    </>
  );

  const className = `rounded-[14px] border px-4 py-3.5 text-left shadow-contact transition-colors ${
    accent
      ? "border-receipt/20 bg-receipt/5 hover:border-receipt/30"
      : "border-hairline/60 bg-paper hover:border-hairline"
  }`;

  if (href) {
    return (
      <Link href={href} className={className}>
        {inner}
      </Link>
    );
  }

  return <div className={className}>{inner}</div>;
}

function RecentEntryRow({ entry }: { entry: SpendEntry }) {
  return (
    <li>
      <Link
        href={`/entry/${entry.id}`}
        className="flex items-center gap-3 px-5 py-4 transition-colors hover:bg-paper-elevated/80"
      >
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br shadow-contact ${getCategoryGradient(entry.category)}`}
        >
          <span className="text-base" aria-hidden>
            {getCategoryIcon(entry.category)}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-ink">{entry.merchant}</p>
          <p className="mt-0.5 truncate text-xs text-clay">
            <span className="rounded-full bg-hairline/50 px-2 py-0.5 text-[11px] text-ink/70">
              {entry.category}
            </span>
            <span className="ml-2 font-mono">{formatDate(entry.purchasedAt)}</span>
          </p>
        </div>
        <p className="shrink-0 font-mono text-sm text-ink">
          {formatMoney(entry.total, entry.currency)}
        </p>
      </Link>
    </li>
  );
}

function StatementCard({ className = "" }: { className?: string }) {
  return (
    <section
      className={`rounded-2xl border border-hairline/70 bg-paper px-5 py-5 shadow-ambient ${className}`}
    >
      <h2 className="text-sm font-medium text-ink">Build a statement</h2>
      <p className="mt-1 max-w-lg text-sm text-clay">
        Turn your logged receipts into a tax-ready PDF in one click.
      </p>
      <Link
        href="/export"
        className="touch-target mt-4 inline-block rounded-[10px] bg-receipt px-5 py-2.5 text-sm font-medium text-paper shadow-receipt"
      >
        Build statement
      </Link>
    </section>
  );
}
