import type { Category, SpendEntry } from "@/lib/types";
import { UNCATEGORIZED_CATEGORY } from "@/lib/types";
import { normalizeSpendEntry } from "@/lib/normalize-entry";
import { newId } from "@/lib/id";
import { getDb } from "./index";

export async function getAllEntries(): Promise<SpendEntry[]> {
  const db = await getDb();
  const entries = await db.getAll("entries");
  return entries
    .map(normalizeSpendEntry)
    .sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export async function getEntry(id: string): Promise<SpendEntry | undefined> {
  const db = await getDb();
  const entry = await db.get("entries", id);
  return entry ? normalizeSpendEntry(entry) : undefined;
}

export async function putEntry(entry: SpendEntry): Promise<void> {
  const db = await getDb();
  await db.put("entries", normalizeSpendEntry(entry));
}

export async function deleteEntry(id: string): Promise<void> {
  const db = await getDb();
  const entry = await db.get("entries", id);
  if (entry?.sourceImageRef) {
    await db.delete("images", entry.sourceImageRef);
  }
  await db.delete("entries", id);
}

export async function getAllCategories(): Promise<Category[]> {
  const db = await getDb();
  return db.getAll("categories");
}

export async function putCategory(category: Category): Promise<void> {
  const db = await getDb();
  await db.put("categories", category);
}

export async function deleteCategory(id: string): Promise<void> {
  const db = await getDb();
  await db.delete("categories", id);
}

export async function ensureUncategorizedCategory(): Promise<Category> {
  const db = await getDb();
  const cats = await db.getAll("categories");
  const existing = cats.find((c) => c.name === UNCATEGORIZED_CATEGORY);
  if (existing) return existing;

  const created: Category = {
    id: newId("cat"),
    name: UNCATEGORIZED_CATEGORY,
    isDefaultDeductible: false,
    createdAt: new Date().toISOString(),
  };
  await db.put("categories", created);
  return created;
}

export async function renameCategoryWithEntries(
  categoryId: string,
  newName: string
): Promise<void> {
  const db = await getDb();
  const cat = await db.get("categories", categoryId);
  if (!cat) return;

  const oldName = cat.name;
  const trimmed = newName.trim();
  if (!trimmed || trimmed === oldName) return;

  await db.put("categories", { ...cat, name: trimmed });

  const entries = await db.getAll("entries");
  await Promise.all(
    entries
      .filter((e) => e.category === oldName)
      .map((e) => db.put("entries", { ...e, category: trimmed }))
  );
}

export async function deleteCategoryWithReassign(categoryId: string): Promise<number> {
  const db = await getDb();
  const cat = await db.get("categories", categoryId);
  if (!cat) return 0;

  if (cat.name === UNCATEGORIZED_CATEGORY) {
    throw new Error("Cannot delete the Uncategorized category.");
  }

  await ensureUncategorizedCategory();

  const entries = await db.getAll("entries");
  const affected = entries.filter((e) => e.category === cat.name);
  await Promise.all(
    affected.map((e) =>
      db.put("entries", { ...e, category: UNCATEGORIZED_CATEGORY })
    )
  );

  await db.delete("categories", categoryId);
  return affected.length;
}

export function computeCategoryTotals(
  entries: SpendEntry[]
): Record<string, number> {
  const map: Record<string, number> = {};
  for (const e of entries) {
    map[e.category] = (map[e.category] ?? 0) + e.total;
  }
  return map;
}

export async function storeImage(id: string, blob: Blob): Promise<string> {
  const db = await getDb();
  await db.put("images", {
    id,
    blob,
    createdAt: new Date().toISOString(),
  });
  return id;
}

export async function getImage(id: string): Promise<Blob | undefined> {
  const db = await getDb();
  const record = await db.get("images", id);
  return record?.blob;
}

export async function deleteImage(id: string): Promise<void> {
  const db = await getDb();
  await db.delete("images", id);
}
