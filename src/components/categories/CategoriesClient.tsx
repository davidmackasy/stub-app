"use client";

import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import {
  computeCategoryTotals,
  deleteCategoryWithReassign,
  getAllCategories,
  getAllEntries,
  putCategory,
  renameCategoryWithEntries,
} from "@/lib/db/entries";
import { useReloadOnVisible } from "@/hooks/useReloadOnVisible";
import { formatMoney } from "@/lib/format";
import { newId } from "@/lib/id";
import { UNCATEGORIZED_CATEGORY } from "@/lib/types";
import type { Category } from "@/lib/types";

export function CategoriesClient() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [totals, setTotals] = useState<Record<string, number>>({});
  const [entryCounts, setEntryCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [cats, entries] = await Promise.all([getAllCategories(), getAllEntries()]);
    setCategories(cats.sort((a, b) => a.name.localeCompare(b.name)));
    setTotals(computeCategoryTotals(entries));
    const counts: Record<string, number> = {};
    for (const e of entries) {
      counts[e.category] = (counts[e.category] ?? 0) + 1;
    }
    setEntryCounts(counts);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useReloadOnVisible(load);

  async function handleAdd() {
    const name = newName.trim();
    if (!name) return;
    if (categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      setMessage("That category already exists.");
      return;
    }
    const cat: Category = {
      id: newId("cat"),
      name,
      isDefaultDeductible: false,
      createdAt: new Date().toISOString(),
    };
    await putCategory(cat);
    setNewName("");
    setMessage(null);
    await load();
  }

  async function handleRename(id: string) {
    const name = editName.trim();
    if (!name) return;
    await renameCategoryWithEntries(id, name);
    setEditingId(null);
    setMessage(null);
    await load();
  }

  async function handleDelete(id: string) {
    const cat = categories.find((c) => c.id === id);
    if (!cat) return;

    const entryCount = entryCounts[cat.name] ?? 0;
    const prompt =
      entryCount > 0
        ? `Delete "${cat.name}"? ${entryCount} entr${entryCount === 1 ? "y" : "ies"} will move to ${UNCATEGORIZED_CATEGORY}.`
        : `Delete category "${cat.name}"?`;

    if (!confirm(prompt)) return;

    try {
      const moved = await deleteCategoryWithReassign(id);
      setMessage(
        moved > 0
          ? `Moved ${moved} entr${moved === 1 ? "y" : "ies"} to ${UNCATEGORIZED_CATEGORY}.`
          : null
      );
      await load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not delete category.");
    }
  }

  async function toggleDeductible(cat: Category) {
    await putCategory({ ...cat, isDefaultDeductible: !cat.isDefaultDeductible });
    await load();
  }

  return (
    <>
      <PageHeader
        feature="categories"
        title="Categories"
        subtitle="Manage categories and see spend totals"
      />

      <div className="px-4 pb-8">
        <div className="flex gap-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New category name"
            className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-stub-border bg-stub-background px-3 py-2.5 text-sm"
          />
          <button
            type="button"
            onClick={handleAdd}
            className="touch-target shrink-0 rounded-lg bg-stub-accent px-4 py-2.5 text-sm font-semibold text-stub-accent-foreground"
          >
            Add
          </button>
        </div>

        {message && (
          <p className="mt-3 text-sm text-stub-muted-foreground" role="status">
            {message}
          </p>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-stub-accent border-t-transparent" />
          </div>
        ) : categories.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-4xl" aria-hidden>
              🏷️
            </p>
            <p className="mt-4 font-medium">No categories yet</p>
            <p className="mt-1 text-sm text-stub-muted-foreground">
              Add a category to organize your spend.
            </p>
          </div>
        ) : (
          <ul className="mt-6 divide-y divide-stub-border rounded-xl border border-stub-border bg-stub-card">
            {categories.map((cat) => (
              <li key={cat.id} className="px-4 py-3">
                {editingId === cat.id ? (
                  <div className="flex flex-wrap gap-2">
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-stub-border bg-stub-background px-3 py-2 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => handleRename(cat.id)}
                      className="touch-target text-sm text-stub-accent"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="touch-target text-sm text-stub-muted-foreground"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{cat.name}</p>
                      <p className="text-sm text-stub-muted-foreground">
                        {formatMoney(totals[cat.name] ?? 0)}
                      </p>
                      {cat.isDefaultDeductible && (
                        <span className="mt-1 inline-block text-[10px] uppercase text-stub-accent">
                          Default deductible
                        </span>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-col gap-2 text-right text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(cat.id);
                          setEditName(cat.name);
                        }}
                        className="touch-target min-h-[44px] text-stub-accent"
                      >
                        Rename
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleDeductible(cat)}
                        className="touch-target min-h-[44px] text-stub-muted-foreground"
                      >
                        {cat.isDefaultDeductible ? "Unset deductible" : "Set deductible"}
                      </button>
                      {cat.name !== UNCATEGORIZED_CATEGORY && (
                        <button
                          type="button"
                          onClick={() => handleDelete(cat.id)}
                          className="touch-target min-h-[44px] text-stub-destructive"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
