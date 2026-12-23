/** A problem report becomes a public page, so private details must not reach it. */
import assert from "node:assert/strict";
import { test } from "node:test";

import { issueUrl, redact } from "../lib/feedback.ts";

test("numbers and addresses that identify a person are removed", () => {
  for (const secret of [
    "9876543210",
    "+91 98765 43210",
    "1234 5678 9012",
    "1234-5678-9012",
    "asha.devi+home@example.co.in",
  ]) {
    const text = redact(`Call me on ${secret} please`);
    assert.ok(!text.includes(secret), secret);
    assert.match(text, /^Call me on .*please$/);
  }
});

test("amounts, ages and years survive", () => {
  const text = "I am 62, we earn ₹1,20,000 and the 2025-26 page says 5 acres";
  assert.equal(redact(text), text);
});

test("the report opens on this project's issue page, already redacted", () => {
  const url = new URL(
    issueUrl({
      category: "wrong_verdict",
      scheme: "IGNWPS",
      message: "Wrong for me, 9876543210",
      lang: "hi",
    }),
  );
  assert.equal(url.host, "github.com");
  assert.match(url.pathname, /\/issues\/new$/);
  assert.equal(url.searchParams.get("title"), "[wrong_verdict] IGNWPS");
  assert.ok(!url.searchParams.get("body")?.includes("9876543210"));
});
