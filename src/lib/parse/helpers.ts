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
    currency: { value: null, ...low },
    paymentMethod: { value: null, ...low },
    category: { value: defaultCategory, ...low },
    rawText,
    overallConfidence: 0,
    parseSource: "ocr",
  };
}

export function isLowQualityParse(result: ParsedReceipt): boolean {
  if (result.overallConfidence < 0.55) return true;
  const weakMerchant = !result.merchant.value.trim();
  const weakTotal = result.total.value === 0 && result.total.confidence === "low";
  const textLen = result.rawText.trim().length;
  return textLen < 15 || (weakMerchant && weakTotal);
}

export function parsedToForm(result: ParsedReceipt) {
  return {
    merchant: result.merchant.value,
    purchasedAt: result.purchasedAt.value.slice(0, 10),
    total: result.total.value > 0 ? result.total.value.toFixed(2) : "",
    taxAmount: result.taxAmount.value != null ? result.taxAmount.value.toFixed(2) : "",
    category: result.category.value,
    currency: result.currency.value ?? "",
    paymentMethod: result.paymentMethod.value ?? "",
  };
}
