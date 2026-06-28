export type FieldConfidence = "high" | "low";

export type ConfidentField<T> = {
  value: T;
  confidence: FieldConfidence;
};

export type ParsedReceipt = {
  merchant: ConfidentField<string>;
  purchasedAt: ConfidentField<string>;
  total: ConfidentField<number>;
  taxAmount: ConfidentField<number | null>;
  category: ConfidentField<string>;
  rawText: string;
};
