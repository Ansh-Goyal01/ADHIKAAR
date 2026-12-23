/** The road on the results page: nothing lost, papers first, pensions flagged. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { DEMO_PROFILES } from "../lib/demo-profiles.ts";
import { type EngineScheme, evaluateScheme, isOutOfState, settleFacts } from "../lib/engine/evaluate.ts";
import { isEntitled, rankMissingDocuments } from "../lib/packet.ts";
import { PLACES, type Place, pensionChoice, planOf } from "../lib/plan.ts";
import type { SchemeResult } from "../lib/types.ts";
import { answersToProfile } from "../lib/wizard.ts";

const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const engine: EngineScheme[] = read("../lib/data/engine.json");
const packets = read("../lib/data/packets.json");
const catalog: { scheme_id: string; category: string; place: Place | null; site: string | null }[] =
  read("../lib/data/schemes.json");
const find = (id: string) => catalog.find((s) => s.scheme_id === id);

const fitsOf = (id: string) => {
  const profile = settleFacts(answersToProfile(DEMO_PROFILES.find((d) => d.id === id)!.answers));
  return engine.flatMap((scheme) => {
    const result = evaluateScheme(scheme, profile);
    if (isOutOfState(result) || !isEntitled(result.verdict)) return [];
    return [{ ...result, scheme_id: scheme.scheme_id, ...packets[scheme.scheme_id] } as unknown as SchemeResult];
  });
};

test("every scheme still open says where to apply", () => {
  const missing = engine.filter((s) => !s.availability && !find(s.scheme_id)?.place);
  assert.deepEqual(missing.map((s) => s.scheme_id), []);
  for (const { place } of catalog) assert.ok(place === null || PLACES.includes(place));
});

for (const { id } of DEMO_PROFILES) {
  test(`${id}: each scheme and paper appears once, papers first`, () => {
    const fits = fitsOf(id);
    const papers = rankMissingDocuments(fits, {});
    const { stops, alsoReady } = planOf(fits, papers, (scheme) => find(scheme)?.place);
    assert.deepEqual(
      stops.flatMap((s) => s.schemes.map((r) => r.scheme_id)).sort(),
      fits.map((r) => r.scheme_id).sort(),
    );
    assert.deepEqual(
      [...stops.flatMap((s) => s.papers), ...alsoReady].map((d) => d.key).sort(),
      papers.map((d) => d.key).sort(),
    );
    assert.ok(stops.every((s, i) => s.papers.length === 0 || i === 0));
  });
}

test("a scheme with no known office is kept, under the service centre", () => {
  const [first] = fitsOf("widow");
  const { stops } = planOf([first], [], () => null);
  assert.deepEqual(stops.map((s) => s.place), ["csc"]);
});

test("the widow is told that one pension rules out another; the student is not", () => {
  const isPension = (scheme: string) => find(scheme)?.category === "pension";
  const widow = pensionChoice(fitsOf("widow"), isPension);
  assert.equal(widow.count, 4);
  assert.deepEqual(widow.exclusive, ["wpup"]);
  assert.deepEqual(pensionChoice(fitsOf("student"), isPension).exclusive, []);
});
