import type { IDBPDatabase } from "idb";
import {
  CATEGORY_CATALOG_VERSION,
  DEFAULT_CATEGORIES,
  LEGACY_CATEGORY_RENAMES,
} from "@/lib/categories";
import { newId } from "@/lib/id";
import type { StubDB } from "./schema";

function renameCategory(name: string): string {
  return LEGACY_CATEGORY_RENAMES[name] ?? name;
}

export async function migrateCategoryCatalog(db: IDBPDatabase<StubDB>) {
  const settings = await db.get("settings", "app");
  if ((settings?.categoryCatalogVersion ?? 0) >= CATEGORY_CATALOG_VERSION) {
    return;
  }

  const cats = await db.getAll("categories");
  if (cats.length === 0) {
    if (settings) {
      await db.put("settings", {
        ...settings,
        categoryCatalogVersion: CATEGORY_CATALOG_VERSION,
      });
    }
    return;
  }

  const now = new Date().toISOString();

  for (const cat of cats) {
    const newName = LEGACY_CATEGORY_RENAMES[cat.name];
    if (!newName) continue;
    const def = DEFAULT_CATEGORIES.find((c) => c.name === newName);
    await db.put("categories", {
      ...cat,
      name: newName,
      isDefaultDeductible: def?.isDefaultDeductible ?? cat.isDefaultDeductible,
    });
  }

  const entries = await db.getAll("entries");
  for (const entry of entries) {
    const newCategory = renameCategory(entry.category);
    if (newCategory !== entry.category) {
      await db.put("entries", { ...entry, category: newCategory });
    }
  }

  const rules = await db.getAll("merchantRules");
  for (const rule of rules) {
    const newCategory = renameCategory(rule.category);
    if (newCategory !== rule.category) {
      await db.put("merchantRules", { ...rule, category: newCategory });
    }
  }

  const refreshed = await db.getAll("categories");
  const names = new Set(refreshed.map((c) => c.name));

  for (const def of DEFAULT_CATEGORIES) {
    if (names.has(def.name)) continue;
    await db.put("categories", {
      id: newId("cat"),
      name: def.name,
      isDefaultDeductible: def.isDefaultDeductible,
      createdAt: now,
    });
  }

  if (settings) {
    const newDefault = renameCategory(settings.defaultCategory);
    await db.put("settings", {
      ...settings,
      defaultCategory: names.has(newDefault) || DEFAULT_CATEGORIES.some((c) => c.name === newDefault)
        ? newDefault
        : settings.defaultCategory,
      categoryCatalogVersion: CATEGORY_CATALOG_VERSION,
    });
  }
}
