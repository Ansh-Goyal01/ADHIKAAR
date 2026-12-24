/** What the MCP server's tools do. Every answer comes from the same engine and
 * data as the website; nothing here decides anything itself. */

import packetData from "../data/packets.json" with { type: "json" };
import { ENGINE_SCHEMES, assessProfile } from "../engine/assess.ts";
import {
  type EngineScheme,
  type RuleStatus,
  evaluateScheme,
  isOutOfState,
  leavesOf,
} from "../engine/evaluate.ts";
import { openQuestions, questionsFor } from "../engine/questions.ts";
import { en } from "../i18n/locales/en.ts";
import { stripMarkdown } from "../packet.ts";
import { pensionChoice } from "../plan.ts";
import { type SchemeData, SCHEMES } from "../schemes.ts";
import type { SchemeResult, Verdict } from "../types";
import { type Answers, type FieldDef, answersToProfile } from "../wizard.ts";
import { type Facts, contradictions, factsToAnswers } from "./facts.ts";

/** A mistake in the call that the assistant can put right itself. */
export class ToolInputError extends Error {}

type Packet = Pick<SchemeResult, "application_modes" | "document_items">;
const PACKETS = packetData as unknown as Record<string, Packet>;
const BY_ID = new Map(SCHEMES.map((s) => [s.scheme_id, s]));
const ENGINE_BY_ID = new Map(ENGINE_SCHEMES.map((s) => [s.scheme_id, s]));
const OPEN_COUNT = ENGINE_SCHEMES.filter((s) => !s.availability).length;

const STATUS: Record<Verdict, string> = {
  eligible: "fits",
  likely_eligible: "likely",
  need_more_info: "needs_answers",
  not_eligible: "does_not_fit",
};

const COVERAGE = `${OPEN_COUNT} open schemes are checked: central ones and state ones. Uttar Pradesh has the most state schemes; every other state and union territory has only a few of its best-known ones. So no match here never means no help exists.`;

const nameOf = (s: SchemeData) => s.plain_name ?? s.name;
const benefitOf = (s: SchemeData) => s.benefit_value?.label || s.benefit_snippet || null;
/** In a list of matches the first words are enough; scheme_details has the rest. */
const shortly = (text: string | null) =>
  text && text.length > 140 ? `${text.slice(0, text.lastIndexOf(" ", 140))}…` : text;

function whereToApply(s: SchemeData) {
  const places = en.places as unknown as Record<string, { name: string }>;
  return {
    apply_at: s.place ? places[s.place].name : null,
    apply_website: s.site,
  };
}

function readFacts(facts: Facts): Answers {
  const answers = factsToAnswers(facts);
  const clashes = contradictions(answers);
  // A verdict built on facts that can't both be true would be wrong either way.
  if (clashes.length > 0)
    throw new ToolInputError(`No verdict: these facts contradict each other. ${clashes.join(" ")}`);
  return answers;
}

function schemeOf(id: string): SchemeData {
  const scheme = BY_ID.get(id);
  if (scheme) return scheme;
  const near = search(id.replace(/[-_]/g, " ")).slice(0, 3).map((s) => s.scheme_id);
  throw new ToolInputError(
    `No scheme has the id "${id}".${near.length ? ` Did you mean ${near.join(", ")}?` : ""} Use list_schemes to find ids.`,
  );
}

function questionJson(field: FieldDef, decides: string[]) {
  const options = (field.options ?? []).filter((o) => o.value && o.value !== "unsure");
  return {
    fact: field.key,
    question: field.label,
    ...(field.help ? { help: field.help } : {}),
    answer:
      field.type === "yesno"
        ? "true or false"
        : field.type === "number"
          ? "a number"
          : Object.fromEntries(options.map((o) => [o.value, o.label])),
    decides: `${decides.length} schemes, such as ${decides.slice(0, 3).map((id) => nameOf(BY_ID.get(id)!)).join("; ")}`,
  };
}

/** How many questions to hand over at once. More reads as an interrogation. */
const QUESTIONS_AT_ONCE = 3;
const CLOSEST = 5;

