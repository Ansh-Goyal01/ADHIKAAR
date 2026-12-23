"use client";

import * as React from "react";
import { Check, ChevronDown, CircleAlert, ExternalLink } from "lucide-react";
import ReactMarkdown from "react-markdown";

import { NearMissNotice } from "@/components/assess/near-miss-notice";
import { QuestionInput } from "@/components/assess/question";
import { StoneMark } from "@/components/site/stone";
import { Button } from "@/components/ui/button";
import { ReadAloud } from "@/components/ui/read-aloud";
import { shortAmount } from "@/lib/amount";
import { leavesOf } from "@/lib/engine/evaluate";
import { type FactRow, factRows } from "@/lib/engine/facts";
import { type T, useLanguage, useRuleText, useT } from "@/lib/i18n";
import { getScheme } from "@/lib/schemes";
import type { ConfirmationStep, SchemeResult, UserProfile } from "@/lib/types";
import { useFactWords, useFields } from "@/lib/use-facts";
import { useBenefit, useSchemeName } from "@/lib/use-scheme-name";
import { cn } from "@/lib/utils";
import type { AnswerValue, Answers } from "@/lib/wizard";

/** Answers a question from inside the results; undefined where results are
 * read-only (family report, another person's link). */
export type OnAnswer = (key: string, value: AnswerValue) => void;

export function statusText(result: SchemeResult, t: T): string {
  if (result.verdict === "eligible") return t("report.allMet");
  if (result.verdict === "likely_eligible") {
    const count = result.confirmations.length;
    return count === 1 ? t("report.confirmOne") : t("report.confirmMany", { count });
  }
  return t(result.verdict === "need_more_info" ? "report.undecided" : "report.notFit");
}

/** The full official name, with its usual abbreviation when that adds anything. */
export const officialName = ({ scheme_name, short_name }: SchemeResult) =>
  scheme_name.includes(short_name) ? scheme_name : `${scheme_name} (${short_name})`;

export function SchemeRow({
  result,
  profile,
  answers,
  onAnswer,
  defaultOpen = false,
  badges,
  note,
  packet,
}: {
  result: SchemeResult;
  profile: UserProfile;
  answers?: Answers;
  onAnswer?: OnAnswer;
  defaultOpen?: boolean;
  /** Extra labels beside the status (operator notes). */
  badges?: React.ReactNode;
  /** Something to know before choosing this scheme over another. */
  note?: string | null;
  packet?: React.ReactNode;
}) {
  const t = useT();
  const { lang } = useLanguage();
  const words = useFactWords(profile);
  const ruleText = useRuleText();
  const nameOf = useSchemeName();
  const [open, setOpen] = React.useState(defaultOpen);
  const [packetOpen, setPacketOpen] = React.useState(false);
  const rows = React.useMemo(() => factRows(result.findings, profile), [result.findings, profile]);
  const scheme = getScheme(result.scheme_id);
  const amount = useBenefit()(result.scheme_id);
  // The snippet only repeats the amount when it is this short.
  const snippet =
    amount && (scheme?.benefit_snippet.length ?? 0) < 60 ? "" : scheme?.benefit_snippet;
  const short = shortAmount(scheme?.benefit_value, t);
  const sure = result.verdict === "eligible";
  const bodyId = `scheme-${result.scheme_id}`;

  const spoken = [
    nameOf(result.scheme_id),
    statusText(result, t),
    ...result.confirmations.map((c) => ruleText(c.text).text),
  ].join(". ");

  return (
    <article className="print-avoid-break border-b border-border last:border-b-0">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => setOpen(!open)}
          className="grid w-full grid-cols-[1.375rem_minmax(0,1fr)_auto] items-start gap-x-3 rounded-md py-4 text-left hover:bg-muted sm:grid-cols-[1.5rem_minmax(0,1fr)_auto_auto] sm:gap-x-4"
        >
          <StoneMark cap={scheme?.level} className="mt-0.5 h-7" />
          <span className="flex flex-col gap-0.5">
            <span className="text-xl leading-snug font-semibold">{nameOf(result.scheme_id)}</span>
            {short && <span className="text-lg font-semibold text-primary sm:hidden">{short}</span>}
            <span className="text-base leading-snug font-normal text-muted-foreground" lang="en">
              {officialName(result)}
            </span>
            <span className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 font-semibold",
                  sure ? "text-verdict-yes" : "text-verdict-info",
                )}
              >
                {sure ? (
                  <Check className="size-4.5" strokeWidth={3} aria-hidden="true" />
                ) : (
                  <CircleAlert className="size-4.5" strokeWidth={2.2} aria-hidden="true" />
                )}
                {statusText(result, t)}
              </span>
              {badges}
            </span>
          </span>
          <span className="text-right text-xl font-semibold text-primary max-sm:hidden">
            {short}
          </span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "print-hidden mt-1 size-5 transition-transform duration-150",
              open && "rotate-180",
            )}
          />
          <span className="sr-only">
            {t(scheme?.level === "state" ? "places.state" : "places.central")}
          </span>
        </button>
      </h3>
      {note && (
        <p className="mb-4 rounded-r-md border-l-4 border-wheat bg-verdict-info-soft px-4 py-2.5 leading-snug sm:ml-10">
          {note}
        </p>
      )}

      {open && (
        <div id={bodyId} className="flex flex-col gap-7 pt-1 pb-8 sm:pl-10">
          {(amount || scheme?.site) && (
            <p className="leading-snug">
              {amount && (
                <span className="block text-lg font-semibold" lang={amount.lang}>
                  {amount.text}
                </span>
              )}
              {scheme?.site && (
                <span className="text-muted-foreground">
                  {t("places.formAt", { site: scheme.site })}
                </span>
              )}
            </p>
          )}
          {snippet && (
            <div className="flex items-start justify-between gap-3">
              <p className="max-w-[62ch]" lang="en">
                {snippet}
              </p>
              <ReadAloud text={spoken} />
            </div>
          )}

          {result.confirmations.length > 0 && (
            <ConfirmList result={result} answers={answers} onAnswer={onAnswer} />
          )}

          <FactTable rows={rows} words={words} />
          <Quotes result={result} rows={rows} />

          {lang !== "en" && (
            <p className="text-base text-muted-foreground">{t("report.englishNote")}</p>
          )}

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            {packet && (
              <Button aria-expanded={packetOpen} onClick={() => setPacketOpen(!packetOpen)}>
                {packetOpen ? t("packet.hide") : t("packet.open")}
              </Button>
            )}
            <OutLink href={result.page_url}>{t("card.officialPage")}</OutLink>
          </div>
          {packetOpen && packet}
        </div>
      )}
    </article>
  );
}

