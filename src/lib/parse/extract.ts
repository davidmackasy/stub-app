import type { ConfidentField, ParsedReceipt } from "./types";

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  Meals: ["restaurant", "cafe", "coffee", "food", "pizza", "burger", "doordash", "uber eats", "tim hortons", "starbucks"],
  Software: ["software", "saas", "subscription", "adobe", "github", "aws", "cloud", "microsoft"],
  Supplies: ["office", "supplies", "staples", "depot", "hardware", "costco", "walmart"],
  Travel: ["hotel", "airbnb", "flight", "airline", "uber", "lyft", "gas", "fuel", "shell", "petro"],
};

function parseAmount(text: string): number | null {
  const patterns = [
    /\$\s*([\d,]+\.\d{2})/,
    /([\d,]+\.\d{2})\s*(?:USD|CAD|EUR|GBP)?/i,
    /(?:^|\s)([\d,]+\.\d{2})(?:\s|$)/,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return parseFloat(match[1].replace(/,/g, ""));
  }
  return null;
}

/** Skip garbage OCR lines (too short, mostly symbols, or common noise) */
function isGarbageLine(line: string): boolean {
  if (line.length < 2) return true;
  const skip =
    /receipt|invoice|order|thank you|welcome|tel|phone|www\.|http|^\*+$|^\.+$|eee|tas a oF|confirmation|check-in|check-out|invoice\s*#/i;
  if (skip.test(line)) return true;
  const letters = (line.match(/[a-zA-Z]/g) ?? []).length;
  const ratio = letters / line.length;
  if (line.length > 4 && ratio < 0.4) return true;
  if (/^[^a-zA-Z0-9\s]{3,}$/.test(line)) return true;
  return false;
}

function lineScore(line: string, index: number): number {
  let score = 0;
  if (index < 4) score += 3;
  if (line.length >= 3 && line.length <= 40) score += 2;
  if (/^[A-Z][A-Z\s&'.-]+$/.test(line.trim())) score += 4;
  if (/^[A-Z][a-z]+(\s+[A-Z][a-z]+)+/.test(line)) score += 3;
  if (isGarbageLine(line)) score -= 10;
  return score;
}

function extractTotal(lines: string[]): ConfidentField<number> {
  const totalPatterns = [
    /^(?:grand\s+)?total(?:\s+due)?[\s:]*$/i,
    /^amount\s+due[\s:]*$/i,
    /^balance(?:\s+due)?[\s:]*$/i,
    /^total[\s:]*$/i,
  ];
  const inlineTotal = /(?:grand\s+)?total|amount\s+due|balance\s+due/i;

  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i];
    if (/sub\s*total|subtotal/i.test(line) && !/grand/i.test(line)) continue;

    const isTotalLine =
      totalPatterns.some((p) => p.test(line.trim())) ||
      (inlineTotal.test(line) && !/sub/i.test(line));

    if (isTotalLine) {
      const amount = parseAmount(line);
      if (amount !== null) return { value: amount, confidence: "high" };
      if (i + 1 < lines.length) {
        const nextAmount = parseAmount(lines[i + 1]);
        if (nextAmount !== null) return { value: nextAmount, confidence: "high" };
      }
    }
  }

  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i];
    if (/sub\s*total|subtotal|tax|tip|change/i.test(line)) continue;
    if (/total/i.test(line)) {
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
  const taxPatterns = [
    /(?:sales\s+)?tax[\s:]*\$?\s*([\d,]+\.\d{2})/i,
    /(?:gst|hst|vat|pst)[\s:]*\$?\s*([\d,]+\.\d{2})/i,
    /tax\s*\(\d+%?\)\s*\$?\s*([\d,]+\.\d{2})/i,
  ];

  for (const line of lines) {
    if (!/(?:sales\s+)?tax|gst|hst|vat|pst/i.test(line)) continue;
    if (/sub\s*total|before\s+tax/i.test(line)) continue;

    for (const pattern of taxPatterns) {
      const match = line.match(pattern);
      if (match) {
        return {
          value: parseFloat(match[1].replace(/,/g, "")),
          confidence: "high",
        };
      }
    }

    const amount = parseAmount(line);
    if (amount !== null) return { value: amount, confidence: "high" };
  }

  return { value: null, confidence: "low" };
}

