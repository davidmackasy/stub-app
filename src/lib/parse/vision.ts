import type { VisionExtractResult } from "./types";

type VisionApiResponse = VisionExtractResult & {
  overall_confidence?: number;
  error?: string;
};

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(",")[1] ?? "";
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function parseWithVision(blob: Blob): Promise<{
  result: VisionExtractResult;
  overallConfidence: number;
} | null> {
  try {
    const imageBase64 = await blobToBase64(blob);
    const res = await fetch("/api/parse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageBase64, mimeType: blob.type || "image/jpeg" }),
    });

    if (res.status === 503) return null;

    if (!res.ok) {
      throw new Error(`Vision parse failed: ${res.status}`);
    }

    const data = (await res.json()) as VisionApiResponse;
    if (data.error) throw new Error(data.error);

    return {
      result: {
        merchant: data.merchant,
        amount: data.amount,
        currency: data.currency,
        date: data.date,
        tax: data.tax,
        payment_method: data.payment_method,
        raw_text: data.raw_text,
        confidence_per_field: data.confidence_per_field,
      },
      overallConfidence: data.overall_confidence ?? 0,
    };
  } catch {
    return null;
  }
}
