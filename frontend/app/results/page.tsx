"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, ChevronDown, Link2, Printer } from "lucide-react";

import { ApplicationPacket } from "@/components/assess/application-packet";
import { OperatorBadge, OperatorChecks, OperatorHandoff } from "@/components/assess/assisted-mode";
import {
  CasePanel,
  WhatChanged,
  clearPendingImport,
  downloadCase,
  readPendingImport,
} from "@/components/assess/case-file";
import { DocumentChecklist } from "@/components/assess/document-checklist";
import { FamilyReport } from "@/components/assess/family-report";
import { FeedbackForm } from "@/components/assess/feedback-form";
import { OfficePlan } from "@/components/assess/office-plan";
import { PacketSheet } from "@/components/assess/packet-sheet";
import { PrintSchemeList } from "@/components/assess/print-scheme-list";
import { useFactList } from "@/components/assess/profile-chips";
import { QuestionInput } from "@/components/assess/question";
import { OutLink, RuledOutRow, SchemeRow } from "@/components/assess/scheme-row";
import { ValueHeadline, Worth } from "@/components/assess/value-headline";
import { WhatIf } from "@/components/assess/what-if";
import { Container } from "@/components/site/container";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { type Annotations, type OperatorAnnotation, withAnnotation } from "@/lib/assisted";
import {
  type CaseFile,
  buildCase,
  clearSavedCase,
  loadSavedCase,
  saveCase,
  snapshotOf,
} from "@/lib/case";
import { ENGINE_SCHEMES, assessProfile } from "@/lib/engine/assess";
import { useWithPackets } from "@/lib/use-packets";
import { openQuestions } from "@/lib/engine/questions";
import { decodeFamily, saveFamilyMembers } from "@/lib/family";
import { useLanguage, useRuleText, useT } from "@/lib/i18n";
import type { DocumentsHave } from "@/lib/packet";
import { pensionChoice } from "@/lib/plan";
import { getScheme } from "@/lib/schemes";
import type { SchemeResult } from "@/lib/types";
import { useFields } from "@/lib/use-facts";
import { useSchemeName } from "@/lib/use-scheme-name";
import { useIsClient } from "@/lib/use-is-client";
import { type VerdictLike, diffSinceLastCheck } from "@/lib/verdict-diff";
import {
  ANSWER_KEYS,
  type AnswerValue,
  type Answers,
  STORAGE_KEY,
  answersToProfile,
  decodeAnswers,
  encodeAnswers,
} from "@/lib/wizard";

const longDate = (date: Date, lang: string) =>
  date.toLocaleDateString(`${lang}-IN`, { day: "numeric", month: "long", year: "numeric" });

/** Answers from the link, falling back to this browser's saved ones. */
function loadAnswers(code: string | null): Answers | null {
  let answers = code ? decodeAnswers(code) : null;
  if (!answers) {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) answers = decodeAnswers(saved);
    } catch {
      // storage unavailable — fall through to the empty state
    }
  }
  return answers && Object.keys(answers).length > 0 ? answers : null;
}

export default function ResultsPage() {
  // Nothing to fetch: the fallback shows only while the page's own code loads.
  return (
    <React.Suspense fallback={<Container className="min-h-dvh py-14" />}>
      <Results />
    </React.Suspense>
  );
}

function Results() {
  const params = useSearchParams();
  const isClient = useIsClient();
  const t = useT();
  const code = params.get("p");
  const family = params.get("f");
  const members = React.useMemo(() => (family ? decodeFamily(family) : null), [family]);
  const answers = React.useMemo(() => (isClient ? loadAnswers(code) : null), [code, isClient]);

  if (!isClient) return <Container className="min-h-dvh py-14" />;
  if (members)
    return (
      <Container className="max-w-4xl py-10 sm:py-14">
        <FamilyReport members={members} />
      </Container>
    );
  if (!answers)
    return (
      <Container className="py-14">
        <EmptyState
          title={t("results.emptyTitle")}
          body={t("results.emptyBody")}
          action={
            <ButtonLink href="/check">
              {t("results.emptyAction")}
              <ArrowRight className="size-5" aria-hidden="true" />
            </ButtonLink>
          }
        />
      </Container>
    );
  // Remount for a different person's link; answering here keeps the page.
  return <Report key={code ?? "saved"} start={answers} />;
}

