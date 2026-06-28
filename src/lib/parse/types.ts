export type FieldConfidence = "high" | "low";

export type ConfidentField<T> = {
  value: T;
  confidence: FieldConfidence;
};

export type FieldConfidenceScores = {
  merchant: number;
  amount: number;
  currency: number;
  date: number;
  tax: number;
};

/** Raw vision-LLM response shape */
export type VisionExtractResult = {
  merchant: string | null;
  amount: number | null;
  currency: string | null;
  date: string | null;
  tax: number | null;
  payment_method: string | null;
  raw_text: string;
  confidence_per_field: FieldConfidenceScores;
};

export type ParsedReceipt = {
  merchant: ConfidentField<string>;
  purchasedAt: ConfidentField<string>;
  total: ConfidentField<number>;
  taxAmount: ConfidentField<number | null>;
  currency: ConfidentField<string | null>;
  paymentMethod: ConfidentField<string | null>;
  category: ConfidentField<string>;
  rawText: string;
  /** 0–1 overall parse confidence from vision or heuristics */
  overallConfidence: number;
  parseSource: "vision" | "ocr";
};
