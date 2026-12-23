"use client";

import { type ValueEntry, annualTotal, isRecurring } from "@/lib/benefit-total";
import { useT } from "@/lib/i18n";
import { getScheme } from "@/lib/schemes";
import { useSchemeName } from "@/lib/use-scheme-name";
import type { SchemeResult } from "@/lib/types";

/** R6 — estimated benefit value on the report headline. Values come from the
 * static catalog (benefit_values.yaml → schemes.json), which carries ONLY
 * human-verified entries — the same nothing-unverified-is-live invariant as
 * rules, so this section is invisible until entries are certified.
 * Amounts are annualized at the source (amount_inr); recurring entries sum
 * into the headline figure (only the largest pension — see annualTotal),
 * cover/one-time entries list below it. */

type Entry = ValueEntry;

function entriesFor(results: SchemeResult[]): Entry[] {
  return results.flatMap((r) => {
    const scheme = getScheme(r.scheme_id);
    const value = scheme?.benefit_value;
    if (!scheme || !value) return [];
    return [
      {
        schemeId: r.scheme_id,
        category: scheme.category,
        amountInr: value.amount_inr,
        period: value.period,
      },
    ];
  });
}

/** The yearly figure for the report's headline. */
export const yearlyValue = (results: SchemeResult[]) => annualTotal(entriesFor(results));

export function ValueHeadline({ results }: { results: SchemeResult[] }) {
  const t = useT();
  const nameOf = useSchemeName();
  const entries = entriesFor(results);
  if (entries.length === 0) return null;

  const { total, pensionsNotSummed } = annualTotal(entries);

  const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
  const entryLine = (e: Entry) => {
    if (isRecurring(e)) return t("results.valuePerYear", { amount: rupees(e.amountInr) });
    if (e.period === "cover") return t("results.valueCover", { amount: rupees(e.amountInr) });
    if (e.period === "one_time") return t("results.valueOneTime", { amount: rupees(e.amountInr) });
    return t("results.valueVaries");
  };

  return (
    <div className="max-w-2xl">
      {total > 0 && (
        <p className="display text-3xl">{t("results.valueTotal", { amount: rupees(total) })}</p>
      )}
      <ul className="mt-3 divide-y divide-border border-y border-border">
        {entries.map((e) => (
          <li key={e.schemeId} className="flex flex-wrap justify-between gap-x-5 py-2">
            <span className="font-medium">{nameOf(e.schemeId)}</span>
            <span>
              {entryLine(e)}
              {pensionsNotSummed.includes(e.schemeId) && (
                <span className="text-muted-foreground"> ({t("results.valueNotSummed")})</span>
              )}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-base text-muted-foreground">{t("results.valueNote")}</p>
    </div>
  );
}
