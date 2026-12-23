"use client";

import Link from "next/link";

import { OutLink } from "@/components/assess/scheme-row";
import { Closing } from "@/components/site/closing";
import { Container } from "@/components/site/container";
import { PageHead } from "@/components/site/page-head";
import { CHANGED_COUNT, LAST_CHECKED, getDrift, wasChecked } from "@/lib/freshness";
import { useT } from "@/lib/i18n";
import { SCHEMES } from "@/lib/schemes";
import { RULE_COUNT } from "@/lib/site";
import { useSchemeName } from "@/lib/use-scheme-name";

/** Where every rule comes from, and when its source was last read again. */
export function TrustContent() {
  const t = useT();
  const nameOf = useSchemeName();
  const w = (key: string, params?: Record<string, string>) => t(`marketing.trust.${key}`, params);

  const live = SCHEMES.filter((s) => s.rule_count > 0 && !s.out_of_scope)
    .map((s) => ({ ...s, title: nameOf(s.scheme_id) }))
    .sort((a, b) => a.title.localeCompare(b.title));
  const figures = [
    { value: RULE_COUNT, label: w("statRules"), note: w("statRulesNote") },
    { value: live.filter(wasChecked).length, label: w("statSchemes"), note: w("statSchemesNote") },
    { value: CHANGED_COUNT, label: w("statDrift"), note: w("statDriftNote") },
  ];

  return (
    <>
      <PageHead title={w("title")} className="max-w-5xl">
        <p>{w("intro")}</p>
      </PageHead>
      <Container className="flex max-w-5xl flex-col gap-14 py-12">
        <dl className="grid divide-border border-y-[1.5px] border-foreground max-sm:divide-y sm:grid-cols-3 sm:divide-x">
          {figures.map(({ value, label, note }) => (
            <div key={label} className="flex flex-col py-5 sm:px-6 sm:first:pl-0">
              <dt className="order-2 text-lg font-semibold">{label}</dt>
              <dd className="display order-1 text-5xl">{value}</dd>
              <dd className="order-3 text-muted-foreground">{note}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="how-heading" className="flex flex-col gap-3">
          <h2 id="how-heading" className="display text-3xl">
            {w("howTitle")}
          </h2>
          <p className="max-w-[68ch] text-lg leading-snug">{w("howBody")}</p>
          <p className="text-lg">
            {w("lastCheckedLabel")}: <strong>{LAST_CHECKED ?? w("neverChecked")}</strong>
          </p>
        </section>

        <section aria-labelledby="table-heading" className="flex flex-col gap-4">
          <h2 id="table-heading" className="display text-3xl">
            {w("tableTitle")}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[42rem] border-collapse text-left">
              <caption className="sr-only">{w("tableCaption")}</caption>
              <thead className="border-y-[1.5px] border-foreground">
                <tr>
                  {["colScheme", "colRules", "colStatus", "colSource"].map((key) => (
                    <th key={key} scope="col" className="py-2 pr-4 font-medium">
                      {w(key)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {live.map((scheme) => (
                  <tr key={scheme.scheme_id} className="border-b border-border align-top">
                    <th scope="row" className="py-2.5 pr-4 font-normal">
                      <Link
                        href={`/schemes/${scheme.scheme_id}`}
                        className="font-semibold underline-offset-4 hover:underline"
                      >
                        {scheme.title}
                      </Link>
                      <span className="block text-muted-foreground" lang="en">
                        {scheme.short_name}
                      </span>
                    </th>
                    <td className="py-2.5 pr-4">{scheme.rule_count}</td>
                    <td className="py-2.5 pr-4">
                      {scheme.closed
                        ? t("report.closed")
                        : getDrift(scheme.scheme_id)
                          ? w("statusDrift")
                          : wasChecked(scheme)
                            ? w("statusVerified", { date: LAST_CHECKED ?? "" })
                            : w("statusUncovered")}
                    </td>
                    <td className="py-2.5">
                      <OutLink href={scheme.page_url}>{w("openSource")}</OutLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="max-w-[72ch] text-muted-foreground">{w("disclaimer")}</p>
        </section>

        <Closing text={w("ctaTitle")} href="/schemes" action={w("ctaLink")} />
      </Container>
    </>
  );
}
