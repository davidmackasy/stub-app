"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  createCollection,
  deleteCollection,
  getAllCollections,
} from "@/lib/db/collections";
import { getAllEntries } from "@/lib/db/entries";
import { useReloadOnVisible } from "@/hooks/useReloadOnVisible";
import { formatMoney } from "@/lib/format";
import type { Collection, CollectionKind, SpendEntry } from "@/lib/types";

const KIND_LABELS: Record<CollectionKind, string> = {
  client: "Client",
  trip: "Trip",
  tax_year: "Tax year",
  custom: "Custom",
};

export function CollectionsClient() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [entries, setEntries] = useState<SpendEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [newKind, setNewKind] = useState<CollectionKind>("custom");
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [cols, ents] = await Promise.all([getAllCollections(), getAllEntries()]);
    setCollections(cols);
    setEntries(ents);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useReloadOnVisible(load);

  async function handleCreate() {
    const name = newName.trim();
    if (!name) return;
    await createCollection(name, newKind);
    setNewName("");
    setMessage(null);
    await load();
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete collection "${name}"? Entries stay in your tape — only the folder is removed.`)) return;
    await deleteCollection(id);
    await load();
  }

  function collectionStats(collectionId: string) {
    const matched = entries.filter((e) => e.collectionIds?.includes(collectionId));
    const total = matched.reduce((s, e) => s + e.total, 0);
    const currency = matched[0]?.currency ?? "CAD";
    return { count: matched.length, total, currency };
  }

  return (
    <>
      <PageHeader
        feature="categories"
        title="Collections"
        subtitle="Group receipts by client, trip, or tax year"
      />

      <div className="mt-6 space-y-4">
        <div className="rounded-2xl bg-paper-elevated p-4 shadow-contact">
          <p className="text-sm text-clay">New collection</p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Acme Corp, Q1 trip, 2025 taxes"
              className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-hairline bg-paper px-3 py-2.5 text-sm shadow-contact"
            />
            <select
              value={newKind}
              onChange={(e) => setNewKind(e.target.value as CollectionKind)}
              className="rounded-xl border border-hairline bg-paper px-3 py-2.5 text-sm shadow-contact"
            >
              {(Object.keys(KIND_LABELS) as CollectionKind[]).map((k) => (
                <option key={k} value={k}>
                  {KIND_LABELS[k]}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleCreate}
              className="touch-target shrink-0 rounded-xl bg-receipt px-5 py-2.5 text-sm text-paper shadow-receipt"
            >
              Create
            </button>
          </div>
        </div>

        {message && (
          <p className="text-sm text-clay" role="status">
            {message}
          </p>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-receipt border-t-transparent" />
          </div>
        ) : collections.length === 0 ? (
          <EmptyState
            emoji="📁"
            title="No collections yet"
            description="Create a folder to organize receipts by client, trip, or tax year — then export the whole set."
          />
        ) : (
          <ul className="divide-y divide-hairline rounded-2xl bg-paper-elevated shadow-contact">
            {collections.map((col) => {
              const stats = collectionStats(col.id);
              return (
                <li key={col.id} className="flex items-start justify-between gap-3 px-4 py-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm text-ink">{col.name}</p>
                    <p className="mt-0.5 text-xs text-clay">
                      {KIND_LABELS[col.kind]} · {stats.count} entr{stats.count === 1 ? "y" : "ies"}
                    </p>
                    <p className="mt-1 font-mono text-sm text-receipt">
                      {formatMoney(stats.total, stats.currency)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col gap-2 text-right text-xs">
                    <Link href={`/export?collection=${col.id}`} className="text-receipt">
                      Export →
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(col.id, col.name)}
                      className="text-clay"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
