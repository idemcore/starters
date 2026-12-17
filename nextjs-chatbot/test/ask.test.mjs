// Tests against a mocked Idemcore API (custom fetch; no network, no API key).
// The mock serves a synthetic receipt signed with a public test key (fixtures/chat_vector.json,
// from the idemcore-js test vectors).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { Idemcore } from "@idemcore/sdk";
import { ask } from "../lib/ask.js";

const V = JSON.parse(await readFile(new URL("./fixtures/chat_vector.json", import.meta.url), "utf8"));
const R = V.receipt;

function mockClient(answer = V.output_text) {
  const json = (body) => new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
  const fetch = async (url) => {
    const path = new URL(url).pathname;
    if (path === "/v1/models") return json({ object: "list", data: [{ id: R.model_id }] });
    if (path === `/v1/receipts/${R.receipt_id}/log`) {
      return json({ receipt_id: R.receipt_id, receipt: R, log_format: "idemcore-log/v2", log_text: V.log_text });
    }
    if (path === "/v1/chat/completions") {
      return json({
        id: "chatcmpl-test",
        model: R.model_id,
        choices: [{ index: 0, message: { role: "assistant", content: answer }, finish_reason: "stop" }],
        idemcore_receipt: R,
        idemcore_salt: V.salt_b64u,
        idemcore: { disclosure: { output_token_ids: V.output_token_ids } },
      });
    }
    return new Response("not found", { status: 404 });
  };
  return new Idemcore({ apiKey: "ick_" + "A".repeat(43), baseURL: "https://api.test/v1", fetch });
}

const question = V.messages[0].content;

test("answer comes with a verified receipt", async () => {
  const reply = await ask(mockClient(), question, { keys: V.public_jwk });
  assert.equal(reply.answer, "Red, yellow and blue.");
  assert.equal(reply.receiptId, R.receipt_id);
  assert.equal(reply.verified, true, reply.errors.join("; "));
  assert.deepEqual(reply.levels, { L1: true, L2: true, disclosure: true });
  assert.equal(reply.bundle.salt_b64u, V.salt_b64u);
});

test("a changed answer fails the disclosure check", async () => {
  const reply = await ask(mockClient("Red, green and blue."), question, { keys: V.public_jwk });
  assert.equal(reply.verified, false);
  assert.equal(reply.levels.disclosure, false);
});

test("a test-key receipt does not pass with the bundled production key", async () => {
  const reply = await ask(mockClient(), question);
  assert.equal(reply.levels.L1, false);
});
