/** Which questions are worth asking.
 *
 * A fixed form asks everyone everything. Here, past the few core questions, one
 * is asked only while some scheme is still undecided and this answer can move
 * it. A 65-year-old is never asked about pregnancy, and a family with a pucca
 * house is not asked about their fridge. */

import type { UserProfile } from "../types";
import {
  type FieldDef,
  type Answers,
  CHOICE_FACTS,
  FIELDS,
  answersToProfile,
} from "../wizard.ts";
import {
  type EngineScheme,
  evaluateCondition,
  evaluateScheme,
  leavesOf,
} from "./evaluate.ts";

/** Facts that no question asks for directly, and the question that settles them. */
const ASKED_THROUGH: Record<string, string> = {
  is_student: "occupation",
  is_street_vendor: "occupation",
  is_post_matric_student: "study_level",
  caste_group: "caste_certificate",
  ...Object.fromEntries(
    Object.entries(CHOICE_FACTS).flatMap(([question, choices]) =>
      Object.values(choices).map((fact) => [fact, question]),
    ),
  ),
};

/** question key -> ids of the undecided schemes it can still move. */
export type OpenQuestions = Map<string, string[]>;

export function openQuestions(schemes: EngineScheme[], profile: UserProfile): OpenQuestions {
  const open: OpenQuestions = new Map();
  for (const scheme of schemes) {
    const { verdict, findings } = evaluateScheme(scheme, profile);
    if (verdict === "not_eligible") continue;
    const undecided = findings.filter((f) => f.status === "unknown").map((f) => f.rule.when);
    for (const check of scheme.checks ?? [])
      if (check.skip_when && evaluateCondition(check.skip_when, profile) === null)
        undecided.push(check.skip_when);
    for (const leaf of undecided.flatMap(leavesOf)) {
      if (profile[leaf.field] != null) continue;
      const key = ASKED_THROUGH[leaf.field] ?? leaf.field;
      const ids = open.get(key) ?? [];
      if (!ids.includes(scheme.scheme_id)) open.set(key, [...ids, scheme.scheme_id]);
    }
  }
  return open;
}

const answered = (value: unknown) => value !== null && value !== undefined && value !== "";

/** The questions for these answers, in form order: the core ones, those
 * already answered, and those that can still change something. */
export function questionsFor(schemes: EngineScheme[], answers: Answers): FieldDef[] {
  const open = openQuestions(schemes, answersToProfile(answers));
  // A follow-up ("how old is she?") is reached through the question before it.
  const leadsTo: Record<string, string[]> = {
    has_daughter: ["daughter_age", "number_of_children"],
    is_pregnant: ["earlier_children"],
    pays_income_tax: ["applicant_pays_income_tax"],
    social_category: ["caste_certificate"],
  };
  return FIELDS.filter((field) => {
    if (field.condition && !field.condition(answers)) return false;
    if (field.core || answered(answers[field.key])) return true;
    if (field.inlineOnly) return false;
    return open.has(field.key) || (leadsTo[field.key] ?? []).some((key) => open.has(key));
  });
}
