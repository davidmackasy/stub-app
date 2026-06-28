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
import { computeCategoryTotals, getAllEntries } from "@/lib/db/entries";
import { useReloadOnVisible } from "@/hooks/useReloadOnVisible";
import { formatMoney } from "@/lib/format";
import type { SpendEntry } from "@/lib/types";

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

  const load = useCallback(async () => {
    setEntries(await getAllEntries());
    setLoading(false);
  }, []);

  useEffect(() => {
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
        />

        <div className="mt-8">
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-receipt border-t-transparent" />
            </div>
          ) : entries.length === 0 ? (
            <EmptyState
              title="No receipts yet"
              description="Tap the camera button to add your first screenshot. It'll print into your tape here."
              actionLabel="Add screenshot"
              actionHref="/capture"
            />
          ) : (
            <>
              <p className="mb-3 text-sm text-clay">Recent entries</p>
              <ReceiptTape>
                {entries.slice(0, 20).map((entry, index) => (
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
        <SummaryPanel
          totalLabel="All time"
          totalAmount={entries.reduce((s, e) => s + e.total, 0)}
          currency={currency}
          categories={categoryTotals}
        />
      </aside>
    </div>
  );
}
