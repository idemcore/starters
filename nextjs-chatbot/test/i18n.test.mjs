import { test } from "node:test";
import assert from "node:assert/strict";
import { STRINGS, errorText, pickLang } from "../lib/i18n.js";

test("Vietnamese has every string that English has", () => {
  for (const key of Object.keys(STRINGS.en)) {
    if (key === "errors") {
      assert.deepEqual(Object.keys(STRINGS.vi.errors).sort(), Object.keys(STRINGS.en.errors).sort());
    } else {
      assert.equal(typeof STRINGS.vi[key], "string", key);
    }
  }
});

test("language: saved choice wins, otherwise the browser language", () => {
  assert.equal(pickLang(null, "vi-VN"), "vi");
  assert.equal(pickLang(null, "en-US"), "en");
  assert.equal(pickLang(null, undefined), "en");
  assert.equal(pickLang("en", "vi-VN"), "en");
  assert.equal(pickLang("vi", "en-US"), "vi");
  assert.equal(pickLang("fr", "vi"), "vi");
});

test("starter error codes are translated", () => {
  assert.match(errorText("vi", "no_key"), /Chưa đặt IDEMCORE_API_KEY/);
  assert.match(errorText("en", "no_key"), /IDEMCORE_API_KEY is not set/);
  assert.equal(errorText("vi", "unknown"), STRINGS.vi.errors.generic);
});
