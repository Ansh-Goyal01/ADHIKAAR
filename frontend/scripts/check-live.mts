/** Is the live site well? node scripts/check-live.mts <address>
 *
 * Opens a few pages and speaks to the MCP server with a real MCP client. The
 * numbers must be those of the code that is checked out. Sends an invented
 * person, never a real one. */
import assert from "node:assert/strict";

import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";

import counts from "../lib/data/counts.json" with { type: "json" };

const site = process.argv[2]?.replace(/\/$/, "");
if (!site) throw new Error("Give the address of the site.");

for (const [path, words] of [
  ["/", `official rules of ${counts.schemes} schemes`],
  ["/schemes", "PM-KISAN"],
  ["/assistant", "/api/mcp"],
  ["/check", "Adhikaar"],
] as const) {
  const started = performance.now();
  const page = await fetch(site + path);
  assert.equal(page.status, 200, path);
  assert.ok((await page.text()).includes(words), `${path} does not say “${words}”`);
  console.log(`page ${path} ok, ${Math.round(performance.now() - started)} ms`);
}

const client = new Client({ name: "adhikaar-live-check", version: "1" });
await client.connect(new StreamableHTTPClientTransport(new URL(`${site}/api/mcp`)));
const { tools } = await client.listTools();
assert.deepEqual(tools.map((t) => t.name).sort(), [
  "check_schemes",
  "explain_scheme",
  "list_schemes",
  "scheme_details",
]);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function call(name: string, args: Record<string, unknown>): Promise<any> {
  const started = performance.now();
  const result = await client.callTool({ name, arguments: args });
  const [{ text }] = result.content as { text: string }[];
  assert.notEqual(result.isError, true, text);
  console.log(`${name} ok, ${Math.round(performance.now() - started)} ms, ${text.length} characters`);
  return JSON.parse(text);
}

const facts = {
  age: 62,
  gender: "female",
  marital_status: "widowed",
  state: "Uttar Pradesh",
  annual_family_income_inr: 40000,
  has_bpl_card: true,
};
const first = await call("check_schemes", { facts });
assert.ok(first.next_questions.length > 0);
const why = await call("explain_scheme", { scheme_id: "pm-kisan", facts });
assert.ok(JSON.stringify(why).includes("pmkisan") || JSON.stringify(why).includes("myscheme.gov.in"));
await call("scheme_details", { scheme_id: "pm-kisan" });
const found = await call("list_schemes", { query: "widow pension" });
assert.ok(JSON.stringify(found).toLowerCase().includes("widow"));

await client.close();
console.log("The live site and its MCP server are well.");
