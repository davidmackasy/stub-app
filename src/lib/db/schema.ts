import type { DBSchema, IDBPDatabase } from "idb";
import type { Category, Collection, MerchantCategoryRule, SpendEntry } from "@/lib/types";
import type { AppSettings } from "@/lib/settings-types";

export const DB_NAME = "stub";
export const DB_VERSION = 3;

export interface StubDB extends DBSchema {
  entries: {
    key: string;
    value: SpendEntry;
    indexes: {
      "by-created": string;
      "by-purchased": string;
      "by-merchant": string;
      "by-category": string;
    };
  };
  categories: {
    key: string;
    value: Category;
  };
  collections: {
    key: string;
    value: Collection;
  };
  merchantRules: {
    key: string;
    value: MerchantCategoryRule;
    indexes: {
      "by-merchant-key": string;
    };
  };
  images: {
    key: string;
    value: {
      id: string;
      blob: Blob;
      createdAt: string;
    };
  };
  settings: {
    key: string;
    value: AppSettings;
  };
}

export type StubDatabase = IDBPDatabase<StubDB>;
