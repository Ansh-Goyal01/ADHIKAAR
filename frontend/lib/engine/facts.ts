/** Turns a rule into something a person can compare with their own answer:
 * "Age: the scheme needs 18 to 40, you said 34". Pure data; the words are
 * chosen where it is shown, so this works the same in every language. */

import type { UserProfile } from "../types";
import { type Condition, type Finding, evaluateCondition } from "./evaluate.ts";

type Value = boolean | number | string;
type Leaf = Extract<Condition, { field: unknown }>;

export interface FactRow {
  field: keyof UserProfile;
  status: "met" | "failed" | "unknown";
  min?: number;
  max?: number;
  /** A strict limit on a rupee amount: "under ₹3,00,000". */
  under?: number;
  /** Values that would satisfy the scheme (any one of them). */
  values: Value[];
  /** Values the scheme refuses. */
  refused: Value[];
  quotes: { quote: string; source_url: string }[];
}

/** The comparisons that explain why `condition` came out as `outcome`. */
function explain(condition: Condition, profile: UserProfile, outcome: boolean | null): Leaf[] {
  if ("field" in condition) return [condition];
  const children = "any" in condition ? condition.any : condition.all;
  const matching = children.filter((c) => evaluateCondition(c, profile) === outcome);
  // One true alternative is enough to explain a yes; one false part, a no.
  const decisive = "any" in condition ? outcome === true : outcome === false;
  return (decisive ? matching.slice(0, 1) : matching).flatMap((c) => explain(c, profile, outcome));
}

const FLIP = { eq: "ne", ne: "eq", gt: "lte", lte: "gt", gte: "lt", lt: "gte" } as const;

export function factRows(findings: Finding[], profile: UserProfile): FactRow[] {
  const rows = new Map<string, FactRow>();
  for (const { rule, status } of findings) {
    // Unanswered exclusions are listed under "confirm", not here.
    if (status === "unknown" && rule.if_unknown === "confirm") continue;
    const holds = evaluateCondition(rule.when, profile);
    const leaves = explain(rule.when, profile, holds);
    for (const leaf of leaves) {
      const op = rule.kind === "exclude" ? FLIP[leaf.op] : leaf.op;
      const failed = status === "failed" || status === "excluded";
      const key = `${leaf.field}`;
      const row: FactRow = rows.get(key) ?? {
        field: leaf.field,
        status: "met",
        values: [],
        refused: [],
        quotes: [],
      };
      if (failed) row.status = "failed";
      else if (status === "unknown" && row.status === "met") row.status = "unknown";
      if (typeof leaf.value === "number") {
        // Ages, counts and percentages are whole, so "under 10" is "9 or less".
        const v = leaf.value;
        if (op === "gte") row.min = Math.max(row.min ?? v, v);
        if (op === "gt") row.min = Math.max(row.min ?? v + 1, v + 1);
        if (op === "lte") row.max = Math.min(row.max ?? v, v);
        if (op === "lt" && v >= 1000) row.under = Math.min(row.under ?? v, v);
        else if (op === "lt") row.max = Math.min(row.max ?? v - 1, v - 1);
      } else if (typeof leaf.value === "boolean") {
        const wanted = op === "eq" ? leaf.value : !leaf.value;
        if (!row.values.includes(wanted)) row.values.push(wanted);
      } else {
        const list = op === "eq" ? row.values : row.refused;
        if (!list.includes(leaf.value)) list.push(leaf.value);
      }
      if (!row.quotes.some((q) => q.quote === rule.clause))
        row.quotes.push({ quote: rule.clause, source_url: rule.source_url });
      rows.set(key, row);
    }
  }
  const rank = { failed: 0, unknown: 1, met: 2 };
  return [...rows.values()].sort((a, b) => rank[a.status] - rank[b.status]);
}
