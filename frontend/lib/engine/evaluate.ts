/** The eligibility engine, running in the visitor's browser.
 *
 * A line-for-line port of backend/app/rules/engine.py. The Python version is
 * used to write and evaluate rules; this one decides what a visitor sees. They
 * are held together by tests/engine-parity.test.mts, which replays a few
 * hundred people through both. Change one and you must change the other.
 *
 * Three-valued: a rule is met, failed, or unknown because a fact is missing.
 * A missing fact is never guessed.
 */

import type { NearMiss, NearMissCondition, UserProfile, Verdict } from "../types";

type Value = boolean | number | string;

export type Condition =
  | { field: keyof UserProfile; op: NearMissCondition["op"]; value: Value }
  | { any: Condition[] }
  | { all: Condition[] };

export interface EngineRule {
  id: string;
  kind: "require" | "exclude";
  when: Condition;
  clause: string;
  source_url: string;
  ask: string;
  /** The person says so; an office will verify it. */
  self_declared?: boolean;
  verify_hint?: string;
  /** "confirm": unanswered doesn't hold the verdict back, it is listed to confirm. */
  if_unknown?: "confirm";
  confirm_text?: string;
}

/** An official condition no question covers. */
export interface OfficialCheck {
  id: string;
  text: string;
  clause: string;
  source_url: string;
  skip_when?: Condition;
}

export interface Availability {
  status: "closed" | "paused" | "replaced";
  note: string;
  source_title: string;
  source_url: string;
  checked_on: string;
  replaced_by?: string;
}

export interface EngineScheme {
  scheme_id: string;
  short_name: string;
  name: string;
  category: string;
  page_url: string;
  rules: EngineRule[];
  checks?: OfficialCheck[];
  availability?: Availability;
  /** No person has read these rules beside the official page yet. */
  unread?: true;
}

/** The same sentence as UNREAD_NOTE in engine.py. */
export const UNREAD_NOTE =
  "No person has compared this scheme's rules with its official page yet. Read the page before you go.";

export type RuleStatus = "met" | "failed" | "excluded" | "unknown";

export interface Finding {
  rule: EngineRule;
  status: RuleStatus;
}

export interface Confirmation {
  rule_id: string;
  kind: "self_declared" | "unanswered" | "unchecked" | "unread";
  text: string;
  clause: string;
  source_url: string;
}

export interface EngineVerdict {
  verdict: Verdict;
  findings: Finding[];
  confirmations: Confirmation[];
}

function compare(actual: Value, op: NearMissCondition["op"], value: Value): boolean {
  switch (op) {
    case "eq":
      return actual === value;
    case "ne":
      return actual !== value;
    case "gt":
      return actual > value;
    case "gte":
      return actual >= value;
    case "lt":
      return actual < value;
    case "lte":
      return actual <= value;
  }
}

/** true, false, or null when a needed fact is missing. */
export function evaluateCondition(condition: Condition, profile: UserProfile): boolean | null {
  if ("any" in condition) {
    const results = condition.any.map((c) => evaluateCondition(c, profile));
    if (results.includes(true)) return true;
    return results.includes(null) ? null : false;
  }
  if ("all" in condition) {
    const results = condition.all.map((c) => evaluateCondition(c, profile));
    if (results.includes(false)) return false;
    return results.includes(null) ? null : true;
  }
  const actual = profile[condition.field];
  if (actual === null || actual === undefined) return null;
  return compare(actual, condition.op, condition.value);
}

export function leavesOf(condition: Condition): Extract<Condition, { field: unknown }>[] {
  if ("any" in condition) return condition.any.flatMap(leavesOf);
  if ("all" in condition) return condition.all.flatMap(leavesOf);
  return [condition];
}

function ruleStatus(rule: EngineRule, profile: UserProfile): RuleStatus {
  const holds = evaluateCondition(rule.when, profile);
  if (holds === null) return "unknown";
  if (rule.kind === "require") return holds ? "met" : "failed";
  return holds ? "excluded" : "met";
}

/** Facts that leave no doubt about another fact. Mirrors the validator on the
 * Python UserProfile; a stated fact is never overwritten. */
export function settleFacts(profile: UserProfile): UserProfile {
  const out = { ...profile };
  if (out.applicant_pays_income_tax && out.pays_income_tax == null) out.pays_income_tax = true;
  if (out.has_daughter == null && out.daughter_age != null) out.has_daughter = true;
  if (out.study_level != null) {
    if (out.is_post_matric_student == null && out.study_level !== "other") {
      out.is_post_matric_student =
        out.study_level !== "school_1_8" && out.study_level !== "school_9_10";
    }
    if (out.is_student == null) out.is_student = true;
  }
  if (out.is_student === false && out.is_post_matric_student == null)
    out.is_post_matric_student = false;
  if (out.disability_percent === 0 && out.disability_type == null) out.disability_type = "none";
  return out;
}

