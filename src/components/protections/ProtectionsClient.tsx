"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { getAllEntries } from "@/lib/db/entries";
import { useReloadOnVisible } from "@/hooks/useReloadOnVisible";
import { formatDate, formatMoney } from "@/lib/format";
import {
  getActiveWarranties,
  getOpenReturnWindows,
  PROTECTION_DISCLAIMER,
} from "@/lib/protections";

export function ProtectionsClient() {
  const [loading, setLoading] = useState(true);
  const [returns, setReturns] = useState<ReturnType<typeof getOpenReturnWindows>>([]);
  const [warranties, setWarranties] = useState<ReturnType<typeof getActiveWarranties>>([]);

  const load = useCallback(async () => {
    const entries = await getAllEntries();
    setReturns(getOpenReturnWindows(entries));
    setWarranties(getActiveWarranties(entries));
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useReloadOnVisible(load);

  const empty = !loading && returns.length === 0 && warranties.length === 0;

  return (
    <>
      <PageHeader
        feature="protections"
        title="Protections"
        subtitle="Return windows and warranties — estimated from purchase dates"
      />

      <div className="px-4 pb-8">
        <p className="mb-6 text-xs text-clay">{PROTECTION_DISCLAIMER}</p>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-receipt border-t-transparent" />
          </div>
        ) : empty ? (
          <EmptyState
            emoji="🛡️"
            title="No open windows"
            description="When you save receipts with return or warranty dates, they'll show up here sorted by what's closing soonest."
            actionLabel="Add screenshot"
            actionHref="/capture"
          />
        ) : (
          <div className="space-y-8">
            {returns.length > 0 && (
              <section>
                <h2 className="mb-3 text-sm text-clay">Return windows closing soon</h2>
                <ul className="divide-y divide-hairline rounded-2xl bg-paper-elevated shadow-contact">
                  {returns.map((item) => (
                    <li key={`${item.entry.id}-return`}>
                      <Link
                        href={`/protection/${item.entry.id}`}
                        className="flex items-center justify-between gap-3 px-4 py-3.5 active:bg-hairline/30"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm text-ink">{item.entry.merchant}</p>
                          <p className="text-xs text-clay">
                            Until {formatDate(item.entry.returnableUntil!)}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p
                            className={`font-mono text-sm ${
                              item.daysLeft <= 7 ? "text-receipt" : "text-sage"
                            }`}
                          >
                            {item.daysLeft}d
                          </p>
                          <p className="text-[10px] text-clay">left</p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {warranties.length > 0 && (
              <section>
                <h2 className="mb-3 text-sm text-clay">Warranties active</h2>
                <ul className="divide-y divide-hairline rounded-2xl bg-paper-elevated shadow-contact">
                  {warranties.map((item) => (
                    <li key={`${item.entry.id}-warranty`}>
                      <Link
                        href={`/protection/${item.entry.id}`}
                        className="flex items-center justify-between gap-3 px-4 py-3.5 active:bg-hairline/30"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm text-ink">{item.entry.merchant}</p>
                          <p className="text-xs text-clay">
                            Covered until {formatDate(item.entry.warrantyUntil!)}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-mono text-sm text-sage">{item.daysLeft}d</p>
                          <p className="text-[10px] text-clay">left</p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </div>
    </>
  );
}
