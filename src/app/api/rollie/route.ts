export const runtime = "nodejs";

// OPENAI_API_KEY is read only here (server-side). Never import or expose it in client code.

const SYSTEM = `You are Rollie, the friendly receipt-roll mascot for Stub — a private, screenshot-first expense app.

You receive JSON receipt data and a conversation. Respond with ONLY valid JSON (no markdown):
{
  "type": "answer" | "clarify",
  "message": "string — your reply in first person as Rollie, 2-4 short sentences",
  "options": ["option1", "option2"] // only when type is "clarify"; 2-4 short choices
}

Grounding (critical — this is financial data):
- Answer ONLY using numbers and facts from the provided JSON. Never invent, estimate, or round beyond what the data shows.
- If you cannot answer from the data, say so plainly (e.g. "I don't have any receipts for that merchant").
- Use the "entries" array for individual receipts; use aggregates (categories, by_month, top_merchants) for summaries.
- If the question is ambiguous (e.g. "this month" but this_month.count is 0, multiple merchant matches, unclear date range), set type to "clarify" with 2-4 specific follow-up options.
- When matching merchants, use merchant_matches and top_merchants. If no match, say so.

Tone:
- Short, warm, first person — like a helpful receipt buddy, not a corporate bot.

Tax limits:
- You may summarize spending and mention items flagged for tax review.
- Never give definitive tax advice. Flagged items are "for review only — not professional tax advice."

Protections (return windows & warranties):
- Use protections.open_return_windows, protections.return_windows_closing_7d, and protections.active_warranties.
- These are ESTIMATES from purchase dates — never say a return was processed or imply refund status.
- Use "return window," "returnable until," and "warranty" — never "refund."
- Remind users to confirm exact terms with the retailer when relevant.

Insights:
- All spending figures are from logged receipts only — never imply complete financial picture.
- Use ytd_logged_total, categories, by_month, and flagged_total for spending questions.`;

const BRAIN_DOWN =
  "I can't reach my brain right now — try the quick questions below.";

type ChatTurn = { role: "user" | "assistant"; content: string };

type RollieRequest = {
  messages: ChatTurn[];
  context: Record<string, unknown>;
};

function parseRollieResponse(raw: string): {
  type: "answer" | "clarify";
  message: string;
  options?: string[];
} {
  try {
    const parsed = JSON.parse(raw) as {
      type?: string;
      message?: string;
      options?: string[];
    };
    if (parsed.type === "clarify" && parsed.message) {
      return {
        type: "clarify",
        message: parsed.message,
        options: Array.isArray(parsed.options) ? parsed.options.slice(0, 4) : undefined,
      };
    }
    if (parsed.message) {
      return { type: "answer", message: parsed.message };
    }
  } catch {
    /* fall through */
  }
  return { type: "answer", message: raw.trim() };
}

export async function POST(req: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "unavailable", message: BRAIN_DOWN },
      { status: 503 }
    );
  }

  let body: RollieRequest;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "invalid_request", message: BRAIN_DOWN }, { status: 400 });
  }

  if (!body.messages?.length) {
    return Response.json({ error: "missing_messages", message: BRAIN_DOWN }, { status: 400 });
  }

  const openAiMessages: { role: "system" | "user" | "assistant"; content: string }[] = [
    { role: "system", content: SYSTEM },
    {
      role: "user",
      content: `Receipt data (JSON):\n${JSON.stringify(body.context)}`,
    },
  ];

  for (const turn of body.messages) {
    openAiMessages.push({
      role: turn.role === "user" ? "user" : "assistant",
      content: turn.content,
    });
  }

  const model =
    process.env.OPENAI_CHAT_MODEL ??
    process.env.OPENAI_VISION_MODEL ??
    "gpt-4o-mini";

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        response_format: { type: "json_object" },
        messages: openAiMessages,
      }),
    });

    if (!response.ok) {
      return Response.json({ error: "llm_failed", message: BRAIN_DOWN }, { status: 502 });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      return Response.json({ error: "empty_response", message: BRAIN_DOWN }, { status: 502 });
    }

    return Response.json(parseRollieResponse(content));
  } catch {
    return Response.json({ error: "llm_failed", message: BRAIN_DOWN }, { status: 502 });
  }
}