function nextQuestions(answers: Answers, notSure: string[]) {
  const open = openQuestions(ENGINE_SCHEMES, answersToProfile(answers));
  const waiting = questionsFor(ENGINE_SCHEMES, answers)
    .filter((field) => answers[field.key] == null && !notSure.includes(field.key))
    .map((field) => ({ field, decides: open.get(field.key) ?? [] }))
    // Core questions keep the form's order, so a talk opens with age, not income.
    .sort((a, b) => {
      const core = Number(b.field.core ?? false) - Number(a.field.core ?? false);
      return core || (a.field.core ? 0 : b.decides.length - a.decides.length);
    });
  return {
    next_questions: waiting
      .slice(0, QUESTIONS_AT_ONCE)
      .map(({ field, decides }) => questionJson(field, decides)),
    questions_left: waiting.length,
  };
}

export function checkSchemes({ facts, not_sure = [] }: { facts: Facts; not_sure?: string[] }) {
  const answers = readFacts(facts);
  const { profile, results } = assessProfile(answersToProfile(answers));
  const open = results.filter((r) => !r.availability);
  const withVerdict = (...verdicts: Verdict[]) => open.filter((r) => verdicts.includes(r.verdict));
  const fits = withVerdict("eligible", "likely_eligible");
  const undecided = withVerdict("need_more_info");
  const refused = withVerdict("not_eligible");
  // An age that has passed cannot change; an income or a paper can, so those come first.
  const ageOnly = (r: SchemeResult) => Number(r.near_miss!.conditions.every((c) => c.field === "age"));
  const blocked = refused.filter((r) => r.near_miss).sort((a, b) => ageOnly(a) - ageOnly(b));
  const movedBy = openQuestions(ENGINE_SCHEMES, profile);
  const { count, exclusive } = pensionChoice(fits, (id) => BY_ID.get(id)?.category === "pension");

  return {
    matches: fits.map((r) => {
      const scheme = BY_ID.get(r.scheme_id)!;
      return {
        scheme_id: r.scheme_id,
        name: nameOf(scheme),
        official_name: scheme.name,
        status: STATUS[r.verdict],
        benefit: shortly(benefitOf(scheme)),
        ...whereToApply(scheme),
        confirm_first: r.confirmations.filter((c) => c.kind !== "unread").map((c) => c.text),
        rules_read_by_a_person: !scheme.unread,
        official_page: r.page_url,
      };
    }),
    ...(exclusive.length > 0
      ? {
          choose_one_pension: `${count} pensions match, but these do not allow a second government pension: ${exclusive.join(", ")}. The person has to choose.`,
        }
      : {}),
    undecided_count: undecided.length,
    // Sorted by how little is missing, so the first few are the ones worth finishing.
    closest_to_decided: undecided.slice(0, CLOSEST).map((r) => ({
      scheme_id: r.scheme_id,
      name: nameOf(BY_ID.get(r.scheme_id)!),
      needs: [...movedBy].filter(([, ids]) => ids.includes(r.scheme_id)).map(([key]) => key),
    })),
    blocked_count: blocked.length,
    blocked_by_one_rule: blocked
      .slice(0, CLOSEST)
      .map((r) => ({
        scheme_id: r.scheme_id,
        name: nameOf(BY_ID.get(r.scheme_id)!),
        official_rule: r.near_miss!.clause,
        source: r.near_miss!.source_url,
      })),
    does_not_fit: refused.length - blocked.length,
    ...nextQuestions(answers, not_sure),
    coverage: COVERAGE,
  };
}

const RULE_RESULT: Record<RuleStatus, string> = {
  met: "met",
  failed: "not_met",
  excluded: "not_met",
  unknown: "not_known_yet",
};

