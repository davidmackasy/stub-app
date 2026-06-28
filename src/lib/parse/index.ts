import Tesseract from "tesseract.js";
import { extractFromText } from "./extract";
import { visionToParsedReceipt } from "./map-vision";
import type { ParsedReceipt } from "./types";
import { parseWithVision } from "./vision";

export type { ParsedReceipt, FieldConfidence, ConfidentField } from "./types";

const LOW_CONFIDENCE_THRESHOLD = 0.55;

export async function parseReceiptImage(
  blob: Blob,
  defaultCategory = "Other"
): Promise<ParsedReceipt> {
  const visionResult = await parseWithVision(blob);

  if (visionResult) {
    const parsed = visionToParsedReceipt(
      visionResult.result,
      visionResult.overallConfidence,
      defaultCategory
    );
    if (parsed.rawText.trim().length < 10 && visionResult.result.raw_text) {
      parsed.rawText = visionResult.result.raw_text;
    }
    return parsed;
  }

  const { data } = await Tesseract.recognize(blob, "eng", {
    logger: () => {},
  });

  return extractFromText(data.text, defaultCategory);
}

export function shouldRouteToManualEntry(result: ParsedReceipt): boolean {
  return (
    result.overallConfidence < LOW_CONFIDENCE_THRESHOLD ||
    (!result.merchant.value.trim() && result.total.value === 0)
  );
}
