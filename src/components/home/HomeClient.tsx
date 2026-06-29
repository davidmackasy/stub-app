"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { HeroCard } from "@/components/ui/HeroCard";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  ReceiptDivider,
  ReceiptRow,
  ReceiptTape,
} from "@/components/ui/ReceiptRow";
import { SummaryPanel } from "@/components/ui/SummaryPanel";
import { ValueMeter } from "@/components/ui/ValueMeter";
import { ClosingSoonCard } from "@/components/protections/ClosingSoonCard";
import { computeCategoryTotals, getAllEntries } from "@/lib/db/entries";
import { useReloadOnVisible } from "@/hooks/useReloadOnVisible";
import { consumeNewEntryIds } from "@/lib/new-entries-session";
import { formatMoney } from "@/lib/format";
import { getSettings, awardMilestones } from "@/lib/settings";
import { computeStats, detectNewMilestones } from "@/lib/stats";
import type { MilestoneId, SpendEntry } from "@/lib/types";

function monthTotal(entries: SpendEntry[]): number {
  const now = new Date();
  return entries
    .filter((e) => {
      const d = new Date(e.purchasedAt);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((sum, e) => sum + e.total, 0);
}

export function HomeClient() {
  const [entries, setEntries] = useState<SpendEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [newEntryIds, setNewEntryIds] = useState<string[]>([]);
  const [newMilestones, setNewMilestones] = useState<MilestoneId[]>([]);
  const [stats, setStats] = useState(() => ({
    taxReadyTotal: 0,
    receiptsProtected: 0,
    loggingStreakWeeks: 0,
    entryCount: 0,
    earnedMilestones: [] as MilestoneId[],
  }));

  const load = useCallback(async () => {
    const [ents, settings] = await Promise.all([getAllEntries(), getSettings()]);
    setEntries(ents);
    const computed = computeStats(ents, settings);
    setStats(computed);

    const fresh = detectNewMilestones(ents, settings);
    if (fresh.length > 0) {
      setNewMilestones(fresh);
      await awardMilestones(fresh);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    setNewEntryIds(consumeNewEntryIds());
    load();
  }, [load]);

  useReloadOnVisible(load);

  const currency = entries[0]?.currency ?? "CAD";
  const thisMonth = monthTotal(entries);
  const categoryTotals = useMemo(() => {
    const map = computeCategoryTotals(entries);
    return Object.entries(map)
      .map(([name, total]) => ({ name, total }))
      .sort((a, b) => b.total - a.total);
  }, [entries]);

  const sortedEntries = useMemo(() => {
    if (newEntryIds.length === 0) return entries.slice(0, 20);
    const newSet = new Set(newEntryIds);
    const fresh = entries.filter((e) => newSet.has(e.id));
    const rest = entries.filter((e) => !newSet.has(e.id));
    return [...fresh, ...rest].slice(0, 20);
  }, [entries, newEntryIds]);

  return (
    <div className="py-6 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8 lg:py-8">
      <div>
        <div className="mb-6 lg:hidden">
          <p className="text-sm text-clay">Receipt tape</p>
          <h1 className="mt-1 text-2xl tracking-tight text-ink">Home</h1>
        </div>

        <HeroCard
          label="This month"
          amount={formatMoney(thisMonth, currency)}
          subtitle={
            entries.length > 0
              ? `${entries.length} logged entr${entries.length === 1 ? "y" : "ies"}`
              : "Your running total updates as you add receipts"
          }
          showAccountantLine={false}
        />

        {!loading && entries.length > 0 && (
          <ClosingSoonCard entries={entries} />
        )}

        {!loading && entries.length > 0 && (
          <ValueMeter stats={stats} currency={currency} newMilestones={newMilestones} />
        )}

        {!loading && entries.length > 0 && (
          <Link
            href="/insights"
            className="mb-4 mt-4 block rounded-2xl border border-hairline bg-paper-elevated p-4 text-center shadow-contact lg:hidden"
          >
            <p className="text-sm text-ink">Spending insights</p>
            <p className="mt-1 text-xs text-clay">Logged receipts only</p>
          </Link>
        )}

        <div className="mt-8">
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-receipt border-t-transparent" />
            </div>
          ) : entries.length === 0 ? (
            <EmptyState
              withRollie
              title="No receipts yet"
              description="Use Add screenshot in the header, or tap Rollie in the corner to ask me anything once you're set up."
              actionLabel="Add screenshot"
              actionHref="/capture"
            />
          ) : (
            <>
              {newEntryIds.length > 1 && (
                <p className="mb-3 text-sm text-sage" role="status">
                  Batch Snap — {newEntryIds.length} receipts printing in…
                </p>
              )}
              <p className="mb-3 text-sm text-clay">Recent entries</p>
              <ReceiptTape>
                {sortedEntries.map((entry, index) => (
                  <div key={entry.id}>
                    {index > 0 && <ReceiptDivider />}
                    <ReceiptRow entry={entry} index={index} showTaxBadge />
                  </div>
                ))}
              </ReceiptTape>
              {entries.length > 20 && (
                <Link href="/history" className="mt-4 block text-center text-sm text-receipt">
                  View all in History →
                </Link>
              )}
            </>
          )}
        </div>
      </div>

      <aside className="hidden lg:block">
        <Link
          href="/insights"
          className="mb-4 block rounded-2xl border border-hairline bg-paper-elevated p-4 shadow-contact transition hover:border-receipt/30"
        >
          <p className="text-sm text-ink">Spending insights</p>
          <p className="mt-1 text-xs text-clay">Based on receipts you&apos;ve logged</p>
          <span className="mt-2 inline-block text-xs text-receipt">View breakdown →</span>
        </Link>
        <SummaryPanel
          totalLabel="All time"
          totalAmount={entries.reduce((s, e) => s + e.total, 0)}
          currency={currency}
          categories={categoryTotals}
        />
        {!loading && entries.length > 0 && (
          <div className="mt-4">
            <ValueMeter stats={stats} currency={currency} newMilestones={newMilestones} />
          </div>
        )}
      </aside>
    </div>
  );
}
