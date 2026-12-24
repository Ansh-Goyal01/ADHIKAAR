/** Translations may lag behind English, but they may not lag silently. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { en } from "../lib/i18n/locales/en.ts";
import { STEPS } from "../lib/wizard.ts";

const LANGS = ["hi", "bn", "mr", "te", "ta", "gu", "kn", "ml", "pa", "or"];
/** Pages that stay in English until someone who speaks the language writes them. */
const MAY_BE_MISSING = ["marketing.howItWorks.", "marketing.assistant."];

type Tree = { [key: string]: string | Tree };

const flat = (node: Tree, prefix = ""): Map<string, string> => {
  const out = new Map<string, string>();
  for (const [key, value] of Object.entries(node)) {
    if (typeof value === "string") out.set(prefix + key, value);
    else for (const [k, v] of flat(value, `${prefix}${key}.`)) out.set(k, v);
  }
  return out;
};
const slots = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const json = (path: string) =>
  JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")) as Record<string, string>;

const english = flat(en as unknown as Tree);
const engine = JSON.parse(
  readFileSync(new URL("../lib/data/engine.json", import.meta.url), "utf8"),
) as {
  scheme_id: string;
  availability?: { note: string } | null;
  checks?: { text: string }[];
  rules: { confirm_text?: string | null; verify_hint?: string | null }[];
}[];

const catalog = JSON.parse(
  readFileSync(new URL("../lib/data/schemes.json", import.meta.url), "utf8"),
) as { scheme_id: string; benefit_value?: { label: string } | null }[];

for (const lang of LANGS) {
  const locale = (await import(`../lib/i18n/locales/${lang}.ts`)) as Record<string, Tree>;
  const ui = flat(locale[lang]);
  const wizard = locale[`${lang}Wizard`] as unknown as {
    fields: Record<
      string,
      {
        label?: string;
        help?: string;
        placeholder?: string;
        options?: Record<string, { label?: string }>;
      }
    >;
  };

  test(`${lang}: every screen text is translated`, () => {
    const missing = [...english.keys()].filter(
      (key) =>
        !ui.has(key) &&
        !(lang !== "hi" && MAY_BE_MISSING.some((prefix) => key.startsWith(prefix))),
    );
    assert.deepEqual(missing, []);
    assert.deepEqual([...ui.keys()].filter((key) => !english.has(key)), []);
  });

  test(`${lang}: numbers and names are filled in the same places`, () => {
    for (const [key, text] of ui) {
      assert.deepEqual(slots(text), slots(english.get(key) ?? ""), key);
    }
  });

  test(`${lang}: every question and answer is translated`, () => {
    for (const field of STEPS.flatMap((step) => step.fields)) {
      const overlay = wizard.fields[field.key];
      assert.ok(overlay?.label, `${field.key} has no label`);
      assert.equal(!overlay.help, !field.help, `${field.key}: help text`);
      assert.equal(!overlay.placeholder, !field.placeholder, `${field.key}: placeholder`);
      // State names stay in English; yes / no / not sure are shared words.
      if (field.key === "state" || field.type === "yesno") continue;
      for (const option of field.options ?? []) {
        assert.ok(overlay.options?.[option.value]?.label, `${field.key} = ${option.value}`);
      }
    }
  });

  test(`${lang}: every checked scheme has an everyday name, and its amount`, () => {
    const names = json(`../lib/i18n/names/${lang}.json`);
    assert.deepEqual(engine.map((s) => s.scheme_id).filter((id) => !names[id]), []);
    for (const { scheme_id, benefit_value } of catalog) {
      if (!benefit_value) continue;
      const amounts = (text: string) => [...text.matchAll(/₹?\d(?:[\d,.]*\d)?%?/g)].map((m) => m[0]).sort();
      const translated = names[`${scheme_id}:benefit`] ?? "";
      assert.deepEqual(amounts(translated), amounts(benefit_value.label), scheme_id);
    }
  });
}

test("hi: every sentence a person must confirm is translated", () => {
  const rules = json("../lib/i18n/rules/hi.json");
  const needed = engine.flatMap((s) => [
    ...s.rules.flatMap((r) => [r.confirm_text, r.verify_hint]),
    ...(s.checks ?? []).map((c) => c.text),
    s.availability?.note,
  ]);
  assert.deepEqual([...new Set(needed)].filter((text) => text && !rules[text]), []);
});
