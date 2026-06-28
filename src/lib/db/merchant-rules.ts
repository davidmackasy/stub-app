import type { MerchantCategoryRule } from "@/lib/types";
import { newId } from "@/lib/id";
import { getDb } from "./index";

export function normalizeMerchantKey(merchant: string): string {
  return merchant.trim().toLowerCase().replace(/\s+/g, " ");
}

export async function suggestCategoryForMerchant(merchant: string): Promise<string | null> {
  const key = normalizeMerchantKey(merchant);
  if (!key) return null;

  const db = await getDb();
  const rule = await db.getFromIndex("merchantRules", "by-merchant-key", key);
  return rule?.category ?? null;
}

export async function rememberMerchantCategory(
  merchant: string,
  category: string
): Promise<void> {
  const key = normalizeMerchantKey(merchant);
  if (!key || !category.trim()) return;

  const db = await getDb();
  const existing = await db.getFromIndex("merchantRules", "by-merchant-key", key);

  const rule: MerchantCategoryRule = existing
    ? { ...existing, category: category.trim(), updatedAt: new Date().toISOString() }
    : {
        id: newId("rule"),
        merchantKey: key,
        category: category.trim(),
        updatedAt: new Date().toISOString(),
      };

  await db.put("merchantRules", rule);
}

export async function getAllMerchantRules(): Promise<MerchantCategoryRule[]> {
  const db = await getDb();
  return db.getAll("merchantRules");
}
