"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { getAllEntries } from "@/lib/db/entries";
import { useReloadOnVisible } from "@/hooks/useReloadOnVisible";
import { formatMoney } from "@/lib/format";
import {
  computeSpendingInsights,
  type InsightsPeriod,
} from "@/lib/insights";
import { getSettings } from "@/lib/settings";
import type { AppSettings } from "@/lib/settings-types";
import { getCategoryGradient, getCategoryIcon } from "@/lib/category-icons";

const PERIODS: { id: InsightsPeriod; label: string }[] = [
  { id: "month", label: "This month" },
  { id: "quarter", label: "This quarter" },
  { id: "tax_year", label: "Tax year" },
  { id: "year", label: "Year to date" },
  { id: "all", label: "All logged" },
];

const LOGGED_CAPTION = "Based on the receipts you've logged in Stub.";

export function InsightsClient() {
  const [entries, setEntries] = useState<Awaited<ReturnType<typeof getAllEntries>>>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [period, setPeriod] = useState<InsightsPeriod>("month");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [ents, s] = await Promise.all([getAllEntries(), getSettings()]);
    setEntries(ents);
    setSettings(s);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useReloadOnVisible(load);

  const insights = useMemo(() => {
    if (!settings) return null;
    return computeSpendingInsights(entries, period, settings);
  }, [entries, period, settings]);

  const maxCategory = insights?.categories[0]?.total ?? 1;

  return (
    <>
      <PageHeader
        feature="insights"
        title="Spending insights"
        subtitle={LOGGED_CAPTION}
      />

      <div className="px-4 pb-8">
        <div className="mb-6 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPeriod(p.id)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs ${
                period === p.id
                  ? "border-receipt bg-receipt/10 text-receipt"
                  : "border-hairline text-clay"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {loading || !insights ? (
          <div className="flex justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-receipt border-t-transparent" />
          </div>
        ) : entries.length === 0 ? (
          <EmptyState
            emoji="📊"
            title="No logged receipts yet"
            description="Insights appear once you save receipts. This only reflects what you've uploaded — not your full finances."
            actionLabel="Add screenshot"
            actionHref="/capture"
          />
        ) : (
          <div className="space-y-6">
            <div className="rounded-2xl bg-ink px-5 py-6 text-paper shadow-ambient">
              <p className="text-sm text-paper/70">{insights.periodLabel}</p>
              <p className="mt-1 font-mono text-3xl tracking-tight">
                {formatMoney(insights.totalLogged, insights.currency)}
              </p>
              <p className="mt-2 text-xs text-paper/60">
                {insights.entryCount} receipt{insights.entryCount === 1 ? "" : "s"} · {LOGGED_CAPTION}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <StatCard
                label="Year to date"
                value={formatMoney(insights.ytdTotal, insights.currency)}
                hint="Logged in calendar year"
              />
              <StatCard
                label="Flagged deductible"
                value={formatMoney(insights.deductibleTotal, insights.currency)}
                hint="For review — not tax advice"
              />
            </div>

            {insights.categories.length > 0 && (
              <section className="rounded-2xl bg-paper-elevated p-4 shadow-contact">
                <h2 className="text-sm text-clay">Spending by category</h2>
                <ul className="mt-4 space-y-3">
                  {insights.categories.map((cat) => (
                    <li key={cat.name}>
                      <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                        <span className="flex min-w-0 items-center gap-2">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-sm shadow-contact ${getCategoryGradient(cat.name)}`}
                          >
                            {getCategoryIcon(cat.name)}
                          </span>
                          <span className="truncate text-ink">{cat.name}</span>
                        </span>
                        <span className="shrink-0 font-mono text-ink">
                          {formatMoney(cat.total, insights.currency)}
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-hairline">
                        <div
                          className="h-full rounded-full bg-receipt/70"
                          style={{ width: `${Math.max(4, (cat.total / maxCategory) * 100)}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {insights.monthlyTrend.length > 0 && (
              <section className="rounded-2xl bg-paper-elevated p-4 shadow-contact">
                <h2 className="text-sm text-clay">Logged spend by month</h2>
                <p className="mt-1 text-xs text-clay">{LOGGED_CAPTION}</p>
                <ul className="mt-4 space-y-2">
                  {insights.monthlyTrend.map((m) => (
                    <li
                      key={m.month}
                      className="flex items-center justify-between border-b border-hairline/60 py-2 text-sm last:border-0"
                    >
                      <span className="text-clay">{m.label}</span>
                      <span className="font-mono text-ink">
                        {formatMoney(m.total, insights.currency)}
                        <span className="ml-2 text-xs text-clay">({m.count})</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {insights.totalLogged === 0 && insights.entryCount === 0 && (
              <p className="text-center text-sm text-clay">
                No receipts logged in this period — a quiet month doesn&apos;t mean low spending,
                just nothing captured in Stub yet.
              </p>
            )}
          </div>
        )}
      </div>
    </>
  );
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-hairline bg-paper-elevated p-4 shadow-contact">
      <p className="text-xs text-clay">{label}</p>
      <p className="mt-1 font-mono text-lg text-ink">{value}</p>
      <p className="mt-1 text-[10px] text-clay">{hint}</p>
    </div>
  );
}
