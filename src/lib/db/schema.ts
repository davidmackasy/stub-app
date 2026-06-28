import type { DBSchema, IDBPDatabase } from "idb";
import type { Category, SpendEntry } from "@/lib/types";

export const DB_NAME = "stub";
export const DB_VERSION = 1;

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
  images: {
    key: string;
    value: {
      id: string;
      blob: Blob;
      createdAt: string;
    };
  };
}

export type StubDatabase = IDBPDatabase<StubDB>;
