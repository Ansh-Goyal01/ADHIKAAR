/** The MCP server, spoken to by a real MCP client. It must say what the website
 * says, and never let a careless assistant turn a guess into a verdict. */
import assert from "node:assert/strict";
import { after, before, test } from "node:test";

import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";

import { DEMO_PROFILES } from "../lib/demo-profiles.ts";
import { ENGINE_SCHEMES, assessProfile } from "../lib/engine/assess.ts";
import { questionsFor } from "../lib/engine/questions.ts";
import { handleMcp } from "../lib/mcp/server.ts";
import { SCHEMES } from "../lib/schemes.ts";
import { type Answers, FIELDS, answersToProfile } from "../lib/wizard.ts";

const client = new Client({ name: "test", version: "1" });
const logged: unknown[] = [];
const real = { log: console.log, info: console.info, warn: console.warn, error: console.error };

before(async () => {
  for (const level of Object.keys(real) as (keyof typeof real)[])
    console[level] = (...args: unknown[]) => void logged.push(args);
  await client.connect(
    new StreamableHTTPClientTransport(new URL("http://localhost/api/mcp"), {
      fetch: (url, init) => handleMcp(new Request(url, init)),
    }),
  );
});
after(async () => {
  Object.assign(console, real);
  await client.close();
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = any;
async function call(name: string, args: Record<string, unknown>) {
  const result = (await client.callTool({ name, arguments: args })) as Json;
  const text: string = result.content[0].text;
  return { error: result.isError === true, text, json: result.isError ? null : JSON.parse(text) };
}

/** Website answers in the shape an assistant sends them. */
function toFacts(answers: Answers) {
  const facts: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(answers)) {
    const field = FIELDS.find((f) => f.key === key);
    if (!field || value === null || value === "" || value === "unsure") continue;
    facts[key] =
      field.type === "yesno"
        ? value === "yes"
        : field.type === "multi"
          ? String(value).split(",")
          : value;
  }
  return facts;
}

const websiteFits = (answers: Answers) =>
  assessProfile(answersToProfile(answers))
    .results.filter((r) => r.verdict === "eligible" || r.verdict === "likely_eligible")
    .map((r) => r.scheme_id);

test("a client sees four read-only tools and the house rules", async () => {
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((t) => t.name).sort(), [
    "check_schemes",
    "explain_scheme",
    "list_schemes",
    "scheme_details",
  ]);
  for (const tool of tools) assert.equal(tool.annotations?.readOnlyHint, true, tool.name);
  assert.match(client.getInstructions() ?? "", /Never guess a fact/);
});

test("every question on the website is a fact an assistant can send", async () => {
  const { tools } = await client.listTools();
  const schema = tools.find((t) => t.name === "check_schemes")!.inputSchema as Json;
  assert.deepEqual(
    Object.keys(schema.properties.facts.properties).sort(),
    FIELDS.map((f) => f.key).sort(),
  );
  assert.equal(schema.properties.facts.additionalProperties, false);
});

