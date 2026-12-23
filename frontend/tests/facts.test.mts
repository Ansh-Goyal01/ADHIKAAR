/** "The scheme needs X, you said Y" must match what the engine decided. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { type EngineScheme, evaluateScheme, settleFacts } from "../lib/engine/evaluate.ts";
import { factRows } from "../lib/engine/facts.ts";
import type { UserProfile } from "../lib/types.ts";

const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schemes: EngineScheme[] = read("../lib/data/engine.json");
const rows = (id: string, profile: UserProfile) =>
  factRows(evaluateScheme(schemes.find((s) => s.scheme_id === id)!, settleFacts(profile)).findings, settleFacts(profile));

test("two age rules become one range", () => {
  const age = rows("pm-sym", { age: 34 }).find((r) => r.field === "age");
  assert.deepEqual([age?.min, age?.max, age?.status], [18, 40, "met"]);
});

test("the failing answer comes first", () => {
  const [first] = rows("nsap-ignoaps", { age: 34, has_bpl_card: true });
  assert.deepEqual([first.field, first.min, first.status], ["age", 60, "failed"]);
});

test("an exclusion reads as what the scheme needs", () => {
  const vehicle = rows("pmay-g", { owns_motorized_vehicle: true }).find((r) => r.field === "owns_motorized_vehicle");
  assert.deepEqual([vehicle?.values, vehicle?.status], [[false], "failed"]);
});

test("alternatives show the one that was met", () => {
  const poor = rows("pmuy", { gender: "female", age: 30, has_lpg_connection: false, social_category: "sc", has_bpl_card: false });
  assert.ok(poor.some((r) => r.field === "social_category" && r.values.includes("sc")));
  assert.ok(!poor.some((r) => r.field === "has_bpl_card"));
});

test("every ruled-out scheme can say which answer did it", () => {
  for (const { profile } of read("./fixtures/engine-parity.json").cases) {
    const person = settleFacts(profile);
    for (const scheme of schemes) {
      const { verdict, findings } = evaluateScheme(scheme, person);
      if (verdict !== "not_eligible" || scheme.availability) continue;
      const failed = factRows(findings, person).filter((r) => r.status === "failed");
      assert.ok(failed.length > 0, scheme.scheme_id);
      for (const row of failed) assert.notEqual(person[row.field] ?? null, null, `${scheme.scheme_id}.${row.field}`);
    }
  }
});
