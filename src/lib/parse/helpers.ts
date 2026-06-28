import type { ParsedReceipt } from "./types";

export function createManualParsedReceipt(
  defaultCategory: string,
  rawText = ""
): ParsedReceipt {
  const low = { confidence: "low" as const };
  return {
    merchant: { value: "", ...low },
    purchasedAt: { value: new Date().toISOString(), ...low },
    total: { value: 0, ...low },
    taxAmount: { value: null, ...low },
    category: { value: defaultCategory, ...low },
    rawText,
  };
}

export function isLowQualityParse(result: ParsedReceipt): boolean {
  const textLen = result.rawText.trim().length;
  const weakMerchant =
    !result.merchant.value.trim() ||
    result.merchant.value === "Unknown merchant";
  const weakTotal =
    result.total.value === 0 && result.total.confidence === "low";
  return textLen < 15 || (weakMerchant && weakTotal);
}

export function parsedToForm(result: ParsedReceipt) {
  return {
    merchant: result.merchant.value,
    purchasedAt: result.purchasedAt.value.slice(0, 10),
    total: result.total.value.toFixed(2),
    taxAmount: result.taxAmount.value?.toFixed(2) ?? "",
    category: result.category.value,
  };
}
