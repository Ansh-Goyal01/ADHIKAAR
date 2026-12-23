"use client";

import "./home.css";

import { ArrowRight, Check, Info } from "lucide-react";

import { Wall, type WallPerson } from "@/components/home/wall";
import { Container } from "@/components/site/container";
import { Stone } from "@/components/site/stone";
import { ButtonLink } from "@/components/ui/button";
import type { FactRow } from "@/lib/engine/facts";
import { useT } from "@/lib/i18n";
import { type Place, unitKey } from "@/lib/plan";
import type { BenefitValue } from "@/lib/schemes";
import { SCHEME_COUNT } from "@/lib/site";
import type { UserProfile } from "@/lib/types";
import { useFactWords } from "@/lib/use-facts";

export interface HomeProps {
  people: WallPerson[];
  rows: { id: string; value: BenefitValue | null }[];
  /** One person's real result, to show what a result holds. */
  sample: {
    profile: UserProfile;
    rules: FactRow[];
    papers: { key: string; count: number }[];
    stops: { place: Place; count: number; kind: "papers" | "forms" }[];
  };
}

export function Home({ people, rows, sample }: HomeProps) {
  const t = useT();
  return (
    <>
      <section className="hero">
        <Container className="relative">
          <div className="hero-copy pt-9 pb-8 sm:pt-14">
            <h1 className="display hero-title">{t("marketing.home.heroTitle")}</h1>
            <p className="mt-4 max-w-[36ch] text-lg leading-snug sm:max-w-[46ch] sm:text-xl">
              {t("marketing.home.heroLead", { schemeCount: SCHEME_COUNT })}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/check" size="lg">
                {t("marketing.home.ctaFamily")}
                <ArrowRight className="size-5" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="/schemes" size="lg" variant="outline">
                {t("marketing.home.ctaSchemes")}
              </ButtonLink>
            </div>
          </div>
        </Container>
        <picture>
          <source media="(min-width: 1280px)" srcSet="/art/plains.webp" />
          <img src="/art/plains-small.webp" alt="" fetchPriority="high" className="hero-plains" />
        </picture>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/milestone.webp" alt="" loading="lazy" className="hero-milestone" />
        <Wall people={people} rows={rows} />
      </section>

      <WhatYouGet {...sample} />
    </>
  );
}

function WhatYouGet({ profile, rules, papers, stops }: HomeProps["sample"]) {
  const t = useT();
  const words = useFactWords(profile);
  const line =
    "flex items-baseline justify-between gap-4 border-t border-border py-2.5 leading-snug";
  return (
    <section aria-labelledby="what-you-get">
      <Container className="py-12 sm:py-14">
        <h2 id="what-you-get" className="display text-3xl sm:text-[2.375rem]">
          {t("marketing.home.whatTitle")}
        </h2>
        <div className="mt-8 grid gap-y-10 lg:grid-cols-3 lg:divide-x lg:divide-border">
          <Part title={t("marketing.home.ruleTitle")} body={t("marketing.home.ruleBody")}>
            <dl>
              {rules.map((row) => {
                const { label, needs, you } = words(row);
                return (
                  <div key={row.field} className={line}>
                    <dt>
                      <span className="block text-base text-muted-foreground">{label}</span>
                      {needs}
                    </dt>
                    <dd className="ink flex max-w-[60%] items-start gap-1.5">
                      <Check
                        className="mt-0.5 size-4.5 shrink-0"
                        strokeWidth={3}
                        aria-hidden="true"
                      />
                      {you}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </Part>
          <Part title={t("marketing.home.papersTitle")} body={t("marketing.home.papersBody")}>
            <ul>
              {papers.map(({ key, count }) => (
                <li key={key} className={line}>
                  {t(`docGuides.${key}.name`)}
                  <span className="shrink-0 text-muted-foreground">
                    {count === 1
                      ? t("marketing.home.docOne")
                      : t("marketing.home.docMany", { count })}
                  </span>
                </li>
              ))}
            </ul>
          </Part>
          <Part title={t("marketing.home.placesTitle")} body={t("marketing.home.placesBody")}>
            <div className="border-b-[1.75rem] border-road shadow-[inset_0_-0.25rem_#cdb98d]">
              <ol className="grid grid-cols-4 gap-2 pr-1">
                {stops.map(({ place, count, kind }) => (
                  <li key={place} className="flex items-end">
                    <Stone
                      name={t(`places.${place}.short`)}
                      count={count}
                      unit={t(`places.${unitKey(kind, count)}`)}
                      className="w-full max-w-24"
                    />
                    <span className="sr-only">
                      {t(`places.${place}.name`)}: {count} {t(`places.${unitKey(kind, count)}`)}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </Part>
        </div>
        <p className="mt-10 flex items-start gap-2.5 border-t border-border pt-4 text-muted-foreground">
          <Info className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {t("marketing.home.independent")}
        </p>
      </Container>
    </section>
  );
}

function Part({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col lg:not-first:pl-9 lg:not-last:pr-9">
      <h3 className="display text-2xl">{title}</h3>
      <p className="mt-1.5 mb-5 leading-snug text-muted-foreground">{body}</p>
      <div className="mt-auto lg:mt-0">{children}</div>
    </div>
  );
}