for (const { id, answers } of DEMO_PROFILES)
  test(`the ${id} gets the website's answer`, async () => {
    const { json } = await call("check_schemes", { facts: toFacts(answers) });
    const ids = json.matches.map((m: Json) => m.scheme_id);
    assert.deepEqual(ids, websiteFits(answers));
    assert.ok(ids.length > 0);
    for (const match of json.matches) {
      assert.match(match.official_page, /^https:\/\/[^/]*\.gov\.in\//);
      if (match.status === "likely")
      assert.ok(match.confirm_first.length > 0 || !match.rules_read_by_a_person, match.scheme_id);
    }
  });

test("following next_questions reaches the website's full answer", async () => {
  // What is true of her. The assistant learns it only by asking.
  const truth: Answers = {
    ...DEMO_PROFILES.find((d) => d.id === "widow")!.answers,
    disability_percent: 0,
    has_daughter: "no",
    bereavement_event: "yes",
  };
  const known: Answers = {};
  const not_sure: string[] = [];
  let last: Json;
  for (let turn = 0; ; turn++) {
    assert.ok(turn < 40, "never finishes");
    last = (await call("check_schemes", { facts: toFacts(known), not_sure })).json;
    if (last.questions_left === 0) break;
    for (const { fact } of last.next_questions) {
      assert.ok(!(fact in known) && !not_sure.includes(fact), `${fact} asked twice`);
      if (truth[fact] == null) not_sure.push(fact);
      else known[fact] = truth[fact];
    }
  }
  const asked = Object.keys(known).length + not_sure.length;
  assert.ok(asked < FIELDS.length / 1.5, `${asked} questions is too many`);
  assert.deepEqual(last.matches.map((m: Json) => m.scheme_id), websiteFits(known));
  assert.ok(last.matches.some((m: Json) => m.scheme_id === "wpup"));
  assert.equal(questionsFor(ENGINE_SCHEMES, known).some((f) => f.core && known[f.key] == null), false);
});

test("knowing nothing matches nothing", async () => {
  const { json } = await call("check_schemes", { facts: {} });
  assert.deepEqual(json.matches, []);
  assert.equal(json.next_questions[0].fact, "age");
});

test("“not sure” about work is not “does no work”", async () => {
  const facts = { age: 40, gender: "male", state: "Uttar Pradesh", area: "rural" };
  const unsaid = (await call("check_schemes", { facts })).json;
  const unsure = (await call("check_schemes", { facts, not_sure: ["occupation"] })).json;
  assert.deepEqual(unsure.does_not_fit, unsaid.does_not_fit);
  assert.ok(!unsure.next_questions.some((q: Json) => q.fact === "occupation"));
});

test("facts that contradict each other get no verdict", async () => {
  for (const facts of [
    { occupation: ["homemaker"], is_farmer_with_land: true },
    { gender: "male", is_pregnant: true },
    { age: 20, daughter_age: 25 },
    { occupation: ["govt_service"], family_member_in_govt_service: false },
    { disability_percent: 0, disability_type: "autism" },
  ]) {
    const { error, text } = await call("check_schemes", { facts });
    assert.ok(error, JSON.stringify(facts));
    assert.match(text, /No verdict/);
  }
});

test("invented facts and values are refused", async () => {
  for (const facts of [{ aadhaar_number: "1" }, { age: 400 }, { state: "UP" }, { has_bpl_card: "maybe" }]) {
    const { error } = await call("check_schemes", { facts });
    assert.ok(error, JSON.stringify(facts));
  }
});

test("a closed scheme is never offered, and says why", async () => {
  const closed = ENGINE_SCHEMES.filter((s) => s.availability).map((s) => s.scheme_id);
  assert.ok(closed.length > 0);
  for (const scheme_id of closed) {
    const { json } = await call("explain_scheme", { scheme_id, facts: {} });
    assert.equal(json.status, "closed");
    assert.ok(json.why && json.source);
  }
  for (const { answers } of DEMO_PROFILES) {
    const { text } = await call("check_schemes", { facts: toFacts(answers) });
    for (const id of closed) assert.ok(!text.includes(`"scheme_id":"${id}"`), id);
  }
});

test("a scheme without approved rules gives no verdict", async () => {
  const { json } = await call("explain_scheme", { scheme_id: "lws-h", facts: { age: 40 } });
  assert.equal(json.status, "not_checked");
  assert.equal(json.rules, undefined);
});

test("every rule in an explanation carries its official sentence", async () => {
  const { json } = await call("explain_scheme", {
    scheme_id: "wpup",
    facts: { age: 30, gender: "female", marital_status: "married", state: "Uttar Pradesh" },
  });
  assert.equal(json.status, "does_not_fit");
  assert.ok(json.rules.some((r: Json) => r.result === "not_met"));
  for (const rule of json.rules) assert.ok(rule.official_text && rule.source && rule.uses.length);
});

test("details exist for every scheme, and a wrong id suggests a right one", async () => {
  const { json } = await call("list_schemes", { query: "widow pension" });
  assert.ok(["ignwps", "wpup"].includes(json.schemes[0].scheme_id));
  for (const { scheme_id } of ENGINE_SCHEMES) {
    const details = await call("scheme_details", { scheme_id });
    assert.ok(!details.error && details.json.official_page, scheme_id);
  }
  const wrong = await call("scheme_details", { scheme_id: "widow-pension" });
  assert.ok(wrong.error);
  const suggested = wrong.text.match(/mean (.*?)\?/)![1].split(", ");
  for (const id of suggested) {
    const scheme = SCHEMES.find((s) => s.scheme_id === id)!;
    assert.match(`${scheme.name} ${scheme.plain_name}`, /widow/i, id);
  }
});

test("a state leaves out the other states' schemes", async () => {
  const { json } = await call("list_schemes", { query: "widow pension", state: "Uttar Pradesh" });
  const top = json.schemes.slice(0, 2).map((s: Json) => s.scheme_id);
  assert.deepEqual(top.toSorted(), ["ignwps", "wpup"]);
  for (const s of json.schemes)
    assert.ok(["all of India", "Uttar Pradesh"].includes(s.for_state), s.scheme_id);
});

test("a reply stays small enough to read in a conversation", async () => {
  for (const { id, answers } of DEMO_PROFILES) {
    const { text } = await call("check_schemes", { facts: toFacts(answers) });
    assert.ok(text.length < 15_000, `${id}: ${text.length}`);
  }
});

test("nothing a person said is logged", () => {
  assert.deepEqual(logged, []);
});
