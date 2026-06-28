"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { deleteCategory, getAllCategories, getAllEntries, putCategory } from "@/lib/db/entries";
import { formatMoney } from "@/lib/format";
import { newId } from "@/lib/id";
import type { Category } from "@/lib/types";

export function CategoriesClient() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [totals, setTotals] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  async function load() {
    const [cats, entries] = await Promise.all([getAllCategories(), getAllEntries()]);
    const map: Record<string, number> = {};
    for (const e of entries) {
      map[e.category] = (map[e.category] ?? 0) + e.total;
    }
    setCategories(cats.sort((a, b) => a.name.localeCompare(b.name)));
    setTotals(map);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd() {
    const name = newName.trim();
    if (!name) return;
    const cat: Category = {
      id: newId("cat"),
      name,
      isDefaultDeductible: false,
      createdAt: new Date().toISOString(),
    };
    await putCategory(cat);
    setNewName("");
    await load();
  }

  async function handleRename(id: string) {
    const name = editName.trim();
    if (!name) return;
    const cat = categories.find((c) => c.id === id);
    if (!cat) return;
    await putCategory({ ...cat, name });
    setEditingId(null);
    await load();
  }

  async function handleDelete(id: string) {
    const cat = categories.find((c) => c.id === id);
    if (!cat || !confirm(`Delete category "${cat.name}"?`)) return;
    await deleteCategory(id);
    await load();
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
            className="flex-1 rounded-lg border border-stub-border bg-stub-background px-3 py-2.5 text-sm"
          />
          <button
            type="button"
            onClick={handleAdd}
            className="rounded-lg bg-stub-accent px-4 py-2.5 text-sm font-semibold text-stub-accent-foreground"
          >
            Add
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-stub-accent border-t-transparent" />
          </div>
        ) : (
          <ul className="mt-6 divide-y divide-stub-border rounded-xl border border-stub-border bg-stub-card">
            {categories.map((cat) => (
              <li key={cat.id} className="px-4 py-3">
                {editingId === cat.id ? (
                  <div className="flex gap-2">
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="flex-1 rounded-lg border border-stub-border bg-stub-background px-3 py-2 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => handleRename(cat.id)}
                      className="text-sm text-stub-accent"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="text-sm text-stub-muted-foreground"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{cat.name}</p>
                      <p className="text-sm text-stub-muted-foreground">
                        {formatMoney(totals[cat.name] ?? 0)}
                      </p>
                      {cat.isDefaultDeductible && (
                        <span className="mt-1 inline-block text-[10px] uppercase text-stub-accent">
                          Default deductible
                        </span>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-col gap-1 text-right text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(cat.id);
                          setEditName(cat.name);
                        }}
                        className="text-stub-accent"
                      >
                        Rename
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleDeductible(cat)}
                        className="text-stub-muted-foreground"
                      >
                        {cat.isDefaultDeductible ? "Unset deductible" : "Set deductible"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(cat.id)}
                        className="text-stub-destructive"
                      >
                        Delete
                      </button>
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
