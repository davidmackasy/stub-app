import type { FieldConfidenceScores, VisionExtractResult } from "@/lib/parse/types";

export const runtime = "nodejs";

const SYSTEM_PROMPT = `You extract structured data from receipt, invoice, and payment-confirmation images.
Return ONLY valid JSON matching this schema — no markdown, no explanation:
{
  "merchant": string | null,
  "amount": number | null,
  "currency": string | null,
  "date": string | null,
  "tax": number | null,
  "payment_method": string | null,
  "raw_text": string,
  "confidence_per_field": {
    "merchant": number,
    "amount": number,
    "currency": number,
    "date": number,
    "tax": number
  }
}

Rules:
- Use null for any field you cannot read clearly. Never guess or hallucinate.
- amount = final total / amount due / grand total (not subtotal).
- tax = sales tax, GST, HST, VAT, or PST line amount when explicitly shown; null if not visible.
- date = ISO 8601 date string (YYYY-MM-DD) when readable.
- currency = 3-letter ISO code (USD, CAD, EUR, GBP, etc.) when visible or inferable from symbols.
- payment_method = card brand or method (Visa, Mastercard, Cash, etc.) when shown; null otherwise.
- raw_text = best-effort transcription of visible text.
- confidence_per_field: 0.0–1.0 per field (1.0 = certain, 0.0 = not present/unreadable).`;

type ParseRequest = {
  imageBase64: string;
  mimeType?: string;
};

function clampConfidence(n: unknown): number {
  const v = typeof n === "number" ? n : 0;
  return Math.max(0, Math.min(1, v));
}

function normalizeVisionResult(raw: Record<string, unknown>): VisionExtractResult {
  const scores = (raw.confidence_per_field ?? {}) as Record<string, unknown>;
  return {
    merchant: typeof raw.merchant === "string" ? raw.merchant.trim() || null : null,
    amount: typeof raw.amount === "number" && !Number.isNaN(raw.amount) ? raw.amount : null,
    currency:
      typeof raw.currency === "string" ? raw.currency.trim().toUpperCase().slice(0, 3) || null : null,
    date: typeof raw.date === "string" ? raw.date.trim() || null : null,
    tax: typeof raw.tax === "number" && !Number.isNaN(raw.tax) ? raw.tax : null,
    payment_method:
      typeof raw.payment_method === "string" ? raw.payment_method.trim() || null : null,
    raw_text: typeof raw.raw_text === "string" ? raw.raw_text : "",
    confidence_per_field: {
      merchant: clampConfidence(scores.merchant),
      amount: clampConfidence(scores.amount),
      currency: clampConfidence(scores.currency),
      date: clampConfidence(scores.date),
      tax: clampConfidence(scores.tax),
    },
  };
}

function computeOverallConfidence(scores: FieldConfidenceScores): number {
  const core = [scores.merchant, scores.amount, scores.date];
  return core.reduce((a, b) => a + b, 0) / core.length;
}

export async function POST(req: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "vision_unavailable", message: "No API key configured" }, { status: 503 });
  }

  let body: ParseRequest;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }

  if (!body.imageBase64?.trim()) {
    return Response.json({ error: "missing_image" }, { status: 400 });
  }

  const mimeType = body.mimeType?.startsWith("image/") ? body.mimeType : "image/jpeg";

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_VISION_MODEL ?? "gpt-4o-mini",
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Extract receipt fields from this image. Return null for unreadable fields.",
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:${mimeType};base64,${body.imageBase64}`,
                  detail: "high",
                },
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Vision API error:", response.status, errText);
      return Response.json({ error: "vision_failed" }, { status: 502 });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      return Response.json({ error: "empty_response" }, { status: 502 });
    }

    const parsed = JSON.parse(content) as Record<string, unknown>;
    const result = normalizeVisionResult(parsed);
    const overallConfidence = computeOverallConfidence(result.confidence_per_field);

    return Response.json({ ...result, overall_confidence: overallConfidence });
  } catch (err) {
    console.error("Parse route error:", err);
    return Response.json({ error: "vision_failed" }, { status: 502 });
  }
}
