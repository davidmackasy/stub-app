import type { ProtectionFormState } from "./types";
import { addDaysFromPurchase } from "./dates";
import { isConsumablePurchase } from "./consumables";

export function emptyProtectionForm(): ProtectionFormState {
  return {
    returnPreset: "none",
    returnableUntil: null,
    returnReminderEnabled: false,
    returnReminderDaysBefore: null,
    warrantyPreset: "none",
    warrantyUntil: null,
    warrantyReminderEnabled: false,
    warrantyReminderDaysBefore: null,
  };
}

export type CategoryProtectionDefaults = {
  returnDays: number | null;
  warrantyDays: number | null;
  returnReminderDefault: boolean;
  warrantyReminderDefault: boolean;
};

/** Categories with no return window by default. */
export const NON_RETURNABLE_CATEGORIES = new Set([
  "Groceries",
  "Dining & Restaurants",
  "Gas & Fuel",
  "Transit & Parking",
]);

/** Categories that default warranty reminders ON. */
export const WARRANTY_REMINDER_DEFAULT_CATEGORIES = new Set([
  "Electronics",
  "Home & Hardware",
]);

const CATEGORY_DEFAULTS: Record<string, CategoryProtectionDefaults> = {
  "Shopping & Retail": {
    returnDays: 30,
    warrantyDays: null,
    returnReminderDefault: false,
    warrantyReminderDefault: false,
  },
  Electronics: {
    returnDays: 30,
    warrantyDays: 365,
    returnReminderDefault: false,
    warrantyReminderDefault: true,
  },
  "Home & Hardware": {
    returnDays: 30,
    warrantyDays: 365,
    returnReminderDefault: false,
    warrantyReminderDefault: true,
  },
  "Personal Care": {
    returnDays: 30,
    warrantyDays: null,
    returnReminderDefault: false,
    warrantyReminderDefault: false,
  },
  "Drugstore & Pharmacy": {
    returnDays: 30,
    warrantyDays: null,
    returnReminderDefault: false,
    warrantyReminderDefault: false,
  },
  "Auto & Repairs": {
    returnDays: 30,
    warrantyDays: 90,
    returnReminderDefault: false,
    warrantyReminderDefault: false,
  },
};

const FALLBACK_DEFAULTS: CategoryProtectionDefaults = {
  returnDays: 30,
  warrantyDays: null,
  returnReminderDefault: false,
  warrantyReminderDefault: false,
};

export function getCategoryProtectionDefaults(category: string): CategoryProtectionDefaults {
  if (NON_RETURNABLE_CATEGORIES.has(category)) {
    return {
      returnDays: null,
      warrantyDays: null,
      returnReminderDefault: false,
      warrantyReminderDefault: false,
    };
  }
  return CATEGORY_DEFAULTS[category] ?? FALLBACK_DEFAULTS;
}

export function buildDefaultProtectionForm(
  category: string,
  purchasedAt: string,
  merchant = ""
): ProtectionFormState {
  if (isConsumablePurchase(category, merchant)) {
    return emptyProtectionForm();
  }
  const defs = getCategoryProtectionDefaults(category);
  const returnableUntil =
    defs.returnDays != null ? addDaysFromPurchase(purchasedAt, defs.returnDays) : null;
  const warrantyUntil =
    defs.warrantyDays != null ? addDaysFromPurchase(purchasedAt, defs.warrantyDays) : null;

  return {
    returnPreset: defs.returnDays == null ? "none" : daysToReturnPreset(defs.returnDays),
    returnableUntil,
    returnReminderEnabled: defs.returnReminderDefault,
    returnReminderDaysBefore: defs.returnReminderDefault ? 7 : null,
    warrantyPreset: defs.warrantyDays == null ? "none" : daysToWarrantyPreset(defs.warrantyDays),
    warrantyUntil,
    warrantyReminderEnabled: defs.warrantyReminderDefault,
    warrantyReminderDaysBefore: defs.warrantyReminderDefault ? 30 : null,
  };
}

function daysToReturnPreset(days: number): ProtectionFormState["returnPreset"] {
  if (days === 14) return "14";
  if (days === 30) return "30";
  if (days === 60) return "60";
  if (days === 90) return "90";
  return "custom";
}

function daysToWarrantyPreset(days: number): ProtectionFormState["warrantyPreset"] {
  if (days === 90) return "90";
  if (days === 365) return "365";
  if (days === 730) return "730";
  return "custom";
}
