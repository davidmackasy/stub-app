import type { Category, SpendEntry } from "@/lib/types";
import { getDb } from "./index";

export async function getAllEntries(): Promise<SpendEntry[]> {
  const db = await getDb();
  const entries = await db.getAll("entries");
  return entries.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function getEntry(id: string): Promise<SpendEntry | undefined> {
  const db = await getDb();
  return db.get("entries", id);
}

export async function putEntry(entry: SpendEntry): Promise<void> {
  const db = await getDb();
  await db.put("entries", entry);
}

export async function deleteEntry(id: string): Promise<void> {
  const db = await getDb();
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