export function evaluateScheme(scheme: EngineScheme, profile: UserProfile): EngineVerdict {
  const findings = scheme.rules.map((rule) => ({ rule, status: ruleStatus(rule, profile) }));
  // A check stays open unless the profile positively settles it.
  const open = (scheme.checks ?? []).filter(
    (check) => !check.skip_when || evaluateCondition(check.skip_when, profile) !== true,
  );

  const confirmations: Confirmation[] = [];
  for (const { rule, status } of findings) {
    const { id: rule_id, clause, source_url } = rule;
    if (rule.self_declared && status === "met" && rule.verify_hint) {
      confirmations.push({ rule_id, kind: "self_declared", text: rule.verify_hint, clause, source_url });
    } else if (status === "unknown" && rule.if_unknown === "confirm") {
      confirmations.push({ rule_id, kind: "unanswered", text: rule.confirm_text ?? "", clause, source_url });
    }
  }
  for (const { id: rule_id, text, clause, source_url } of open) {
    confirmations.push({ rule_id, kind: "unchecked", text, clause, source_url });
  }
  if (scheme.unread)
    confirmations.push({
      rule_id: "unread",
      kind: "unread",
      text: UNREAD_NOTE,
      clause: "",
      source_url: scheme.page_url,
    });

  let verdict: Verdict;
  if (scheme.availability) verdict = "not_eligible";
  else if (findings.some((f) => f.status === "failed" || f.status === "excluded"))
    verdict = "not_eligible";
  else if (findings.some((f) => f.status === "unknown" && f.rule.if_unknown !== "confirm"))
    verdict = "need_more_info";
  else if (
    open.length > 0 ||
    scheme.unread ||
    findings.some((f) => f.rule.self_declared || f.status === "unknown")
  )
    verdict = "likely_eligible";
  else verdict = "eligible";

  return { verdict, findings, confirmations };
}

/** The leaves that decide a blocker: for a failed requirement, what the person
 * doesn't satisfy; for a triggered exclusion, what pulls them into it. */
/** Who someone is, what they do or want, and what has happened to them. "You
 * would get this if you had TB" helps nobody, so these never make a near miss. */
const SITUATION_FACTS = new Set<keyof UserProfile>([
  "is_farmer", "is_artisan", "is_daily_wage", "is_self_employed", "is_unemployed",
  "is_handloom_weaver", "is_fisher", "keeps_animals", "is_sanitation_worker",
  "is_plantation_worker", "is_performing_artist", "wants_business", "wants_training",
  "wants_savings", "wants_study_abroad", "wants_research", "has_tb_patient",
  "has_cancer_patient", "has_serious_illness", "has_leprosy_disability", "child_lost_parent",
  "has_no_toilet", "has_construction_worker_card", "has_factory_worker_under_15k",
  "played_for_state_or_country", "is_ex_serviceman_family", "is_capf_family",
  "is_state_police_family", "is_rpf_family", "is_freedom_fighter_family", "caste_group", "is_pregnant", "cultivates_crops", "is_farmer_with_land",
  "is_street_vendor", "is_vishwakarma_trade_artisan", "is_post_matric_student",
  "is_student", "study_level",
]);

function blockingLeaves(condition: Condition, profile: UserProfile, blocking: boolean): NearMissCondition[] {
  return leavesOf(condition)
    .filter((leaf) => evaluateCondition(leaf, profile) === blocking)
    .map(({ field, op, value }) => ({ field, op, value }));
}

/** Blocked by exactly one rule, with nothing else missing. */
export function findNearMiss(
  scheme: EngineScheme,
  result: EngineVerdict,
  profile: UserProfile,
): NearMiss | null {
  if (result.verdict !== "not_eligible" || scheme.availability) return null;
  const blockers = result.findings.filter((f) => f.status === "failed" || f.status === "excluded");
  if (blockers.length !== 1) return null;
  const { rule } = blockers[0];
  const conditions = blockingLeaves(rule.when, profile, rule.kind === "exclude");
  if (conditions.some((leaf) => SITUATION_FACTS.has(leaf.field as keyof UserProfile))) return null;
  const without = { ...scheme, rules: scheme.rules.filter((r) => r.id !== rule.id) };
  const unlocked = evaluateScheme(without, profile).verdict;
  if (unlocked !== "eligible" && unlocked !== "likely_eligible") return null;
  return {
    rule_id: rule.id,
    kind: rule.kind,
    clause: rule.clause,
    source_url: rule.source_url,
    ask: rule.ask,
    unlocked_verdict: unlocked,
    conditions,
  };
}

/** A scheme for one state, when the person lives in another: not a "no" worth
 * showing, so it is left out. Mirrors _is_out_of_state in rules_nodes.py. */
export function isOutOfState(result: EngineVerdict): boolean {
  return result.findings.some(
    ({ rule, status }) =>
      status === "failed" &&
      rule.kind === "require" &&
      leavesOf(rule.when).every((leaf) => leaf.field === "state"),
  );
}
