"use client";

import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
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
import { getCategoryGradient, getCategoryIcon } from "@/lib/category-icons";
import { OTHER_CATEGORY } from "@/lib/categories";
import { UNCATEGORIZED_CATEGORY } from "@/lib/types";
import type { Category } from "@/lib/types";

function sortCategories(cats: Category[]): Category[] {
  const rank = (name: string) => {
    if (name === UNCATEGORIZED_CATEGORY) return 2;
    if (name === OTHER_CATEGORY) return 1;
    return 0;
  };
  return [...cats].sort((a, b) => {
    const ra = rank(a.name);
    const rb = rank(b.name);
    if (ra !== rb) return ra - rb;
    return a.name.localeCompare(b.name);
  });
}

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
    setCategories(sortCategories(cats));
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
            className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-hairline bg-paper px-3 py-2.5 text-sm"
          />
          <button
            type="button"
            onClick={handleAdd}
            className="touch-target shrink-0 rounded-xl bg-receipt px-4 py-2.5 text-sm text-paper shadow-receipt"
          >
            Add
          </button>
        </div>

        {message && (
          <p className="mt-3 text-sm text-clay" role="status">
            {message}
          </p>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-receipt border-t-transparent" />
          </div>
        ) : categories.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              emoji="🏷️"
              title="No categories yet"
              description="Add a category to organize your spend."
            />
          </div>
        ) : (
          <ul className="mt-6 divide-y divide-hairline rounded-2xl bg-paper-elevated shadow-contact">
            {categories.map((cat) => (
              <li key={cat.id} className="px-4 py-3">
                {editingId === cat.id ? (
                  <div className="flex flex-wrap gap-2">
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-hairline bg-paper px-3 py-2 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => handleRename(cat.id)}
                      className="touch-target text-sm text-receipt"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="touch-target text-sm text-clay"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`mr-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br shadow-contact ${getCategoryGradient(cat.name)}`}
                      aria-hidden
                    >
                      <span className="text-lg">{getCategoryIcon(cat.name)}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{cat.name}</p>
                      <p className="text-sm text-clay">
                        {formatMoney(totals[cat.name] ?? 0)}
                      </p>
                      {cat.isDefaultDeductible && (
                        <span className="mt-1 inline-block text-[10px] uppercase text-receipt">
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
                        className="touch-target min-h-[44px] text-receipt"
                      >
                        Rename
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleDeductible(cat)}
                        className="touch-target min-h-[44px] text-clay"
                      >
                        {cat.isDefaultDeductible ? "Unset deductible" : "Set deductible"}
                      </button>
                      {cat.name !== UNCATEGORIZED_CATEGORY && (
                        <button
                          type="button"
                          onClick={() => handleDelete(cat.id)}
                          className="touch-target min-h-[44px] text-receipt"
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
