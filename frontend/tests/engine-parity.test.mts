/** The browser engine must agree with the Python engine on every person.
 * Fixtures: scripts/generate_parity_fixtures.py. */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import {
  type EngineScheme,
  evaluateScheme,
  findNearMiss,
  settleFacts,
} from "../lib/engine/evaluate.ts";

const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const schemes: EngineScheme[] = read("../lib/data/engine.json");
const fixture = read("./fixtures/engine-parity.json");
const CODES = { eligible: "E", likely_eligible: "L", need_more_info: "?", not_eligible: "N" };

test("both engines know the same schemes, in the same order", () => {
  assert.deepEqual(schemes.map((s) => s.scheme_id), fixture.schemes);
});

test(`${fixture.cases.length} people get the same answers from both engines`, () => {
  assert.ok(fixture.cases.length >= 300);
  fixture.cases.forEach((expected: Record<string, never>, i: number) => {
    const profile = settleFacts(expected.profile);
    let verdicts = "";
    const confirm: Record<string, string[]> = {};
    const near: Record<string, string> = {};
    for (const scheme of schemes) {
      const result = evaluateScheme(scheme, profile);
      verdicts += CODES[result.verdict];
      if (result.verdict === "likely_eligible")
        confirm[scheme.scheme_id] = result.confirmations.map((c) => `${c.kind}:${c.rule_id}`);
      const miss = findNearMiss(scheme, result, profile);
      if (miss) near[scheme.scheme_id] = miss.rule_id;
    }
    assert.deepEqual({ verdicts, confirm, near }, {
      verdicts: expected.verdicts,
      confirm: expected.confirm,
      near: expected.near,
    }, `person ${i}: ${JSON.stringify(expected.profile)}`);
  });
});

test("nobody is offered a closed scheme", () => {
  const closed = schemes.filter((s) => s.availability);
  assert.ok(closed.length >= 5);
  for (const { profile } of fixture.cases)
    for (const scheme of closed)
      assert.equal(evaluateScheme(scheme, settleFacts(profile)).verdict, "not_eligible");
});

test("checking every scheme takes well under a frame", () => {
  const people = fixture.cases.map((c: { profile: never }) => settleFacts(c.profile));
  const start = performance.now();
  for (const person of people) for (const scheme of schemes) evaluateScheme(scheme, person);
  const perPerson = (performance.now() - start) / people.length;
  console.log(`  ${perPerson.toFixed(3)} ms per person for ${schemes.length} schemes`);
  assert.ok(perPerson < 5);
});
