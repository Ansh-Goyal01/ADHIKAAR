"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { CaseImportButton } from "@/components/assess/case-file";
import { QuestionInput } from "@/components/assess/question";
import { Register, useRegister } from "@/components/assess/register";
import { Container } from "@/components/site/container";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ReadAloud } from "@/components/ui/read-aloud";
import { useToast } from "@/components/ui/toast";
import { DEMO_PROFILES } from "@/lib/demo-profiles";
import { ENGINE_SCHEMES } from "@/lib/engine/assess";
import { openQuestions, questionsFor } from "@/lib/engine/questions";
import {
  clearFamilyMembers,
  encodeFamily,
  householdAnswers,
  loadFamilyMembers,
  saveFamilyMembers,
} from "@/lib/family";
import { useT } from "@/lib/i18n";
import { lifeEventByKey } from "@/lib/life-events";
import { answerText, useFields } from "@/lib/use-facts";
import { useSchemeName } from "@/lib/use-scheme-name";
import { useIsClient } from "@/lib/use-is-client";
import {
  type AnswerValue,
  type Answers,
  type FieldDef,
  STORAGE_KEY,
  answersToProfile,
  decodeAnswers,
  encodeAnswers,
} from "@/lib/wizard";

const isAnswered = (value: AnswerValue | undefined) =>
  value !== null && value !== undefined && value !== "";

/** Saved answers, plus whatever the entry link implies. */
function startingAnswers(): Answers {
  if (typeof window === "undefined") return {};
  let saved: Answers = {};
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    saved = (stored ? decodeAnswers(stored) : null) ?? {};
  } catch {
    // Private mode or blocked storage — start fresh.
  }
  const params = new URLSearchParams(window.location.search);
  // A new family member starts from the household's shared answers only.
  if (params.get("member") === "new") return householdAnswers(saved);
  const life = params.get("life");
  const preset = life ? lifeEventByKey(life)?.answers : undefined;
  return preset ? { ...saved, ...preset } : saved;
}

export default function CheckPage() {
  const isClient = useIsClient();
  const t = useT();
  if (!isClient)
    return (
      <Container className="py-12">
        <p role="status" className="text-muted-foreground">
          {t("wizardChrome.loading")}
        </p>
      </Container>
    );
  return <Check />;
}

