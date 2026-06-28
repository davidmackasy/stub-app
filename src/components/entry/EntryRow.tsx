"use client";

import Link from "next/link";
import { useImageUrl } from "@/hooks/useImageUrl";
import { formatDate, formatMoney } from "@/lib/format";
import type { SpendEntry } from "@/lib/types";

type EntryRowProps = {
  entry: SpendEntry;
};

export function EntryRow({ entry }: EntryRowProps) {
  const thumbUrl = useImageUrl(entry.sourceImageRef);

  return (
    <Link
      href={`/entry/${entry.id}`}
      className="flex items-center gap-3 px-4 py-3 transition active:bg-stub-muted/50"
    >
      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-stub-muted">
        {thumbUrl ? (
          <img src={thumbUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-lg">🧾</div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{entry.merchant}</p>
        <p className="text-xs text-stub-muted-foreground">
          {formatDate(entry.purchasedAt)}
        </p>
      </div>
      <div className="min-w-0 shrink-0 text-right">
        <p className="whitespace-nowrap font-semibold">
          {formatMoney(entry.total, entry.currency)}
        </p>
        <span className="inline-block max-w-[5.5rem] truncate rounded-full bg-stub-muted px-2 py-0.5 text-[10px] font-medium text-stub-muted-foreground">
          {entry.category}
        </span>
      </div>
    </Link>
  );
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
