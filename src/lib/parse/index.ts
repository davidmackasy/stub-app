import Tesseract from "tesseract.js";
import { extractFromText } from "./extract";
import type { ParsedReceipt } from "./types";

export type { ParsedReceipt, FieldConfidence, ConfidentField } from "./types";

export async function parseReceiptImage(
  blob: Blob,
  defaultCategory = "Other"
): Promise<ParsedReceipt> {
  const { data } = await Tesseract.recognize(blob, "eng", {
    logger: () => {},
  });

  return extractFromText(data.text, defaultCategory);
}
