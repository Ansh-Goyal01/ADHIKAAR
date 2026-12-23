"use client";

/** Words for facts and answers, reusing the questions' own (translated) labels. */

import * as React from "react";

import type { FactRow } from "@/lib/engine/facts";
import { type T, localizeField, useT, useWizardOverlay } from "@/lib/i18n";
import type { UserProfile } from "@/lib/types";
import { type AnswerValue, CHOICE_FACTS, type FieldDef, FIELDS, selected } from "@/lib/wizard";

export const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

/** Facts read from another question's answer. */
const THROUGH: Partial<Record<keyof UserProfile, { key: string; yes: string[] }>> = {
  is_student: { key: "occupation", yes: ["student"] },
  is_street_vendor: { key: "occupation", yes: ["street_vendor"] },
  is_post_matric_student: {
    key: "study_level",
    yes: ["school_11_12", "diploma", "degree", "postgraduate"],
  },
  ...Object.fromEntries(
    Object.entries(CHOICE_FACTS).flatMap(([key, choices]) =>
      Object.entries(choices).map(([option, fact]) => [fact, { key, yes: [option] }]),
    ),
  ),
};

/** Profile wording -> question wording: "daily wage" -> "daily_wage". */
export const optionValue = (value: string) =>
  value === "divorced" ? "divorced_separated" : value.replace(/ /g, "_");

export function useFields(): Map<string, FieldDef> {
  const overlay = useWizardOverlay();
  return React.useMemo(
    () => new Map(FIELDS.map((f) => [f.key, localizeField(f, overlay)])),
    [overlay],
  );
}

/** How an answer reads back, e.g. "Yes", "₹40,000", "Farmer, Street vendor". */
export function answerText(field: FieldDef, value: AnswerValue | undefined, t: T): string {
  if (value === null || value === undefined || value === "") return t("report.notAnswered");
  if (typeof value === "number") {
    if (field.money) return `${rupees(value)} ${t(field.money === "yearly" ? "check.perYear" : "check.perMonth")}`;
    const quick = field.options?.find((o) => Number(o.value) === value);
    if (quick) return quick.label;
    return field.key === "disability_percent" ? `${value}%` : String(value);
  }
  if (field.type === "yesno")
    return t(value === "yes" ? "wizardChrome.yes" : value === "no" ? "wizardChrome.no" : "wizardChrome.notSure");
  return selected(value)
    .map((v) => field.options?.find((o) => o.value === v)?.label ?? v)
    .join(", ");
}

export interface FactWords {
  label: string;
  needs: string;
  you: string;
}

/** The words for one row of "scheme needs / you said". */
export function useFactWords(profile: UserProfile): (row: FactRow) => FactWords {
  const t = useT();
  const fields = useFields();
  return React.useCallback(
    (row) => {
      const through = THROUGH[row.field];
      const field = fields.get(through?.key ?? row.field);
      const label = field?.label ?? String(row.field);
      const option = (v: string) =>
        field?.options?.find((o) => o.value === optionValue(v))?.label ?? v;
      const yesNo = (v: boolean) => t(v ? "wizardChrome.yes" : "wizardChrome.no");
      const list = (items: string[]) => items.join(` ${t("report.or")} `);
      const amount = (v: number) => {
        if (field?.money === "yearly") return `${rupees(v)} ${t("check.perYear")}`;
        if (field?.money === "monthly") return `${rupees(v)} ${t("check.perMonth")}`;
        return row.field === "disability_percent" ? `${v}%` : String(v);
      };

      let needs: string;
      if (row.min !== undefined && row.max !== undefined)
        needs = t("report.between", { min: amount(row.min), max: amount(row.max) });
      else if (row.min !== undefined) needs = t("report.atLeast", { value: amount(row.min) });
      else if (row.under !== undefined) needs = t("report.under", { value: amount(row.under) });
      else if (row.max !== undefined) needs = t("report.atMost", { value: amount(row.max) });
      else if (through)
        needs =
          row.values[0] === false
            ? t("report.not", { value: list(through.yes.map(option)) })
            : list(through.yes.map(option));
      else if (row.values.length > 0)
        needs = list(row.values.map((v) => (typeof v === "boolean" ? yesNo(v) : option(String(v)))));
      else needs = t("report.not", { value: list(row.refused.map((v) => option(String(v)))) });

      const value = profile[row.field];
      let you: string;
      if (value === null || value === undefined) you = t("report.notAnswered");
      else if (row.field === "is_post_matric_student" && profile.study_level) you = option(profile.study_level);
      else if (through) you = value ? list(through.yes.map(option)) : t("report.not", { value: list(through.yes.map(option)) });
      else if (typeof value === "boolean") you = yesNo(value);
      else if (typeof value === "number") you = amount(value);
      else you = option(String(value));
      return { label, needs, you };
    },
    [fields, profile, t],
  );
}
