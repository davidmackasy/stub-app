import type { ParsedReceipt, VisionExtractResult } from "./types";

const CONFIDENCE_THRESHOLD = 0.75;

function scoreToFieldConfidence(score: number): "high" | "low" {
  return score >= CONFIDENCE_THRESHOLD ? "high" : "low";
}

function parseVisionDate(dateStr: string | null): { iso: string; confidence: "high" | "low" } {
  if (!dateStr) {
    return { iso: new Date().toISOString(), confidence: "low" };
  }
  const parsed = new Date(dateStr.includes("T") ? dateStr : `${dateStr}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { iso: new Date().toISOString(), confidence: "low" };
  }
  return { iso: parsed.toISOString(), confidence: "high" };
}

export function visionToParsedReceipt(
  vision: VisionExtractResult,
  overallConfidence: number,
  defaultCategory: string
): ParsedReceipt {
  const scores = vision.confidence_per_field;
  const date = parseVisionDate(vision.date);

  return {
    merchant: {
      value: vision.merchant ?? "",
      confidence: vision.merchant
        ? scoreToFieldConfidence(scores.merchant)
        : "low",
    },
    purchasedAt: {
      value: date.iso,
      confidence: vision.date ? scoreToFieldConfidence(scores.date) : "low",
    },
    total: {
      value: vision.amount ?? 0,
      confidence:
        vision.amount !== null ? scoreToFieldConfidence(scores.amount) : "low",
    },
    taxAmount: {
      value: vision.tax,
      confidence:
        vision.tax !== null ? scoreToFieldConfidence(scores.tax) : "low",
    },
    currency: {
      value: vision.currency,
      confidence:
        vision.currency ? scoreToFieldConfidence(scores.currency) : "low",
    },
    paymentMethod: {
      value: vision.payment_method,
      confidence: vision.payment_method ? "high" : "low",
    },
    category: { value: defaultCategory, confidence: "low" },
    rawText: vision.raw_text,
    overallConfidence,
    parseSource: "vision",
  };
}
