import type { ConfidentField, ParsedReceipt } from "./types";

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  Meals: ["restaurant", "cafe", "coffee", "food", "pizza", "burger", "doordash", "uber eats"],
  Software: ["software", "saas", "subscription", "adobe", "github", "aws", "cloud"],
  Supplies: ["office", "supplies", "staples", "depot", "hardware"],
  Travel: ["hotel", "airbnb", "flight", "airline", "uber", "lyft", "gas", "fuel"],
};

function parseAmount(text: string): number | null {
  const match = text.match(/\$?\s*([\d,]+\.\d{2})/);
  if (!match) return null;
  return parseFloat(match[1].replace(/,/g, ""));
}

function extractTotal(lines: string[]): ConfidentField<number> {
  const totalPatterns = [/total/i, /amount due/i, /balance/i, /grand total/i];

  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i];
    if (totalPatterns.some((p) => p.test(line))) {
      const amount = parseAmount(line);
      if (amount !== null) return { value: amount, confidence: "high" };
    }
  }

  const amounts = lines
    .map(parseAmount)
    .filter((n): n is number => n !== null && n > 0);

  if (amounts.length > 0) {
    return { value: amounts[amounts.length - 1], confidence: "low" };
  }

  return { value: 0, confidence: "low" };
}

function extractTax(lines: string[]): ConfidentField<number | null> {
  const taxPatterns = [/tax/i, /hst/i, /gst/i, /vat/i, /pst/i];

  for (const line of lines) {
    if (taxPatterns.some((p) => p.test(line))) {
      const amount = parseAmount(line);
      if (amount !== null) return { value: amount, confidence: "high" };
    }
  }

  return { value: null, confidence: "low" };
}

function extractDate(text: string): ConfidentField<string> {
  const patterns = [
    /(\d{4}[-/]\d{1,2}[-/]\d{1,2})/,
    /(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})/,
    /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2},?\s+\d{4})/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const parsed = new Date(match[1]);
      if (!Number.isNaN(parsed.getTime())) {
        return { value: parsed.toISOString(), confidence: "high" };
      }
    }
  }

  return { value: new Date().toISOString(), confidence: "low" };
}

function extractMerchant(lines: string[]): ConfidentField<string> {
  const skip = /receipt|invoice|order|thank you|welcome|tel|phone|www\.|http/i;

  for (const line of lines.slice(0, 8)) {
    if (line.length >= 2 && line.length <= 60 && !skip.test(line)) {
      return { value: line.trim(), confidence: "high" };
    }
  }

  return { value: "Unknown merchant", confidence: "low" };
}

function guessCategory(text: string, defaultCategory: string): ConfidentField<string> {
  const lower = text.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) {
      return { value: category, confidence: "high" };
    }
  }
  return { value: defaultCategory, confidence: "low" };
}

export function extractFromText(
  rawText: string,
  defaultCategory = "Other"
): ParsedReceipt {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  return {
    merchant: extractMerchant(lines),
    purchasedAt: extractDate(rawText),
    total: extractTotal(lines),
    taxAmount: extractTax(lines),
    category: guessCategory(rawText, defaultCategory),
    rawText,
  };
}