function Check() {
  const router = useRouter();
  const t = useT();
  const fields = useFields();
  const nameOf = useSchemeName();
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const [answers, setAnswers] = React.useState<Answers>(startingAnswers);
  const [skipped, setSkipped] = React.useState<ReadonlySet<string>>(new Set());
  const [error, setError] = React.useState<string>();
  const register = useRegister(answers);

  const questions = React.useMemo(() => questionsFor(ENGINE_SCHEMES, answers), [answers]);
  const nextOpen = (from: Answers, passed: ReadonlySet<string>) =>
    questionsFor(ENGINE_SCHEMES, from).find((q) => !isAnswered(from[q.key]) && !passed.has(q.key))
      ?.key ?? null;

  // null: every useful question is answered or skipped.
  const [current, setCurrent] = React.useState<string | null>(() => {
    const wanted = new URLSearchParams(window.location.search).get("q");
    if (wanted && questionsFor(ENGINE_SCHEMES, answers).some((q) => q.key === wanted)) return wanted;
    return nextOpen(answers, new Set());
  });
  const field = current ? (fields.get(current) ?? null) : null;
  const index = questions.findIndex((q) => q.key === current);
  const left = questions.filter((q) => !isAnswered(answers[q.key]) && !skipped.has(q.key)).length;

  // Autosave as the person answers: losing answers is the one unforgivable bug.
  React.useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, encodeAnswers(answers));
    } catch {
      // Storage unavailable; save-and-resume codes still work.
    }
  }, [answers]);

  // Starting an ordinary check ends an abandoned family run.
  React.useEffect(() => {
    if (new URLSearchParams(window.location.search).get("member") !== "new") clearFamilyMembers();
  }, []);

  const show = (key: string | null) => {
    setError(undefined);
    setCurrent(key);
    window.scrollTo({ top: 0 });
    // So screen readers announce the new question.
    requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }));
  };

  /** The question after this one that still needs an answer. */
  const advance = (from: Answers, passed: ReadonlySet<string>) => {
    const list = questionsFor(ENGINE_SCHEMES, from);
    const at = list.findIndex((q) => q.key === current);
    const waiting = (q: FieldDef) => !isAnswered(from[q.key]) && !passed.has(q.key);
    show((list.slice(at + 1).find(waiting) ?? list.find(waiting))?.key ?? null);
  };

  const answer = (value: AnswerValue) => {
    if (!field) return;
    setError(undefined);
    setAnswers((prev) => ({ ...prev, [field.key]: value }));
  };

  const goOn = () => {
    if (!field) return;
    const value = answers[field.key];
    if (typeof value === "number") {
      const tooLow = field.min !== undefined && value < field.min;
      const tooHigh = field.max !== undefined && value > field.max;
      if (tooLow || tooHigh) {
        setError(t("wizardChrome.numberRange", { min: field.min ?? 0, max: field.max ?? 0 }));
        return;
      }
    } else if (!isAnswered(value)) {
      setError(field.type === "number" ? t("wizardChrome.fillRequired") : t("wizardChrome.chooseAnswer"));
      return;
    }
    advance(answers, skipped);
  };

  // A single tap moves on, after a beat so the tick is seen being made.
  const latest = React.useRef(answers);
  React.useEffect(() => {
    latest.current = answers;
  }, [answers]);
  const onTap = () => window.setTimeout(() => advance(latest.current, skipped), 260);

  const skip = () => {
    if (!field) return;
    const passed = new Set(skipped).add(field.key);
    const cleared = { ...answers, [field.key]: null };
    setSkipped(passed);
    setAnswers(cleared);
    advance(cleared, passed);
  };

  const finish = () => {
    const members = loadFamilyMembers();
    if (members.length > 0) {
      const all = [...members, answers];
      saveFamilyMembers(all);
      router.push(`/results?f=${encodeFamily(all)}`);
      return;
    }
    router.push(`/results?p=${encodeAnswers(answers)}`);
  };

  const startOver = () => {
    setAnswers({});
    setSkipped(new Set());
    show("age");
  };

  const decides = React.useMemo(
    () => openQuestions(ENGINE_SCHEMES, answersToProfile({ ...answers, [current ?? ""]: null })),
    [answers, current],
  );
  const names = (current ? (decides.get(current) ?? []) : []).map(nameOf);
  const answeredList = questions.filter((q) => isAnswered(answers[q.key]));
  const canSkip = field && field.type !== "yesno" && field.type !== "radio" && field.key !== "age";

  const nav = (
    <>
      {index > 0 && (
        <Button
          variant="secondary"
          size="icon"
          aria-label={t("common.back")}
          onClick={() => show(questions[index - 1].key)}
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
        </Button>
      )}
      <Button onClick={goOn} className="max-lg:flex-1">
        {t("common.continue")}
        <ArrowRight className="size-5" aria-hidden="true" />
      </Button>
      {canSkip && (
        <Button variant="ghost" onClick={skip}>
          {t("check.skip")}
        </Button>
      )}
      {left > 0 && register.fit > 0 && (
        <Button variant="ghost" onClick={finish} className="text-primary underline underline-offset-4 max-lg:hidden lg:ml-auto">
          {t("check.seeNow")}
        </Button>
      )}
    </>
  );

  return (
    <>
      <Progress {...register} total={register.entries.length} left={left} />
      <Container className="grid grid-cols-1 gap-x-14 gap-y-12 pt-8 pb-32 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_23rem] lg:pb-16">
        <div className="flex max-w-2xl flex-col gap-12">
          {field ? (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <div className="flex items-start justify-between gap-3">
                  <h1
                    ref={headingRef}
                    id="question"
                    tabIndex={-1}
                    className="display text-[1.75rem] outline-none sm:text-[2.375rem]"
                  >
                    {field.label}
                  </h1>
                  <ReadAloud
                    text={[field.label, field.help, ...(field.options ?? []).map((o) => o.label)]
                      .filter(Boolean)
                      .join(". ")}
                  />
                </div>
                {(field.help || field.whyWeAsk) && (
                  <p className="max-w-[60ch] text-lg leading-snug text-muted-foreground">
                    {field.help ?? field.whyWeAsk}
                  </p>
                )}
              </div>

              <QuestionInput
                field={field}
                value={answers[field.key]}
                onChange={answer}
                onTap={onTap}
                onEnter={goOn}
                labelledBy="question"
                error={error}
              />

              {names.length > 0 && !field.core && (
                <p className="text-base text-muted-foreground">
                  {names.length > 4
                    ? t("check.decidesMore", {
                        schemes: names.slice(0, 3).join(", "),
                        count: names.length - 3,
                      })
                    : t("check.decides", { schemes: names.join(", ") })}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5 max-lg:hidden">
                {nav}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-start gap-5">
              <h1 ref={headingRef} tabIndex={-1} className="display text-4xl outline-none sm:text-5xl">
                {t("check.done")}
              </h1>
              <p className="text-lg text-muted-foreground">{t("check.doneLead")}</p>
              <Button size="lg" onClick={finish}>
                {t("check.seeResults")}
                <ArrowRight className="size-5" aria-hidden="true" />
              </Button>
            </div>
          )}

          {answeredList.length > 0 && (
            <section aria-labelledby="answers-heading">
              <div className="flex items-baseline justify-between gap-4 border-b-[1.5px] border-foreground pb-1.5">
                <h2 id="answers-heading" className="text-lg font-semibold">
                  {t("check.yourAnswers")}
                </h2>
                <button
                  type="button"
                  onClick={startOver}
                  className="text-base font-medium text-primary underline underline-offset-4"
                >
                  {t("check.startOver")}
                </button>
              </div>
              <ul>
                {answeredList.map((q) => {
                  const f = fields.get(q.key) ?? q;
                  return (
                    <li key={q.key} className="border-b border-border">
                      <button
                        type="button"
                        onClick={() => show(q.key)}
                        aria-current={q.key === current ? "step" : undefined}
                        className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-baseline gap-5 py-2.5 text-left hover:bg-muted aria-[current=step]:bg-accent-soft"
                      >
                        <span className="leading-snug text-muted-foreground">{f.label}</span>
                        <span className="ink max-w-[16rem] text-right text-lg leading-snug">
                          {answerText(f, answers[q.key], t)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {answeredList.length === 0 && <OtherWays onAnswers={(a) => { setAnswers(a); setCurrent(nextOpen(a, new Set())); }} />}
        </div>

        <aside className="rounded-xl bg-muted px-5 py-5 lg:sticky lg:top-22 lg:self-start">
          <h2 id="register" className="border-b-[1.5px] border-foreground pb-1.5 text-lg font-semibold">
            {t("check.register", { count: register.shown.length })}
          </h2>
          <Register entries={register.shown} labelledBy="register" className="mt-3" />
          {register.waiting > 0 && (
            <p className="mt-3 text-base">
              {t("check.registerStates", { count: register.waiting })}
            </p>
          )}
          <p className="mt-4 text-base text-muted-foreground">{t("check.private")}</p>
          <SaveCode answers={answers} />
        </aside>
      </Container>

      {/* On a phone the way forward stays under the thumb. */}
      {field && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2.5 border-t border-border bg-background px-4 py-3 lg:hidden">
          {nav}
        </div>
      )}
    </>
  );
}

/** Where every scheme stands, as one bar: fits, still possible, ruled out. */
function Progress({
  fit,
  open,
  out,
  total,
  left,
}: {
  fit: number;
  open: number;
  out: number;
  total: number;
  left: number;
}) {
  const t = useT();
  const width = (n: number) => ({ width: `${(100 * n) / total}%` });
  return (
    <div className="dawn dawn-low print-hidden">
      <Container className="flex flex-col gap-2 pt-2">
        <p role="status" className="flex flex-wrap gap-x-5 text-base font-medium">
          <span className="font-bold">{t("check.fitCount", { count: fit })}</span>
          <span>{t("check.openCount", { count: open })}</span>
          <span className="max-sm:hidden">{t("check.outCount", { count: out })}</span>
          {left > 0 && (
            <span className="ml-auto max-sm:hidden">{t("check.left", { count: left })}</span>
          )}
        </p>
        <div aria-hidden="true" className="flex h-2.5 overflow-hidden rounded-full bg-background">
          <span className="bg-verdict-yes transition-[width] duration-300 ease-soft" style={width(fit)} />
          <span className="transition-[width] duration-300 ease-soft" style={width(open)} />
          <span className="bg-stone-side transition-[width] duration-300 ease-soft" style={width(out)} />
        </div>
      </Container>
    </div>
  );
}

function OtherWays({ onAnswers }: { onAnswers: (answers: Answers) => void }) {
  const t = useT();
  const toast = useToast();
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string>();
  return (
    <section className="flex flex-col gap-5 border-t border-border pt-5">
      <h2 className="text-lg font-semibold">{t("check.otherWays")}</h2>
      <div className="flex flex-col gap-2">
        <p className="text-muted-foreground">{t("demo.lead")}</p>
        <div className="flex flex-wrap gap-2">
          {DEMO_PROFILES.map((demo) => (
            <ButtonLink
              key={demo.id}
              size="sm"
              variant="secondary"
              href={`/results?p=${encodeAnswers(demo.answers)}`}
            >
              {t(`demo.${demo.id}`)}
            </ButtonLink>
          ))}
        </div>
      </div>
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const parsed = decodeAnswers(code.trim());
          if (!parsed) return setError(t("wizardChrome.resumeInvalid"));
          onAnswers(parsed);
          toast(t("wizardChrome.resumeWelcome"));
        }}
      >
        <Field id="resume-code" label={t("wizardChrome.resumeCode")} error={error} className="max-w-xs flex-1">
          <Input value={code} onChange={(e) => setCode(e.target.value)} className="text-base" />
        </Field>
        <Button type="submit" variant="secondary" disabled={!code.trim()}>
          {t("wizardChrome.restore")}
        </Button>
      </form>
      <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
        <span>{t("caseFile.haveFile")}</span>
        <CaseImportButton variant="ghost" />
      </div>
    </section>
  );
}

function SaveCode({ answers }: { answers: Answers }) {
  const t = useT();
  const toast = useToast();
  if (Object.keys(answers).length === 0) return null;
  return (
    <button
      type="button"
      className="mt-2 text-base font-medium text-primary underline underline-offset-4"
      onClick={async () => {
        const code = encodeAnswers(answers);
        try {
          await navigator.clipboard.writeText(code);
          toast(t("wizardChrome.codeCopied"));
        } catch {
          toast(t("wizardChrome.codeIs", { code }));
        }
      }}
    >
      {t("wizardChrome.saveResume")}
    </button>
  );
}
