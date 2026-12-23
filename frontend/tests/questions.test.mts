/** Asking only what can still change a result. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { type EngineScheme, evaluateScheme } from "../lib/engine/evaluate.ts";
import { openQuestions, questionsFor } from "../lib/engine/questions.ts";
import { type Answers, FIELDS, answersToProfile } from "../lib/wizard.ts";

const schemes: EngineScheme[] = JSON.parse(
  readFileSync(new URL("../lib/data/engine.json", import.meta.url), "utf8"),
);
const keys = (answers: Answers) => questionsFor(schemes, answers).map((f) => f.key);

/** Answer every question put to them, the way a person would. */
function interview(facts: Answers): { asked: string[]; answers: Answers } {
  const answers: Answers = {};
  const asked: string[] = [];
  for (;;) {
    const next = questionsFor(schemes, answers).find((f) => !asked.includes(f.key));
    if (!next) return { asked, answers };
    asked.push(next.key);
    answers[next.key] = facts[next.key] ?? (next.type === "number" ? null : next.type === "yesno" ? "no" : "unsure");
  }
}

test("a new visitor starts with the core questions", () => {
  assert.equal(keys({})[0], "age");
  for (const core of ["gender", "state", "area", "occupation", "annual_family_income_inr"])
    assert.ok(keys({}).includes(core));
});

test("irrelevant questions are never asked", () => {
  const man = interview({ age: 65, gender: "male", occupation: "retired", state: "Kerala", area: "urban" });
  for (const key of ["is_pregnant", "study_level", "is_farmer_with_land", "earlier_children"])
    assert.ok(!man.asked.includes(key), key);
});

test("nobody answers the whole form", () => {
  const farmer = interview({
    age: 45, gender: "male", state: "Punjab", area: "rural", occupation: "farmer",
    annual_family_income_inr: 300000, is_farmer_with_land: "yes", cultivates_crops: "yes",
    social_category: "general", house_type: "pucca", has_bank_account: "yes", disability_percent: 0,
  });
  assert.ok(farmer.asked.length <= 30, `${farmer.asked.length} of ${FIELDS.length}`);
});

test("once every question is answered, nothing is left undecided", () => {
  const { answers } = interview({
    age: 30, gender: "female", marital_status: "married", state: "Bihar", area: "rural",
    occupation: "daily_wage", annual_family_income_inr: 150000, social_category: "sc",
    has_bpl_card: "yes", house_type: "kutcha", has_bank_account: "yes", has_daughter: "yes",
    daughter_age: 4, number_of_children: 2, disability_percent: 0,
  });
  const profile = answersToProfile(answers);
  const undecided = schemes.filter((s) => evaluateScheme(s, profile).verdict === "need_more_info");
  assert.deepEqual(undecided.map((s) => s.short_name), []);
});

test("skipping a question never hides a scheme: whatever is unasked cannot matter", () => {
  // For each unasked question, no answer to it may change any verdict.
  const { asked, answers } = interview({
    age: 62, gender: "female", marital_status: "widowed", state: "Uttar Pradesh", area: "rural",
    occupation: "homemaker", annual_family_income_inr: 40000, social_category: "obc",
    has_bpl_card: "yes", house_type: "kutcha", has_bank_account: "yes", disability_percent: 0,
  });
  const verdicts = (a: Answers) =>
    schemes.map((s) => evaluateScheme(s, answersToProfile(a)).verdict).join();
  const before = verdicts(answers);
  for (const field of FIELDS) {
    if (asked.includes(field.key) || field.inlineOnly) continue;
    if (field.condition && !field.condition(answers)) continue;
    for (const value of field.type === "number" ? [0, 1, 50] : (field.options ?? []).map((o) => o.value))
      assert.equal(verdicts({ ...answers, [field.key]: value }), before, `${field.key}=${value}`);
  }
});

test("each open question names the schemes it decides", () => {
  const open = openQuestions(schemes, answersToProfile({ age: 30, occupation: "farmer" }));
  assert.ok(open.get("is_farmer_with_land")?.includes("pm-kisan"));
});

test("answers from older links still work", () => {
  const old = answersToProfile({ occupation: "student", is_post_matric_student: "yes", daughter_age: 5 });
  assert.equal(old.is_post_matric_student, true);
  assert.equal(old.has_daughter, true);
  assert.equal(old.is_street_vendor, false);
});

test("more than one kind of work", () => {
  const both = answersToProfile({ occupation: "farmer,street_vendor", cultivates_crops: "yes" });
  assert.equal(both.is_street_vendor, true);
  assert.equal(both.cultivates_crops, true);
  assert.equal(both.is_student, false);
});
