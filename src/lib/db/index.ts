import { openDB, type IDBPDatabase } from "idb";
import { DEFAULT_CATEGORIES } from "@/lib/categories";
import { DEFAULT_SETTINGS } from "@/lib/settings-types";
import { DB_NAME, DB_VERSION, type StubDB, type StubDatabase } from "./schema";
import { migrateCategoryCatalog } from "./migrate-categories";

let dbPromise: Promise<StubDatabase> | null = null;

function isBrowser() {
  return typeof window !== "undefined" && typeof indexedDB !== "undefined";
}

async function seedCategories(db: IDBPDatabase<StubDB>) {
  const count = await db.count("categories");
  if (count > 0) return;

  const now = new Date().toISOString();
  const tx = db.transaction("categories", "readwrite");
  await Promise.all(
    DEFAULT_CATEGORIES.map((cat, i) =>
      tx.store.put({
        id: `cat-${i}`,
        name: cat.name,
        isDefaultDeductible: cat.isDefaultDeductible,
        createdAt: now,
      })
    )
  );
  await tx.done;
}

async function seedSettings(db: IDBPDatabase<StubDB>) {
  const existing = await db.get("settings", "app");
  if (existing) {
    if (!existing.milestonesEarned) {
      await db.put("settings", {
        ...existing,
        milestonesEarned: [],
        exportCount: existing.exportCount ?? 0,
      });
    }
    return;
  }
  await db.put("settings", DEFAULT_SETTINGS);
}

export async function getDb(): Promise<StubDatabase> {
  if (!isBrowser()) {
    return Promise.reject(new Error("IndexedDB is only available in the browser"));
  }

  if (!dbPromise) {
    dbPromise = openDB<StubDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        if (!db.objectStoreNames.contains("entries")) {
          const entries = db.createObjectStore("entries", { keyPath: "id" });
          entries.createIndex("by-created", "createdAt");
          entries.createIndex("by-purchased", "purchasedAt");
          entries.createIndex("by-merchant", "merchant");
          entries.createIndex("by-category", "category");
        }

        if (!db.objectStoreNames.contains("categories")) {
          db.createObjectStore("categories", { keyPath: "id" });
        }

        if (!db.objectStoreNames.contains("images")) {
          db.createObjectStore("images", { keyPath: "id" });
        }

        if (!db.objectStoreNames.contains("settings")) {
          db.createObjectStore("settings", { keyPath: "id" });
        }

        if (oldVersion < 3) {
          if (!db.objectStoreNames.contains("collections")) {
            db.createObjectStore("collections", { keyPath: "id" });
          }
          if (!db.objectStoreNames.contains("merchantRules")) {
            const rules = db.createObjectStore("merchantRules", { keyPath: "id" });
            rules.createIndex("by-merchant-key", "merchantKey", { unique: true });
          }
        }
      },
    }).then(async (db) => {
      await seedCategories(db);
      await migrateCategoryCatalog(db);
      await seedSettings(db);
      return db;
    });
  }

  return dbPromise;
}

export async function resetDb() {
  if (!isBrowser()) return;
  dbPromise = null;
  await new Promise<void>((resolve, reject) => {
    const req = indexedDB.deleteDatabase(DB_NAME);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}