const entitled = (r: SchemeResult) => r.verdict === "eligible" || r.verdict === "likely_eligible";

function Report({ start }: { start: Answers }) {
  const router = useRouter();
  const toast = useToast();
  const t = useT();
  const { lang } = useLanguage();
  const [answers, setAnswers] = React.useState(start);

  // Everything below is worked out here, in the browser, on every change.
  const { profile, results } = React.useMemo(
    () => assessProfile(answersToProfile(answers)),
    [answers],
  );
  const { results: fits, ready: packetsReady } = useWithPackets(
    React.useMemo(() => results.filter(entitled), [results]),
  );
  const undecided = results.filter((r) => r.verdict === "need_more_info");
  const out = results.filter((r) => r.verdict === "not_eligible" && !r.availability);
  const closed = results.filter((r) => r.availability);
  const pensions = pensionChoice(fits, (id) => getScheme(id)?.category === "pension");
  const facts = useFactList(profile);

  // This report becomes household member 1; the next check starts with only the
  // shared household facts kept.
  const addMember = () => {
    saveFamilyMembers([answers]);
    router.push("/check?member=new");
  };

  const onAnswer = (key: string, value: AnswerValue) => {
    const next = { ...answers, [key]: value };
    setAnswers(next);
    const encoded = encodeAnswers(next);
    // The address always reproduces what is on screen, so it can be shared.
    window.history.replaceState(null, "", `/results?p=${encoded}`);
    try {
      localStorage.setItem(STORAGE_KEY, encoded);
    } catch {
      // The link still carries the answers.
    }
  };

  // Case file: a case imported on /check, or the opt-in saved one, restores
  // ticks and notes; its last verdicts are the baseline for "what changed".
  const [initialCase] = React.useState<CaseFile | null>(
    () => readPendingImport() ?? loadSavedCase(window.localStorage, ANSWER_KEYS),
  );
  const [savedOnDevice, setSavedOnDevice] = React.useState(
    () => loadSavedCase(window.localStorage, ANSWER_KEYS) !== null,
  );
  const [baseline, setBaseline] = React.useState<{ snapshot: VerdictLike[]; since: string } | null>(
    initialCase ? { snapshot: initialCase.snapshot, since: initialCase.updated_at } : null,
  );
  const createdRef = React.useRef<CaseFile | null>(initialCase);
  React.useEffect(() => clearPendingImport(), []);

  // One set of document ticks, shared by the checklist and every packet.
  const [have, setHave] = React.useState<DocumentsHave>(initialCase?.documents_have ?? {});
  const toggleHave = (key: string) => setHave((prev) => ({ ...prev, [key]: !prev[key] }));

  // Assisted mode: an operator's "document seen" notes sit beside a verdict
  // and never feed back into it.
  const [assisted, setAssisted] = React.useState(initialCase?.assisted ?? false);
  const [annotations, setAnnotations] = React.useState<Annotations>(initialCase?.annotations ?? {});
  const annotate = (key: string, change: Partial<OperatorAnnotation>) =>
    setAnnotations((prev) => withAnnotation(prev, key, change));

  // "Print packet" swaps the printed page from the report to one scheme.
  const [printTarget, setPrintTarget] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (!printTarget) return;
    const root = document.documentElement;
    root.dataset.print = "packet";
    const reset = () => {
      delete root.dataset.print;
      setPrintTarget(null);
    };
    window.addEventListener("afterprint", reset, { once: true });
    const frame = window.requestAnimationFrame(() => window.print());
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("afterprint", reset);
      delete root.dataset.print;
    };
  }, [printTarget]);

  const currentCase = () => {
    const snapshot = snapshotOf(results);
    const parts = { lang, answers, snapshot, documents_have: have, annotations, assisted };
    return buildCase(createdRef.current, parts, new Date());
  };

  // Autosave is opt-in, and never in assisted mode: that computer is shared.
  React.useEffect(() => {
    if (!savedOnDevice || assisted) return;
    const snapshot = snapshotOf(results);
    const parts = { lang, answers, snapshot, documents_have: have, annotations, assisted };
    const value = buildCase(createdRef.current, parts, new Date());
    createdRef.current = value;
    saveCase(window.localStorage, value);
  }, [savedOnDevice, assisted, results, answers, lang, have, annotations]);

  const handleSaveChange = (save: boolean) => {
    setSavedOnDevice(save);
    if (!save) clearSavedCase(window.localStorage);
    toast(t(save ? "caseFile.savedToast" : "caseFile.unsavedToast"));
  };

  const handleClear = () => {
    clearSavedCase(window.localStorage);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage unavailable — nothing stored to clear.
    }
    setSavedOnDevice(false);
    setHave({});
    setAnnotations({});
    setBaseline(null);
    createdRef.current = null;
    toast(t("caseFile.clearedToast"));
  };

  const handleImported = (value: CaseFile) => {
    createdRef.current = value;
    setHave(value.documents_have);
    setAnnotations(value.annotations);
    setAssisted(value.assisted);
    setBaseline({ snapshot: value.snapshot, since: value.updated_at });
    setAnswers(value.answers);
    window.history.replaceState(null, "", `/results?p=${encodeAnswers(value.answers)}`);
  };

  const shareUrl = () => `${window.location.origin}/results?p=${encodeAnswers(answers)}`;
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl());
      toast(t("results.linkCopied"));
    } catch {
      toast(t("results.linkCopyFailed"));
    }
  };
  const shareWhatsApp = () => {
    const text = `${t("results.whatsappMessage")}\n${shareUrl()}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  const headline =
    fits.length === 0
      ? t("report.fitNone")
      : fits.length === 1
        ? t("report.fitOne")
        : t("report.fitMany", { count: fits.length });

  return (
    <>
      <div className="report-root">
        <header className="dawn">
          <Container className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5 pt-8 sm:pt-10 print:pt-2">
            <div className="flex max-w-[44rem] flex-col gap-2.5">
              <h1 aria-live="polite" className="display text-[2.375rem] sm:text-[3.25rem]">
                {headline}
              </h1>
              {fits.length > 0 && <p className="text-xl leading-snug">{t("report.planLead")}</p>}
            </div>
            <div className="print-hidden flex flex-wrap gap-2.5">
              <Button onClick={shareWhatsApp}>
                <WhatsAppIcon className="size-5" />
                {t("results.shareWhatsApp")}
              </Button>
              <Button variant="outline" onClick={copyLink}>
                <Link2 className="size-5" aria-hidden="true" />
                {t("results.copyLink")}
              </Button>
              <Button variant="outline" onClick={() => window.print()}>
                <Printer className="size-5" aria-hidden="true" />
                {t("results.print")}
              </Button>
            </div>
          </Container>
        </header>
        {fits.length > 0 && <Worth results={fits} />}

        <Container className="flex flex-col gap-14 pt-8 pb-14 print:gap-5 print:py-3">
          {baseline && (
            <WhatChanged
              diff={diffSinceLastCheck(baseline.snapshot, results)}
              since={longDate(new Date(baseline.since), lang)}
            />
          )}

          <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_16rem]">
            <section
              aria-labelledby="you-said"
              className="rounded-xl bg-muted px-5 py-4 lg:sticky lg:top-22 lg:order-2 lg:self-start print:bg-transparent print:p-0"
            >
              <h2 id="you-said" className="text-lg font-semibold">
                {t("report.youSaid")}
              </h2>
              <ul className="ink mt-1.5 flex flex-wrap gap-x-4 gap-y-0.5 leading-snug lg:flex-col lg:gap-y-1.5">
                {facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
              <Link
                href="/check?q=age"
                className="print-hidden mt-3 inline-block font-semibold text-primary underline underline-offset-4"
              >
                {t("results.changeAnswers")}
              </Link>
            </section>
            {fits.length > 0 && (
              <section aria-label={headline} className="min-w-0">
                <OfficePlan
                  fits={fits}
                  papersReady={packetsReady}
                  inCity={profile.area === "urban"}
                  have={have}
                  onToggle={toggleHave}
                  renderScheme={(result) => (
                    <SchemeRow
                      result={result}
                      profile={profile}
                      answers={answers}
                      onAnswer={onAnswer}
                      note={
                        pensions.exclusive.includes(result.scheme_id)
                          ? t("places.onePension", { count: pensions.count })
                          : null
                      }
                      badges={<OperatorBadge result={result} annotations={annotations} />}
                      packet={
                        packetsReady && (
                          <ApplicationPacket
                            result={result}
                            profile={profile}
                            have={have}
                            onToggle={toggleHave}
                            onPrint={() => setPrintTarget(result.scheme_id)}
                            extra={
                              assisted && (
                                <OperatorChecks
                                  result={result}
                                  annotations={annotations}
                                  onAnnotate={annotate}
                                />
                              )
                            }
                          />
                        )
                      }
                    />
                  )}
                />
                <PrintSchemeList results={fits} profile={profile} />
              </section>
            )}
          </div>

          {undecided.length > 0 && (
            <Undecided results={undecided} answers={answers} onAnswer={onAnswer} />
          )}

          {profile.is_student !== true && (
            <div className="print-hidden flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-border py-4">
              <p className="min-w-0 flex-1 basis-72 text-lg leading-snug">
                {t("report.studentNudge")}
              </p>
              <Button variant="secondary" onClick={addMember}>
                {t("report.studentNudgeAction")}
              </Button>
            </div>
          )}

          {out.length > 0 && (
            <RuledOut title={t("report.notFit")} lead={t("report.notFitLead")} count={out.length}>
              {[...out]
                .sort((a, b) => Number(!!b.near_miss) - Number(!!a.near_miss))
                .map((result) => (
                  <RuledOutRow key={result.scheme_id} result={result} profile={profile} />
                ))}
            </RuledOut>
          )}

          {closed.length > 0 && (
            <RuledOut
              title={t("report.closed")}
              lead={t("report.closedLead")}
              count={closed.length}
            >
              {closed.map((result) => (
                <ClosedRow key={result.scheme_id} result={result} />
              ))}
            </RuledOut>
          )}

          <section aria-labelledby="more" className="print-hidden flex flex-col">
            <h2 id="more" className="display border-b-[1.5px] border-foreground pb-2 text-2xl">
              {t("report.moreTools")}
            </h2>
            {packetsReady && (
              <Tool title={t("results.checklistTitle")}>
                <DocumentChecklist results={fits} have={have} onToggle={toggleHave} />
              </Tool>
            )}
            <Tool title={t("whatIf.title")}>
              <WhatIf profile={profile} baseline={results} />
            </Tool>
            {fits.length > 0 && (
              <Tool title={t("results.valueTitle")}>
                <ValueHeadline results={fits} />
              </Tool>
            )}
            <Tool title={t("family.addMember")}>
              <p className="max-w-[60ch] text-muted-foreground">{t("family.addMemberHelp")}</p>
              <Button variant="secondary" className="mt-3" onClick={addMember}>
                {t("family.addMember")}
              </Button>
            </Tool>
            <Tool title={t("caseFile.title")}>
              <CasePanel
                saved={savedOnDevice}
                assisted={assisted}
                onSaveChange={handleSaveChange}
                onExport={() => downloadCase(currentCase())}
                onClear={handleClear}
                onImported={handleImported}
              />
            </Tool>
            <Tool title={t("assisted.toggle")}>
              <p className="max-w-[60ch] text-muted-foreground">{t("assisted.lead")}</p>
              <Button
                variant={assisted ? "default" : "secondary"}
                className="mt-3"
                aria-pressed={assisted}
                onClick={() => setAssisted((on) => !on)}
              >
                {t(assisted ? "assisted.on" : "assisted.toggle")}
              </Button>
            </Tool>
            <Tool title={t("feedback.title")}>
              <FeedbackForm results={results} lang={lang} />
            </Tool>
          </section>

          <p className="max-w-[80ch] text-base text-muted-foreground">
            {t("report.fitLead")} {t("footer.disclaimer")} {longDate(new Date(), lang)}
          </p>
        </Container>
      </div>
      {packetsReady &&
        fits.map((result) => (
          <PacketSheet
            key={result.scheme_id}
            result={result}
            profile={profile}
            have={have}
            active={printTarget === result.scheme_id}
            handoff={
              assisted && <OperatorHandoff result={result} annotations={annotations} have={have} />
            }
          />
        ))}
    </>
  );
}

/** Questions left open ("not sure", or skipped), each settling some schemes. */
function Undecided({
  results,
  answers,
  onAnswer,
}: {
  results: SchemeResult[];
  answers: Answers;
  onAnswer: (key: string, value: AnswerValue) => void;
}) {
  const t = useT();
  const fields = useFields();
  const nameOf = useSchemeName();
  const [typed, setTyped] = React.useState<Answers>({});
  const ids = new Set(results.map((r) => r.scheme_id));
  const schemes = ENGINE_SCHEMES.filter((s) => ids.has(s.scheme_id));
  const open = openQuestions(schemes, answersToProfile(answers));
  // Most schemes settled per answer first; a long list would never be read.
  const asks = [...open]
    .map(([key, names]) => ({ field: fields.get(key), names }))
    .filter(({ field }) => field && (!field.condition || field.condition(answers)))
    .sort((a, b) => b.names.length - a.names.length)
    .slice(0, 4);

  return (
    <section aria-labelledby="undecided" className="flex flex-col gap-5">
      <div>
        <h2 id="undecided" className="display text-2xl sm:text-3xl">
          {t("report.undecided")} ({results.length})
        </h2>
        <p className="text-lg text-muted-foreground">{t("report.undecidedLead")}</p>
      </div>
      <div className="print-hidden flex flex-col divide-y divide-border border-y border-border">
        {asks.map(({ field, names }) => (
          <div key={field!.key} className="flex flex-col gap-3 py-5">
            <p id={`ask-${field!.key}`} className="text-lg leading-snug font-semibold">
              {field!.label}
            </p>
            <QuestionInput
              field={field!}
              value={typed[field!.key] ?? answers[field!.key]}
              labelledBy={`ask-${field!.key}`}
              onChange={(value) => {
                // A number is applied when it is finished, not digit by digit.
                if (field!.type === "number")
                  setTyped((prev) => ({ ...prev, [field!.key]: value }));
                else onAnswer(field!.key, value);
              }}
              onEnter={() => onAnswer(field!.key, typed[field!.key] ?? null)}
            />
            {field!.type === "number" && (typed[field!.key] ?? null) !== null && (
              <Button className="w-fit" onClick={() => onAnswer(field!.key, typed[field!.key])}>
                {t("common.continue")}
              </Button>
            )}
            <p className="text-muted-foreground">
              {t("check.decides", { schemes: names.map(nameOf).join(", ") })}
            </p>
          </div>
        ))}
      </div>
      <p className="hidden print-block">{results.map((r) => nameOf(r.scheme_id)).join(", ")}</p>
    </section>
  );
}

function RuledOut({
  title,
  lead,
  count,
  children,
}: {
  title: string;
  lead: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <details className="print-hidden group">
      <summary className="flex cursor-pointer list-none items-center gap-4 border-b-[1.5px] border-foreground pb-2">
        <h2 className="display inline text-2xl">
          {title} ({count})
        </h2>
        <span className="ml-auto text-right text-base text-muted-foreground max-sm:hidden">
          {lead}
        </span>
        <ChevronDown
          aria-hidden="true"
          className="size-5 shrink-0 transition-transform duration-150 group-open:rotate-180 max-sm:ml-auto"
        />
      </summary>
      <div>{children}</div>
    </details>
  );
}

function ClosedRow({ result }: { result: SchemeResult }) {
  const t = useT();
  const nameOf = useSchemeName();
  const { availability } = result;
  const note = useRuleText()(availability?.note ?? "");
  if (!availability) return null;
  const instead = ENGINE_SCHEMES.find((s) => s.scheme_id === availability.replaced_by);
  return (
    <div className="grid gap-x-6 gap-y-1 border-b border-border px-4 py-3.5 last:border-b-0 sm:grid-cols-[14rem_minmax(0,1fr)] sm:px-5">
      <p className="font-semibold">{nameOf(result.scheme_id)}</p>
      <div className="flex flex-col items-start gap-1">
        <p lang={note.lang}>{note.text}</p>
        {instead && <p>{t("report.seeInstead", { scheme: nameOf(instead.scheme_id) })}</p>}
        <OutLink href={availability.source_url}>{availability.source_title}</OutLink>
      </div>
    </div>
  );
}

function Tool({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="border-b border-border">
      <summary className="cursor-pointer py-3.5 text-lg font-medium marker:text-primary hover:bg-muted">
        {title}
      </summary>
      <div className="pt-1 pb-7">{children}</div>
    </details>
  );
}
