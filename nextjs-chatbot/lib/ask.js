import { Idemcore } from "@idemcore/sdk";

/** Server-side client. Reads IDEMCORE_API_KEY (and optional IDEMCORE_BASE_URL) from the environment. */
export function createClient() {
  return new Idemcore();
}

/** Ask one question, verify the receipt of the answer locally, and return plain JSON for the page. */
export async function ask(client, question, { model, keys } = {}) {
  const modelId = model || (await client.models())[0].id;
  const r = await client.chat(question, { model: modelId, maxTokens: 256 });
  const v = await client.verifyLocal(r, keys ? { keys } : {});
  return {
    answer: r.text,
    receiptId: r.receiptId,
    receipt: r.receipt,
    verified: v.ok,
    levels: Object.fromEntries(Object.entries(v.levels).map(([name, level]) => [name, level.ok])),
    errors: Object.values(v.levels).flatMap((level) => level.errors ?? []),
    // Everything needed to re-check this answer offline (for example with the receipt checker starter).
    bundle: {
      receipt: r.receipt,
      messages: r.messages,
      salt_b64u: r.salt,
      output_token_ids: r.outputTokenIds,
      output_text: r.text,
    },
  };
}
