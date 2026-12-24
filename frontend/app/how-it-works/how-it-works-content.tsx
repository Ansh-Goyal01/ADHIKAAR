"use client";

import { Closing } from "@/components/site/closing";
import { Container } from "@/components/site/container";
import { PageHead } from "@/components/site/page-head";
import blind from "@/lib/data/blind-eval.json";
import evaluation from "@/lib/data/rules-eval.json";
import { useT } from "@/lib/i18n";
import { RULE_COUNT, SCHEME_COUNT, UNREAD_COUNT } from "@/lib/site";

export function HowItWorksContent() {
  const t = useT();
  const h = (key: string, params?: Record<string, number>) =>
    t(`marketing.howItWorks.${key}`, params);

  const figures = [
    { value: evaluation.wrong_yes, caption: h("statWrongYes") },
    { value: evaluation.wrong_no, caption: h("statWrongNo") },
    { value: evaluation.checks, caption: h("statChecks") },
  ];

  return (
    <>
      <PageHead title={h("title")} className="max-w-4xl">
        <p>{h("intro")}</p>
      </PageHead>
      <Container className="flex max-w-4xl flex-col gap-16 py-12">
        <section aria-labelledby="pipeline-heading">
          <h2
            id="pipeline-heading"
            className="display border-b-[1.5px] border-foreground pb-2 text-3xl"
          >
            {h("pipelineTitle")}
          </h2>
          <ol>
            {[1, 2, 3, 4, 5].map((n) => (
              <li
                key={n}
                className="grid gap-x-8 gap-y-1 border-b border-border py-5 sm:grid-cols-[17rem_minmax(0,1fr)]"
              >
                <h3 className="text-xl leading-snug font-semibold">
                  {n}. {h(`pipe${n}Title`)}
                </h3>
                <p className="max-w-[58ch] text-lg leading-snug text-muted-foreground">
                  {h(`pipe${n}Body`, { schemeCount: SCHEME_COUNT, ruleCount: RULE_COUNT })}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="measured-heading" className="flex flex-col gap-5">
          <h2
            id="measured-heading"
            className="display border-b-[1.5px] border-foreground pb-2 text-3xl"
          >
            {h("measuredTitle")}
          </h2>
          <p className="max-w-[60ch] text-lg">{h("measuredLead", { people: evaluation.people })}</p>
          <dl className="grid grid-cols-3 divide-x divide-border border-y border-border">
            {figures.map(({ value, caption }) => (
              <div
                key={caption}
                className="flex flex-col-reverse justify-end px-3 py-4 first:pl-0 sm:px-6"
              >
                <dt className="leading-snug text-muted-foreground">{caption}</dt>
                <dd className="display text-5xl">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="max-w-[60ch] text-muted-foreground">{h("measuredNote")}</p>
          <p className="max-w-[60ch] text-lg leading-snug">
            {h("blindBody", {
              people: blind.people,
              schemeCount: blind.schemes,
              right: blind.right,
              warned: blind.warned,
              undecided: blind.undecided,
            })}
          </p>
        </section>

        <section aria-labelledby="limits-heading">
          <h2
            id="limits-heading"
            className="display border-b-[1.5px] border-foreground pb-2 text-3xl"
          >
            {h("limitsTitle")}
          </h2>
          <ul>
            {[
              UNREAD_COUNT > 0 ? "limitUnread" : "limitRead",
              "limitCoverage",
              "limitStates",
              "limitSelfReported",
              "limitLanguages",
            ].map((key) => (
              <li
                key={key}
                className="max-w-[68ch] border-b border-border py-3.5 text-lg leading-snug"
              >
                {h(key, {
                  schemeCount: SCHEME_COUNT,
                  readCount: SCHEME_COUNT - UNREAD_COUNT,
                  unreadCount: UNREAD_COUNT,
                })}
              </li>
            ))}
          </ul>
        </section>

        <Closing text={h("closing")} href="/check" action={t("marketing.home.ctaCheck")} />
      </Container>
    </>
  );
}
