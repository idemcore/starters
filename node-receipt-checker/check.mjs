#!/usr/bin/env node
// Idemcore receipt checker starter: verify a receipt bundle offline and print PASS or FAIL.
// No API key and no network: the checks run on this machine with @idemcore/sdk.
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { DEFAULT_TRUSTED_KEYS, verifyReceipt } from "@idemcore/sdk";

const USAGE = "usage: node check.mjs BUNDLE.json [--key KEY.jwk.json]";

/** Check one bundle: { receipt, log_text?, messages?, salt_b64u?, output_token_ids?, output_text? }. */
export async function checkBundle(bundle, keys = DEFAULT_TRUSTED_KEYS) {
  const receipt = bundle.receipt ?? bundle;
  const res = await verifyReceipt(receipt, {
    keys,
    logText: bundle.log_text ?? undefined,
    messages: bundle.messages ?? undefined,
    salt: bundle.salt_b64u ?? bundle.salt ?? undefined,
    outputTokenIds: bundle.output_token_ids ?? undefined,
    outputText: bundle.output_text ?? undefined,
  });
  return { receipt, ok: res.ok, levels: res.levels, warnings: res.warnings ?? [] };
}

/** Human-readable report; the last line is the verdict. */
export function report(result) {
  const r = result.receipt;
  const lines = [
    `receipt    ${r.receipt_id}`,
    `version    ${r.receipt_version}`,
    `model      ${r.model_id}`,
    `issued     ${r.issued_at}`,
    `log chain  ${r.log_chain ?? "-"}`,
  ];
  for (const [name, level] of Object.entries(result.levels)) {
    lines.push(`${name.padEnd(11)}${level.ok ? "PASS" : "FAIL"}`);
    for (const e of level.errors ?? []) lines.push(`  error: ${e}`);
  }
  for (const w of result.warnings) lines.push(`  warning: ${w}`);
  lines.push(result.ok ? "PASS" : "FAIL");
  return lines.join("\n");
}

export async function main(argv) {
  const args = [...argv];
  let keys = DEFAULT_TRUSTED_KEYS;
  const k = args.indexOf("--key");
  if (k !== -1) {
    if (!args[k + 1]) throw new Error(USAGE);
    keys = JSON.parse(await readFile(args[k + 1], "utf8"));
    args.splice(k, 2);
  }
  if (args.length !== 1) throw new Error(USAGE);
  const bundle = JSON.parse(await readFile(args[0], "utf8"));
  const result = await checkBundle(bundle, keys);
  console.log(report(result));
  return result.ok ? 0 : 1;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (err) => {
      console.error(err.message);
      process.exit(2);
    },
  );
}
