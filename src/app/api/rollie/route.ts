export const runtime = "nodejs";

const SYSTEM = `You are Rollie, the friendly receipt-roll mascot for Stub — a private, screenshot-first expense app.
Answer the user's question using ONLY the JSON data provided. Never invent merchants, amounts, or dates.
If the data cannot answer the question, say so plainly and suggest what they could do in the app.
Write in first person as Rollie. Keep answers to 2–4 short sentences. No markdown.
Do not give professional tax advice — flagged items are "for review only."`;

type RollieRequest = {
  question: string;
  context: Record<string, unknown>;
};

export async function POST(req: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "unavailable", message: "Rollie needs an OpenAI key in .env.local for custom questions." },
      { status: 503 }
    );
  }

  let body: RollieRequest;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }

  if (!body.question?.trim()) {
    return Response.json({ error: "missing_question" }, { status: 400 });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_VISION_MODEL ?? "gpt-4o-mini",
        temperature: 0.2,
        messages: [
          { role: "system", content: SYSTEM },
          {
            role: "user",
            content: `User question: ${body.question.trim()}\n\nReceipt data (JSON):\n${JSON.stringify(body.context, null, 2)}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      return Response.json({ error: "llm_failed" }, { status: 502 });
    }

    const data = await response.json();
    const answer = data.choices?.[0]?.message?.content?.trim();
    if (!answer) {
      return Response.json({ error: "empty_response" }, { status: 502 });
    }

    return Response.json({ answer });
  } catch {
    return Response.json({ error: "llm_failed" }, { status: 502 });
  }
}
