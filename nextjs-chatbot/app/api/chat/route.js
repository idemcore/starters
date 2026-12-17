import { ask, createClient } from "../../../lib/ask.js";

export const dynamic = "force-dynamic";

export async function POST(request) {
  if (!process.env.IDEMCORE_API_KEY) {
    return Response.json(
      { code: "no_key", error: "IDEMCORE_API_KEY is not set. Copy .env.example to .env." },
      { status: 500 },
    );
  }
  const { question } = await request.json().catch(() => ({}));
  if (typeof question !== "string" || !question.trim()) {
    return Response.json({ code: "no_question", error: "question is required" }, { status: 400 });
  }
  try {
    const reply = await ask(createClient(), question.trim(), { model: process.env.IDEMCORE_MODEL });
    return Response.json(reply);
  } catch (err) {
    return Response.json({ error: err.message }, { status: err.status || 502 });
  }
}
