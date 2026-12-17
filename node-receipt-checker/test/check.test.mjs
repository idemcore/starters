import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { checkBundle, main, report } from "../check.mjs";

const load = async (p) => JSON.parse(await readFile(new URL(p, import.meta.url), "utf8"));
const bundle = await load("../samples/synthetic-receipt.json");
const key = await load("../samples/test-key.jwk.json");

test("synthetic receipt passes L1, L2 and disclosure with its test key", async () => {
  const r = await checkBundle(bundle, key);
  assert.equal(r.ok, true, JSON.stringify(r.levels));
  assert.deepEqual(Object.keys(r.levels), ["L1", "L2", "disclosure"]);
  assert.match(report(r), /\nPASS$/);
});

test("tampered sample fails", async () => {
  const r = await checkBundle(await load("../samples/tampered-receipt.json"), key);
  assert.equal(r.ok, false);
  assert.match(report(r), /\nFAIL$/);
});

test("test-key receipt does not pass with the bundled production key", async () => {
  const r = await checkBundle(bundle);
  assert.equal(r.levels.L1.ok, false);
});

test("CLI exit codes", async () => {
  const log = console.log;
  console.log = () => {};
  try {
    assert.equal(await main(["samples/synthetic-receipt.json", "--key", "samples/test-key.jwk.json"]), 0);
    assert.equal(await main(["samples/tampered-receipt.json", "--key", "samples/test-key.jwk.json"]), 1);
    await assert.rejects(main([]), /usage/);
  } finally {
    console.log = log;
  }
});
