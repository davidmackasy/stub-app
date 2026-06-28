"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { EntryRow, groupEntriesByMonth } from "@/components/entry/EntryRow";
import { getAllEntries } from "@/lib/db/entries";
import { formatMoney } from "@/lib/format";
import type { SpendEntry } from "@/lib/types";

export function HistoryClient() {
  const [entries, setEntries] = useState<SpendEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllEntries().then((e) => {
      setEntries(e);
      setLoading(false);
    });
  }, []);

  const groups = groupEntriesByMonth(entries);

  return (
    <>
      <PageHeader
        feature="history"
        title="History"
        subtitle="All your logged spend entries"
      />

      {loading && (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-stub-accent border-t-transparent" />
        </div>
      )}

      {!loading && entries.length === 0 && (
        <div className="px-4 py-16 text-center">
          <p className="text-4xl" aria-hidden>
            🧾
          </p>
          <p className="mt-4 font-medium">No entries yet</p>
          <p className="mt-1 text-sm text-stub-muted-foreground">
            Snap your first receipt to get started.
          </p>
        </div>
      )}

      {!loading && groups.length > 0 && (
        <div className="pb-4">
          {groups.map((group) => (
            <section key={group.month}>
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-stub-border bg-stub-background/95 px-4 py-2 backdrop-blur-md">
                <h2 className="text-sm font-semibold">{group.month}</h2>
                <span className="text-sm text-stub-muted-foreground">
                  {formatMoney(group.total, group.currency)}
                </span>
              </div>
              <div className="divide-y divide-stub-border">
                {group.items.map((entry) => (
                  <EntryRow key={entry.id} entry={entry} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
