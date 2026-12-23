/** What an assistant can tell the checker, built from the site's own questions
 * (lib/wizard.ts), so the two can never ask for different things. */

import * as z from "zod";

import { type AnswerValue, type Answers, type FieldDef, FIELDS } from "../wizard.ts";

/** "Prefer not to say" and "not sure" are said by leaving the fact out. */
const choices = (field: FieldDef) =>
  (field.options ?? []).map((o) => o.value).filter((v) => v !== "" && v !== "unsure");

const EXTRA: Record<string, string> = {
  help_wanted: 'Use ["none"] only if the person says they want none of these.',
  family_situation: 'Use ["none"] only if the person says none of these fits.',
  family_service: 'Use ["none"] only if the person says nobody served.',
  occupation:
    "List every kind of work the person does. Work you leave out counts as work they do not do.",
  disability_percent: "0 means no disability.",
  annual_family_income_inr: "Rupees per year.",
  applicant_monthly_income_inr: "Rupees per month.",
};

function schemaFor(field: FieldDef, described: boolean) {
  const values = choices(field) as [string, ...string[]];
  const schema =
    field.type === "yesno"
      ? z.boolean()
      : field.type === "number"
        ? z.number().min(field.min ?? 0).max(field.max ?? 1e9)
        : field.type === "multi"
          ? z.array(z.enum(values)).min(1)
          : z.enum(values);
  if (!described) return schema.optional();
  const words = [field.label, field.help, EXTRA[field.key]].filter(Boolean).join(" ");
  return schema.optional().describe(words);
}

const factsObject = (described: boolean) =>
  z.strictObject(
    Object.fromEntries(FIELDS.map((field) => [field.key, schemaFor(field, described)])),
  );

export const FactsSchema = factsObject(true)
  .describe(
    "Facts the person has actually stated about themselves. Leave out anything they have not said: a missing fact becomes a question, a guessed one becomes a wrong answer.",
  );

/** The same facts without the wording, so an assistant doesn't read it twice. */
export const SameFactsSchema = factsObject(false).describe("The same facts as in check_schemes.");

export type Facts = Record<string, boolean | number | string | string[] | undefined>;

export const FACT_KEYS = FIELDS.map((field) => field.key) as [string, ...string[]];

export function factsToAnswers(facts: Facts): Answers {
  const answers: Answers = {};
  for (const [key, value] of Object.entries(facts)) {
    if (value === undefined) continue;
    answers[key] = Array.isArray(value)
      ? value.join(",")
      : typeof value === "boolean"
        ? value
          ? "yes"
          : "no"
        : (value as AnswerValue);
  }
  // A daughter's age says there is a daughter.
  if (answers.daughter_age != null) answers.has_daughter ??= "yes";
  return answers;
}

/** Facts that contradict each other. The engine would quietly pick one. */
export function contradictions(answers: Answers): string[] {
  const out: string[] = [];
  const work = typeof answers.occupation === "string" ? answers.occupation.split(",") : null;
  const needs: [key: string, kind: string][] = [
    ["is_farmer_with_land", "farmer"],
    ["cultivates_crops", "farmer"],
    ["has_vending_certificate_or_lor", "street_vendor"],
    ["is_vishwakarma_trade_artisan", "artisan"],
    ["study_level", "student"],
  ];
  for (const [key, kind] of needs)
    if (work && !work.includes(kind) && answers[key] != null && answers[key] !== "no")
      out.push(`${key} was given, but occupation does not include "${kind}". Ask which is right.`);
  for (const key of ["help_wanted", "family_situation", "family_service"]) {
    const chosen = String(answers[key] ?? "").split(",");
    if (chosen.length > 1 && chosen.includes("none"))
      out.push(`${key} has "none" together with other choices. Ask which is right.`);
  }
  if (answers.gender === "male" && answers.is_pregnant === "yes")
    out.push("is_pregnant is true, but gender is male. Ask who the check is for.");
  if (work?.includes("govt_service") && answers.family_member_in_govt_service === "no")
    out.push("occupation says government service, but family_member_in_govt_service is false. Ask which is right.");
  if (answers.applicant_pays_income_tax === "yes" && answers.pays_income_tax === "no")
    out.push("The person pays income tax, but pays_income_tax is false for the family. Ask which is right.");
  if (answers.disability_percent === 0 && answers.disability_type != null)
    out.push("disability_type was given, but disability_percent is 0. Ask which is right.");
  if (answers.daughter_age != null && answers.has_daughter === "no")
    out.push("daughter_age was given, but has_daughter is false. Ask which is right.");
  if (typeof answers.age === "number" && typeof answers.daughter_age === "number")
    if (answers.daughter_age >= answers.age)
      out.push("The daughter's age is not below the person's own age. Ask who the check is for.");
  return out;
}