export function OutLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 font-medium text-primary underline underline-offset-4"
    >
      {children}
      <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
    </a>
  );
}

/** What the scheme requires, beside what the person said. */
export function FactTable({
  rows,
  words,
}: {
  rows: FactRow[];
  words: ReturnType<typeof useFactWords>;
}) {
  const t = useT();
  if (rows.length === 0) return null;
  return (
    // On a phone each row stacks: the question, then the two answers. Changing
    // `display` drops the built-in table roles in some browsers, so they are
    // spelled out.
    <table role="table" className="w-full border-collapse text-left max-sm:block">
      <caption className="pb-2 text-left text-lg font-semibold max-sm:block">
        {t("report.why")}
      </caption>
      <thead role="rowgroup" className="border-y-[1.5px] border-foreground max-sm:block">
        <tr role="row" className="max-sm:grid max-sm:grid-cols-2">
          <th role="columnheader" scope="col" className="max-sm:sr-only">
            <span className="sr-only">{t("report.why")}</span>
          </th>
          <th role="columnheader" scope="col" className="py-1.5 pr-3 font-medium sm:w-[26%]">
            {t("report.needs")}
          </th>
          <th
            role="columnheader"
            scope="col"
            className="py-1.5 font-medium text-primary sm:w-[24%]"
          >
            {t("report.you")}
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup" className="max-sm:block">
        {rows.map((row) => {
          const { label, needs, you } = words(row);
          return (
            <tr
              key={row.field}
              role="row"
              className="border-b border-border align-top max-sm:grid max-sm:grid-cols-2 max-sm:py-2.5"
            >
              <th
                role="rowheader"
                scope="row"
                className="leading-snug font-normal text-muted-foreground max-sm:col-span-2 sm:py-2.5 sm:pr-3"
              >
                {label}
              </th>
              <td role="cell" className="pr-3 leading-snug font-medium max-sm:pt-1 sm:py-2.5">
                {needs}
              </td>
              <td role="cell" className="ink text-lg leading-snug max-sm:pt-0.5 sm:py-2.5">
                <span className={cn(row.status === "failed" && "border-b-2 border-destructive")}>
                  {you}
                </span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** The clauses behind the table and the confirm list, word for word. */
export function Quotes({ result, rows }: { result: SchemeResult; rows: FactRow[] }) {
  const t = useT();
  const quotes = new Map<string, string>();
  for (const { quote, source_url } of rows.flatMap((r) => r.quotes)) quotes.set(quote, source_url);
  for (const c of result.confirmations) if (c.clause) quotes.set(c.clause, c.source_url);
  if (quotes.size === 0) return null;
  const sources = [...new Set(quotes.values())];
  return (
    <details className="group">
      <summary className="w-fit cursor-pointer font-medium text-primary underline underline-offset-4">
        {t("report.officialWords")}
      </summary>
      <ul lang="en" className="mt-3 flex flex-col gap-2 border-l-4 border-border pl-4">
        {[...quotes.keys()].map((quote) => (
          <li key={quote} className="max-w-[70ch] text-base leading-snug">
            “{quote}”
          </li>
        ))}
      </ul>
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 pl-4">
        {sources.map((url) => (
          <OutLink key={url} href={url}>
            {new URL(url).hostname.replace(/^www\./, "")}
          </OutLink>
        ))}
      </p>
    </details>
  );
}

/** What stands between "likely" and "yes". Anything a question can settle is
 * answered right here, and the result changes at once. */
function ConfirmList({
  result,
  answers,
  onAnswer,
}: {
  result: SchemeResult;
  answers?: Answers;
  onAnswer?: OnAnswer;
}) {
  const t = useT();
  return (
    <section className="rounded-lg border border-verdict-info-border bg-verdict-info-soft px-4 py-4 sm:px-5">
      <h4 className="text-lg font-semibold">{t("report.confirmTitle")}</h4>
      <p className="text-verdict-info">{t("report.confirmLead")}</p>
      <ul className="mt-3 flex flex-col divide-y divide-verdict-info-border">
        {result.confirmations.map((step) => (
          <ConfirmItem key={step.rule_id} {...{ result, step, answers, onAnswer }} />
        ))}
      </ul>
    </section>
  );
}

function ConfirmItem({
  result,
  step,
  answers,
  onAnswer,
}: {
  result: SchemeResult;
  step: ConfirmationStep;
  answers?: Answers;
  onAnswer?: OnAnswer;
}) {
  const fields = useFields();
  const { text, lang } = useRuleText()(step.text);
  const id = React.useId();

  let field;
  if (step.kind === "unanswered" && onAnswer && answers) {
    const rule = result.findings.find((f) => f.rule.id === step.rule_id)?.rule;
    field = (rule ? leavesOf(rule.when) : [])
      .map((leaf) => fields.get(leaf.field))
      .find((f) => f?.type === "yesno" && (answers[f.key] ?? null) === null);
  }
  return (
    <li className="py-3 first:pt-0 last:pb-0">
      {field && onAnswer ? (
        <>
          <p id={id} className="mb-2.5 leading-snug font-medium">
            {field.label}
          </p>
          <QuestionInput
            compact
            field={field}
            value={answers?.[field.key]}
            labelledBy={id}
            onChange={(value) => onAnswer(field.key, value)}
          />
        </>
      ) : (
        <span className="leading-snug" lang={lang}>
          <ReactMarkdown components={{ p: ({ children }) => <>{children}</> }}>
            {text}
          </ReactMarkdown>
        </span>
      )}
    </li>
  );
}

/** A scheme that was ruled out: its name and the answer that did it. */
export function RuledOutRow({ result, profile }: { result: SchemeResult; profile: UserProfile }) {
  const t = useT();
  const words = useFactWords(profile);
  const nameOf = useSchemeName();
  const rows = React.useMemo(() => factRows(result.findings, profile), [result.findings, profile]);
  const failed = rows.filter((r) => r.status === "failed");
  const first = failed[0] ? words(failed[0]) : null;
  return (
    <details className="border-b border-border last:border-b-0">
      <summary className="grid cursor-pointer list-none grid-cols-1 gap-x-6 px-4 py-3 hover:bg-muted sm:grid-cols-[14rem_minmax(0,1fr)] sm:px-5">
        <span className="font-semibold">{nameOf(result.scheme_id)}</span>
        {first && (
          <span className="leading-snug text-muted-foreground">
            {first.label}{" "}
            <span className="text-foreground sm:whitespace-nowrap">{first.needs}</span>
            {" / "}
            <span className="ink sm:whitespace-nowrap">{first.you}</span>
          </span>
        )}
      </summary>
      <div className="flex flex-col gap-5 px-4 pt-2 pb-6 sm:px-5">
        <p className="text-muted-foreground" lang="en">
          {officialName(result)}
        </p>
        {result.near_miss && <NearMissNotice nearMiss={result.near_miss} />}
        <FactTable rows={failed} words={words} />
        <Quotes result={result} rows={failed} />
        <OutLink href={result.page_url}>{t("card.officialPage")}</OutLink>
      </div>
    </details>
  );
}
