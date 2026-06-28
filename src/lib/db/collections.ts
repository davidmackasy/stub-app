import type { Collection, CollectionKind } from "@/lib/types";
import { newId } from "@/lib/id";
import { getDb } from "./index";

export async function getAllCollections(): Promise<Collection[]> {
  const db = await getDb();
  const list = await db.getAll("collections");
  return list.sort((a, b) => a.name.localeCompare(b.name));
}

export async function getCollection(id: string): Promise<Collection | undefined> {
  const db = await getDb();
  return db.get("collections", id);
}

export async function putCollection(collection: Collection): Promise<void> {
  const db = await getDb();
  await db.put("collections", collection);
}

export async function deleteCollection(id: string): Promise<void> {
  const db = await getDb();
  await db.delete("collections", id);

  const entries = await db.getAll("entries");
  await Promise.all(
    entries
      .filter((e) => e.collectionIds?.includes(id))
      .map((e) =>
        db.put("entries", {
          ...e,
          collectionIds: (e.collectionIds ?? []).filter((cid) => cid !== id),
        })
      )
  );
}

export async function createCollection(
  name: string,
  kind: CollectionKind = "custom",
  description?: string
): Promise<Collection> {
  const collection: Collection = {
    id: newId("col"),
    name: name.trim(),
    kind,
    description: description?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };
  await putCollection(collection);
  return collection;
}

export async function addEntryToCollection(entryId: string, collectionId: string): Promise<void> {
  const db = await getDb();
  const entry = await db.get("entries", entryId);
  if (!entry) return;
  const ids = entry.collectionIds ?? [];
  if (ids.includes(collectionId)) return;
  await db.put("entries", { ...entry, collectionIds: [...ids, collectionId] });
}

export async function removeEntryFromCollection(
  entryId: string,
  collectionId: string
): Promise<void> {
  const db = await getDb();
  const entry = await db.get("entries", entryId);
  if (!entry) return;
  await db.put("entries", {
    ...entry,
    collectionIds: (entry.collectionIds ?? []).filter((id) => id !== collectionId),
  });
}

export async function getEntriesInCollection(
  collectionId: string,
  getAllEntries: () => Promise<import("@/lib/types").SpendEntry[]>
): Promise<import("@/lib/types").SpendEntry[]> {
  const entries = await getAllEntries();
  return entries.filter((e) => e.collectionIds?.includes(collectionId));
}
