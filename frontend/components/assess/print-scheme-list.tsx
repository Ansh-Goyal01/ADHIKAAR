"use client";

// Print-only: the same facts as the on-screen rows, as a plain document.
import { factRows } from "@/lib/engine/facts";
import { useRuleText, useT } from "@/lib/i18n";
import type { SchemeResult, UserProfile } from "@/lib/types";
import { useFactWords } from "@/lib/use-facts";
import { useBenefit, useSchemeName } from "@/lib/use-scheme-name";
import { officialName, statusText } from "./scheme-row";

export function PrintSchemeList({
  results,
  profile,
}: {
  results: SchemeResult[];
  profile: UserProfile;
}) {
  const t = useT();
  const words = useFactWords(profile);
  const ruleText = useRuleText();
  const nameOf = useSchemeName();
  const benefitOf = useBenefit();
  return (
    <ol className="hidden print-block">
      {results.map((result) => (
        <li key={result.scheme_id} className="print-avoid-break mb-4 border-b border-border pb-3">
          <p className="font-semibold">
            {nameOf(result.scheme_id)}, <span className="font-normal">{officialName(result)}</span>
          </p>
          <p>{[benefitOf(result.scheme_id)?.text, statusText(result, t)].filter(Boolean).join(". ")}</p>
          <ul className="mt-1 columns-2 text-[0.9em] leading-snug">
            {factRows(result.findings, profile).map((row) => {
              const { label, needs, you } = words(row);
              return (
                <li key={row.field} className="break-inside-avoid pb-0.5">
                  {label} {needs} / <span className="ink">{you}</span>
                </li>
              );
            })}
          </ul>
          {result.confirmations.length > 0 && (
            <>
              <p className="mt-1.5 font-medium">{t("report.confirmTitle")}</p>
              <ul className="leading-snug">
                {result.confirmations.map((c) => (
                  <li key={c.rule_id}>☐ {ruleText(c.text).text}</li>
                ))}
              </ul>
            </>
          )}
          <p className="mt-1 text-[0.85em] text-muted-foreground">{result.page_url}</p>
        </li>
      ))}
    </ol>
  );
}
