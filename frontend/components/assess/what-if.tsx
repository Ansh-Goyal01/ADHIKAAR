"use client";

import * as React from "react";
import { ArrowRight } from "lucide-react";

import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { assessProfile } from "@/lib/engine/assess";
import { useT } from "@/lib/i18n";
import { useSchemeName } from "@/lib/use-scheme-name";
import type { SchemeResult, UserProfile } from "@/lib/types";
import { diffVerdicts } from "@/lib/verdict-diff";
import { VerdictBadge } from "./verdict-badge";

const digits = (text: string) => text.replace(/[^\d]/g, "").slice(0, 9);

/** Change a fact and see which verdicts would flip, as you type. The report
 * itself stays as it is. */
export function WhatIf({ profile, baseline }: { profile: UserProfile; baseline: SchemeResult[] }) {
  const t = useT();
  const nameOf = useSchemeName();
  const [age, setAge] = React.useState(String(profile.age ?? ""));
  const [income, setIncome] = React.useState(String(profile.annual_family_income_inr ?? ""));
  const [hasBpl, setHasBpl] = React.useState(profile.has_bpl_card === true);

  const changes = React.useMemo(() => {
    const draft: UserProfile = {
      ...profile,
      age: age === "" ? profile.age : Number(age),
      annual_family_income_inr:
        income === "" ? profile.annual_family_income_inr : Number(income),
      has_bpl_card: hasBpl ? true : profile.has_bpl_card === true ? false : profile.has_bpl_card,
    };
    return diffVerdicts(baseline, assessProfile(draft).results);
  }, [profile, baseline, age, income, hasBpl]);

  return (
    <div className="flex max-w-2xl flex-col gap-5">
      <p className="text-muted-foreground">{t("whatIf.lead")}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="what-if-age" label={t("whatIf.age")}>
          <Input inputMode="numeric" value={age} onChange={(e) => setAge(digits(e.target.value))} />
        </Field>
        <Field id="what-if-income" label={t("whatIf.income")}>
          <Input
            inputMode="numeric"
            value={income}
            onChange={(e) => setIncome(digits(e.target.value))}
          />
        </Field>
      </div>
      <label className="flex w-fit cursor-pointer items-center gap-2.5 font-medium">
        <input
          type="checkbox"
          className="size-5 accent-primary"
          checked={hasBpl}
          onChange={(e) => setHasBpl(e.target.checked)}
        />
        {t("whatIf.bplCard")}
      </label>
      <div aria-live="polite" className="border-t border-border pt-4">
        {changes.length === 0 ? (
          <p className="text-muted-foreground">{t("whatIf.noChange")}</p>
        ) : (
          <>
            <h3 className="font-semibold">{t("whatIf.changesHeading")}</h3>
            <ul className="mt-2 divide-y divide-border">
              {changes.map((change) => (
                <li key={change.scheme_id} className="flex flex-wrap items-center gap-2 py-2">
                  <span className="mr-auto font-medium">{nameOf(change.scheme_id)}</span>
                  <VerdictBadge verdict={change.before} />
                  <ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
                  <VerdictBadge verdict={change.after} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
