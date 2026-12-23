"use client";

import { Container } from "@/components/site/container";
import { StoneMark } from "@/components/site/stone";
import { type ValueEntry, annualTotal, isRecurring } from "@/lib/benefit-total";
import { shortAmount } from "@/lib/amount";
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

/** The three biggest things these schemes give, right under the headline. */
export function Worth({ results }: { results: SchemeResult[] }) {
  const t = useT();
  const nameOf = useSchemeName();
  const entries = entriesFor(results);
  const { total, pensionsNotSummed } = annualTotal(entries);
  const counted = entries.filter((e) => isRecurring(e) && !pensionsNotSummed.includes(e.schemeId));
  const figures = [
    ...(total > 0
      ? [
          {
            amount: t("results.valuePerYear", { amount: `₹${total.toLocaleString("en-IN")}` }),
            label: counted.length === 1 ? nameOf(counted[0].schemeId) : t("results.valueTitle"),
          },
        ]
      : []),
    ...entries
      .filter((e) => !isRecurring(e) && e.amountInr > 0)
      // Money for a sick or homeless family before a payout after a death.
      .sort(
        (a, b) =>
          Number(a.category === "insurance") - Number(b.category === "insurance") ||
          b.amountInr - a.amountInr,
      )
      .map((e) => ({
        amount: shortAmount(getScheme(e.schemeId)?.benefit_value, t) ?? "",
        label: nameOf(e.schemeId),
      })),
  ].slice(0, 3);
  if (figures.length === 0) return null;
  return (
    <div className="border-b border-border">
      <Container className="flex flex-wrap items-center justify-between gap-x-12 gap-y-4 py-4">
        <dl className="flex flex-wrap gap-x-11 gap-y-3">
          {figures.map(({ amount, label }) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="leading-snug text-muted-foreground">{label}</dt>
              <dd className="display text-[1.625rem]">{amount}</dd>
            </div>
          ))}
        </dl>
        <p className="print-hidden flex flex-wrap gap-x-5 gap-y-1 text-muted-foreground">
          {(["central", "state"] as const).map((level) => (
            <span key={level} className="inline-flex items-center gap-2">
              <StoneMark cap={level} className="h-6 text-foreground" />
              {t(`places.${level}`)}
            </span>
          ))}
        </p>
      </Container>
    </div>
  );
}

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