function extractDate(text: string): ConfidentField<string> {
  const patterns = [
    /(\d{4}[-/]\d{1,2}[-/]\d{1,2})/,
    /(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})/,
    /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2},?\s+\d{4})/i,
    /(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4})/i,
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
  const merchantLabel = lines.join("\n").match(/merchant[\s:]+(.+)/i);
  if (merchantLabel) {
    const name = merchantLabel[1].trim().split(/\n/)[0].trim();
    if (name.length >= 2 && name.length <= 60) {
      return { value: name, confidence: "high" };
    }
  }

  const candidates = lines
    .slice(0, 10)
    .map((line, index) => ({ line: line.trim(), score: lineScore(line, index) }))
    .filter(({ line }) => line.length >= 2 && line.length <= 60 && !isGarbageLine(line))
    .sort((a, b) => b.score - a.score);

  if (candidates.length > 0 && candidates[0].score > 0) {
    return {
      value: candidates[0].line,
      confidence: candidates[0].score >= 4 ? "high" : "low",
    };
  }

  return { value: "", confidence: "low" };
}

function extractCurrency(text: string): ConfidentField<string | null> {
  if (/\bCAD\b|C\$|\$CAD/i.test(text)) return { value: "CAD", confidence: "high" };
  if (/\bUSD\b|US\$/i.test(text)) return { value: "USD", confidence: "high" };
  if (/\bEUR\b|€/.test(text)) return { value: "EUR", confidence: "high" };
  if (/\bGBP\b|£/.test(text)) return { value: "GBP", confidence: "high" };
  if (/\$/.test(text)) return { value: null, confidence: "low" };
  return { value: null, confidence: "low" };
}

function extractPaymentMethod(lines: string[]): ConfidentField<string | null> {
  const paymentPatterns: [RegExp, string][] = [
    [/visa/i, "Visa"],
    [/master\s*card|mastercard/i, "Mastercard"],
    [/amex|american express/i, "Amex"],
    [/debit/i, "Debit"],
    [/cash/i, "Cash"],
    [/interac/i, "Interac"],
    [/apple pay/i, "Apple Pay"],
    [/google pay/i, "Google Pay"],
  ];

  const fullText = lines.join(" ");
  for (const [pattern, label] of paymentPatterns) {
    if (pattern.test(fullText)) return { value: label, confidence: "high" };
  }
  return { value: null, confidence: "low" };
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

function computeOverallConfidence(result: Omit<ParsedReceipt, "overallConfidence" | "parseSource">): number {
  const scores: number[] = [];
  if (result.merchant.confidence === "high") scores.push(1);
  else if (result.merchant.value) scores.push(0.4);
  else scores.push(0);

  scores.push(result.total.confidence === "high" && result.total.value > 0 ? 1 : 0.3);
  scores.push(result.purchasedAt.confidence === "high" ? 1 : 0.4);
  return scores.reduce((a, b) => a + b, 0) / scores.length;
}

export function extractFromText(
  rawText: string,
  defaultCategory = "Other"
): ParsedReceipt {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const partial = {
    merchant: extractMerchant(lines),
    purchasedAt: extractDate(rawText),
    total: extractTotal(lines),
    taxAmount: extractTax(lines),
    currency: extractCurrency(rawText),
    paymentMethod: extractPaymentMethod(lines),
    category: guessCategory(rawText, defaultCategory),
    rawText,
  };

  return {
    ...partial,
    overallConfidence: computeOverallConfidence(partial),
    parseSource: "ocr" as const,
  };
}