export function explainScheme({ scheme_id, facts }: { scheme_id: string; facts: Facts }) {
  const scheme = schemeOf(scheme_id);
  const rules: EngineScheme | undefined = ENGINE_BY_ID.get(scheme_id);
  const head = { scheme_id, name: nameOf(scheme), official_name: scheme.name };
  if (!rules)
    return {
      ...head,
      status: "not_checked",
      why: scheme.out_of_scope
        ? scheme.out_of_scope_reason
        : "Nobody has approved rules for this scheme yet, so there is no verdict. Read its official page with the person.",
      official_page: scheme.page_url,
    };
  if (rules.availability)
    return {
      ...head,
      status: "closed",
      why: rules.availability.note,
      source: rules.availability.source_url,
      checked_on: rules.availability.checked_on,
      ...(rules.availability.replaced_by ? { replaced_by: rules.availability.replaced_by } : {}),
    };
  const result = evaluateScheme(rules, answersToProfile(readFacts(facts)));
  return {
    ...head,
    status: STATUS[result.verdict],
    ...(isOutOfState(result) ? { why: `Only for people living in ${scheme.state}.` } : {}),
    rules: result.findings.map(({ rule, status }) => ({
      result: RULE_RESULT[status],
      official_text: rule.clause,
      source: rule.source_url,
      uses: [...new Set(leavesOf(rule.when).map((leaf) => leaf.field))],
      ...(status === "unknown" ? { ask: rule.ask } : {}),
    })),
    confirm_first: result.confirmations.filter((c) => c.kind !== "unread").map((c) => ({
      text: c.text,
      official_text: c.clause,
      source: c.source_url,
    })),
    rules_read_by_a_person: !scheme.unread,
    official_page: scheme.page_url,
  };
}

export function schemeDetails({ scheme_id }: { scheme_id: string }) {
  const scheme = schemeOf(scheme_id);
  const packet = PACKETS[scheme_id];
  const closed = ENGINE_BY_ID.get(scheme_id)?.availability;
  return {
    scheme_id,
    name: nameOf(scheme),
    official_name: scheme.name,
    rules_read_by_a_person: !scheme.unread && scheme.rule_count > 0,
    ...(closed ? { closed: closed.note, source: closed.source_url } : {}),
    run_by: scheme.ministry || scheme.state,
    benefit: benefitOf(scheme),
    ...whereToApply(scheme),
    documents: (packet?.document_items ?? []).map((item) => stripMarkdown(item.text)),
    how_to_apply: (packet?.application_modes ?? []).map((mode) => ({
      way: mode.mode,
      steps: mode.steps.map((step) => stripMarkdown(step.text)),
      links: mode.links,
    })),
    official_page: scheme.page_url,
    official_text_read_on: scheme.fetched_at,
  };
}

const LIST_LIMIT = 30;

function search(query: string): SchemeData[] {
  const words = query.toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
  const stem = (word: string) => word.replace(/s$/, "");
  // Whole words count fully, beginnings half: "old" never finds "household",
  // and "pension" prefers a pension to help for "non-pensioners".
  const hits = (text: string) => {
    const parts = text.toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u);
    return words.reduce((sum, w) => {
      if (parts.some((part) => stem(part) === stem(w))) return sum + 1;
      return parts.some((part) => part.startsWith(w)) ? sum + 0.5 : sum;
    }, 0);
  };
  // A word in the name says more about a scheme than one in its description.
  const score = (s: SchemeData) =>
    3 * hits([s.scheme_id, s.short_name, s.plain_name, s.name, s.state].join(" ")) +
    hits(s.plain_name ?? "") +
    hits(s.benefit_snippet ?? "") +
    (s.plain_name?.toLowerCase().includes(query.toLowerCase()) ? 1 : 0);
  return SCHEMES.map((s) => ({ s, hits: score(s) }))
    .filter(({ hits }) => hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .map(({ s }) => s);
}

export function listSchemes({
  query,
  category,
  state,
}: {
  query?: string;
  category?: string;
  state?: string;
}) {
  const found = (query ? search(query) : SCHEMES).filter(
    (s) =>
      (!category || s.category === category) && (!state || !s.state || s.state === state),
  );
  return {
    schemes: found.slice(0, LIST_LIMIT).map((s) => ({
      scheme_id: s.scheme_id,
      name: nameOf(s),
      official_name: s.name,
      for_state: s.state ?? "all of India",
      status: s.closed ? "closed" : s.rule_count > 0 && !s.out_of_scope ? "open" : "not_checked",
    })),
    total: found.length,
    coverage: COVERAGE,
  };
}
