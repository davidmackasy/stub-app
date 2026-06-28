"use client";

import Link from "next/link";
import { getCategoryGradient, getCategoryIcon } from "@/lib/category-icons";
import { formatDate, formatMoney } from "@/lib/format";
import type { SpendEntry } from "@/lib/types";

type ReceiptRowProps = {
  entry: SpendEntry;
  index?: number;
  showTaxBadge?: boolean;
};

export function ReceiptRow({ entry, index = 0, showTaxBadge = false }: ReceiptRowProps) {
  const flagged = entry.isTaxDeductible === true;

  return (
    <Link
      href={`/entry/${entry.id}`}
      className="animate-print-in group flex items-center gap-3 px-1 py-4 transition-colors active:bg-ink/[0.03]"
      style={{ animationDelay: `${index * 150}ms` }}
    >
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br shadow-contact ${getCategoryGradient(entry.category)}`}
      >
        <span className="text-lg" aria-hidden>
          {getCategoryIcon(entry.category)}
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-ink">{entry.merchant}</p>
        <p className="truncate text-xs text-clay">{entry.category}</p>
        {showTaxBadge && flagged && (
          <span className="animate-stamp mt-1 inline-block rounded-md bg-sage/15 px-2 py-0.5 text-[10px] text-sage">
            Likely deductible — review
          </span>
        )}
      </div>

      <div className="shrink-0 text-right">
        <p className="font-mono text-sm text-receipt">
          {formatMoney(entry.total, entry.currency)}
        </p>
        <p className="font-mono text-[11px] text-clay">{formatDate(entry.purchasedAt)}</p>
      </div>
    </Link>
  );
}

export function ReceiptTape({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl bg-paper-elevated px-4 py-2 shadow-contact ${className}`}>
      {children}
    </div>
  );
}

export function ReceiptDivider() {
  return <div className="tape-divider" aria-hidden />;
}

export function groupEntriesByMonth(entries: SpendEntry[]) {
  const groups = new Map<string, SpendEntry[]>();

  for (const entry of entries) {
    const d = new Date(entry.purchasedAt);
    const key = Number.isNaN(d.getTime())
      ? "Unknown"
      : d.toLocaleDateString("en-CA", { year: "numeric", month: "long" });
    const list = groups.get(key) ?? [];
    list.push(entry);
    groups.set(key, list);
  }

  return Array.from(groups.entries())
    .map(([month, items]) => ({
      month,
      items: items.sort(
        (a, b) => new Date(b.purchasedAt).getTime() - new Date(a.purchasedAt).getTime()
      ),
      total: items.reduce((sum, e) => sum + e.total, 0),
      currency: items[0]?.currency ?? "CAD",
    }))
    .sort((a, b) => {
      const aTime = new Date(a.items[0]?.purchasedAt ?? 0).getTime();
      const bTime = new Date(b.items[0]?.purchasedAt ?? 0).getTime();
      return bTime - aTime;
    });
}
