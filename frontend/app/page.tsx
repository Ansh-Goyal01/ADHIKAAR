"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";

import { QuestionInput } from "@/components/assess/question";
import { Register, useRegister } from "@/components/assess/register";
import { SchemeRow } from "@/components/assess/scheme-row";
import { yearlyValue } from "@/components/assess/value-headline";
import { Container } from "@/components/site/container";
import { Button, ButtonLink } from "@/components/ui/button";
import { DEMO_PROFILES } from "@/lib/demo-profiles";
import { assessProfile } from "@/lib/engine/assess";
import { useT } from "@/lib/i18n";
import { SCHEME_COUNT } from "@/lib/site";
import { rupees, useFields } from "@/lib/use-facts";
import { type AnswerValue, type Answers, STORAGE_KEY, answersToProfile, encodeAnswers } from "@/lib/wizard";

/** The three answers that rule out the most, asked on the front page. */
const FIRST_QUESTIONS = ["age", "gender", "area"] as const;

const DEMOS = DEMO_PROFILES.map((demo) => {
  const report = assessProfile(answersToProfile(demo.answers));
  const fits = report.results.filter(
    (r) => r.verdict === "eligible" || r.verdict === "likely_eligible",
  );
  return { ...demo, ...report, fits, value: yearlyValue(fits).total };
});

export default function LandingPage() {
  const t = useT();
  return (
    <>
      <Hero />

      <section aria-labelledby="sample-heading">
        <Container className="grid grid-cols-1 gap-x-14 gap-y-7 py-16 sm:py-20 lg:grid-cols-[20rem_minmax(0,1fr)]">
          <div className="flex flex-col gap-3">
            <h2 id="sample-heading" className="display text-3xl sm:text-4xl">
              {t("marketing.home.sampleTitle")}
            </h2>
            <p className="text-lg text-muted-foreground">{t("marketing.home.sampleLead")}</p>
          </div>
          <Sample />
        </Container>
      </section>

      <section aria-labelledby="demo-heading" className="border-y-[1.5px] border-foreground">
        <Container className="grid grid-cols-1 gap-x-14 gap-y-7 py-16 sm:py-20 lg:grid-cols-[20rem_minmax(0,1fr)]">
          <div className="flex flex-col gap-3">
            <h2 id="demo-heading" className="display text-3xl sm:text-4xl">
              {t("demo.heading")}
            </h2>
            <p className="text-lg text-muted-foreground">{t("demo.lead")}</p>
          </div>
          <ul className="border-t border-border">
            {DEMOS.map((demo) => (
              <li key={demo.id} className="border-b border-border">
                <Link
                  href={`/results?p=${encodeAnswers(demo.answers)}`}
                  className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 py-5 hover:bg-muted sm:px-3"
                >
                  <span className="ink text-2xl leading-snug">{t(`demo.${demo.id}`)}</span>
                  <span className="text-lg">
                    <span className="font-semibold">
                      {t("marketing.home.demoFits", { count: demo.fits.length })}
                    </span>
                    {demo.value > 0 && (
                      <span className="text-muted-foreground">
                        , {t("results.valueTotal", { amount: rupees(demo.value) })}
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="how-heading">
        <Container className="flex flex-col gap-9 py-16 sm:py-20">
          <h2 id="how-heading" className="display text-3xl sm:text-4xl">
            {t("marketing.home.howTitle")}
          </h2>
          <ol className="grid gap-x-10 gap-y-8 md:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <li key={n} className="flex flex-col gap-1.5 border-t-[1.5px] border-foreground pt-3">
                <h3 className="text-xl font-semibold">
                  {n}. {t(`marketing.home.step${n}Title`)}
                </h3>
                <p className="text-muted-foreground">{t(`marketing.home.step${n}Body`)}</p>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/check" size="lg">
              {t("marketing.home.ctaCheck")}
              <ArrowRight className="size-5" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/how-it-works" size="lg" variant="secondary">
              {t("marketing.home.ctaHow")}
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}

/** The check itself, already started: answer here and watch the list shrink. */
function Hero() {
  const t = useT();
  const router = useRouter();
  const fields = useFields();
  const [answers, setAnswers] = React.useState<Answers>({});
  const register = useRegister(answers);
  const touched = Object.values(answers).some((v) => v !== null);

  const start = () => {
    try {
      if (touched) localStorage.setItem(STORAGE_KEY, encodeAnswers(answers));
    } catch {
      // Without storage the check simply starts from the first question.
    }
    router.push("/check");
  };

  return (
    <section className="border-b-[1.5px] border-foreground bg-ration">
      <Container className="grid grid-cols-1 gap-x-14 gap-y-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_25rem]">
        <div className="flex flex-col gap-7">
          <div className="flex flex-col gap-4">
            <h1 className="display max-w-[20ch] text-[2.75rem] sm:text-6xl">
              {t("marketing.home.heroTitle")}
            </h1>
            <p className="max-w-[56ch] text-lg leading-snug sm:text-xl">
              {t("marketing.home.heroLead", { schemeCount: SCHEME_COUNT })}
            </p>
          </div>

          <form
            className="flex max-w-2xl flex-col gap-5 border-[1.5px] border-foreground bg-background p-5 sm:p-6"
            onSubmit={(e) => {
              e.preventDefault();
              start();
            }}
          >
            {FIRST_QUESTIONS.map((key) => {
              const field = fields.get(key)!;
              return (
                <div key={key} className="flex flex-col gap-2.5">
                  <p id={`first-${key}`} className="text-xl font-semibold">
                    {field.label}
                  </p>
                  <QuestionInput
                    field={
                      // Three boxes are enough here; the rest wait in the full check.
                      key === "gender" ? { ...field, options: field.options?.slice(0, 3) } : field
                    }
                    value={answers[key]}
                    labelledBy={`first-${key}`}
                    onChange={(value: AnswerValue) =>
                      setAnswers((prev) => ({ ...prev, [key]: value }))
                    }
                    inline
                  />
                </div>
              );
            })}
            {touched && (
              <p role="status" className="border-t border-border pt-4 text-lg">
                <strong className="font-bold">
                  {t("check.openCount", { count: register.open + register.fit })}
                </strong>
                , {t("check.outCount", { count: register.out })}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <Button type="submit" size="lg">
                {touched ? t("common.continue") : t("marketing.home.ctaCheck")}
                <ArrowRight className="size-5" aria-hidden="true" />
              </Button>
              <ul className="flex flex-wrap gap-x-4 text-muted-foreground">
                {t("marketing.home.heroNote")
                  .split(" · ")
                  .map((note) => (
                    <li key={note}>{note}</li>
                  ))}
              </ul>
            </div>
          </form>
        </div>

        <div className="lg:pt-3">
          <h2 className="border-b-[1.5px] border-foreground pb-2 text-xl font-semibold">
            {t("check.register", { count: register.entries.length })}
          </h2>
          <Register entries={register.entries} className="pt-3" />
          <p className="mt-4 border-t-[1.5px] border-foreground pt-3 text-lg">
            {t("check.registerLead")}
          </p>
        </div>
      </Container>
    </section>
  );
}

/** A real result for the first sample person, open to read. */
function Sample() {
  const widow = DEMOS[0];
  const result = widow.fits.find((r) => r.scheme_id === "wpup") ?? widow.fits[0];
  return (
    <div className="border-[1.5px] border-foreground">
      <SchemeRow result={result} profile={widow.profile} defaultOpen />
    </div>
  );
}
