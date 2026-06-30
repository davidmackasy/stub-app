import { NON_RETURNABLE_CATEGORIES } from "./defaults";

/** Merchant names that should never get return/warranty estimates. */
const CONSUMABLE_MERCHANT_KEYWORDS = [
  "wendy",
  "mcdonald",
  "burger king",
  "starbucks",
  "tim hortons",
  "subway",
  "chipotle",
  "taco bell",
  "kfc",
  "pizza hut",
  "dunkin",
  "domino",
  "popeyes",
  "a&w",
  "harvey",
  "five guys",
  "shake shack",
  "uber eats",
  "doordash",
  "grubhub",
  "skip the dishes",
  "foodora",
  "panera",
  "jollibee",
  "panda express",
  "costa coffee",
  "second cup",
];

export function isConsumablePurchase(category: string | undefined | null, merchant: string | undefined | null): boolean {
  if (category && NON_RETURNABLE_CATEGORIES.has(category)) return true;
  const m = (merchant ?? "").trim().toLowerCase();
  if (!m) return false;
  return CONSUMABLE_MERCHANT_KEYWORDS.some((kw) => m.includes(kw));
}

export function shouldOfferProtections(
  category: string | undefined | null,
  merchant: string | undefined | null
): boolean {
  return !isConsumablePurchase(category, merchant);
}
