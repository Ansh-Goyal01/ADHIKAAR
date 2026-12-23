"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { WallTitle } from "@/components/home/wall-title";
import { shortAmount } from "@/lib/amount";
import { useLanguage, useT } from "@/lib/i18n";
import type { BenefitValue } from "@/lib/schemes";
import { useSchemeName } from "@/lib/use-scheme-name";
import { cn } from "@/lib/utils";

export interface WallPerson {
  /** marketing.home.<key> */
  labelKey: string;
  /** Scheme ids that fit this person, from the rules engine. */
  fits: string[];
  href: string;
}

/** Wall paint has no room for brackets: "Village house", not "(PMAY)". */
const plain = (name: string) => name.replace(/ *\(.*?\)/, "");

/** A panchayat wall with the government's schemes painted on it, and a tick
 * beside each one that fits the chosen person. */
export function Wall({
  people,
  rows,
}: {
  people: WallPerson[];
  rows: { id: string; value: BenefitValue | null }[];
}) {
  const t = useT();
  const { lang } = useLanguage();
  const nameOf = useSchemeName();
  const [chosen, setChosen] = React.useState(0);
  const person = people[chosen];

  return (
    <div className="wall">
      <div
        role="group"
        aria-label={t("marketing.home.showFor")}
        className="wall-pick flex w-fit max-w-full flex-wrap items-center gap-1 rounded-lg bg-card p-1.5 shadow-card"
      >
        <span className="px-2.5 text-base text-muted-foreground max-sm:hidden" aria-hidden="true">
          {t("marketing.home.showFor")}
        </span>
        {people.map(({ labelKey }, i) => (
          <button
            key={labelKey}
            type="button"
            aria-pressed={i === chosen}
            onClick={() => setChosen(i)}
            className="min-h-10 rounded-md px-3.5 text-[1.0625rem] font-medium hover:bg-muted aria-pressed:bg-foreground aria-pressed:text-background"
          >
            {t(`marketing.home.${labelKey}`)}
          </button>
        ))}
      </div>

      <div className="wall-face">
        <div className="wall-list">
          <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1 border-b-[0.1875rem] border-primary pb-2 text-primary">
            <h2 className="wall-title">
              {lang === "en" ? (
                <>
                  <WallTitle className="h-[1.02em] w-auto" />
                  <span className="sr-only">{t("marketing.home.wallTitle")}</span>
                </>
              ) : (
                t("marketing.home.wallTitle")
              )}
            </h2>
            <Link
              href={person.href}
              className="inline-flex items-center gap-1.5 font-semibold underline underline-offset-4"
            >
              {t("marketing.home.demoFits", { count: person.fits.length })}
              <ArrowRight className="size-[1em]" aria-hidden="true" />
            </Link>
          </div>
          <ul aria-live="polite" className="wall-rows">
            {rows.map(({ id, value }) => {
              const fits = person.fits.includes(id);
              return (
                <li key={id} className={cn("wall-row", !fits && "wall-row-out")}>
                  <svg
                    viewBox="0 0 30 26"
                    data-on={fits}
                    aria-hidden="true"
                    className="tick wall-tick"
                  >
                    <path
                      d="M3 14.5l8 8.5L27 3"
                      fill="none"
                      stroke="var(--color-primary)"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>
                    {plain(nameOf(id))}
                    <span className="sr-only">
                      {" "}
                      ({t(fits ? "check.stateFit" : "report.notFit")})
                    </span>
                  </span>
                  <span className="text-right">{shortAmount(value, t)}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* eslint-disable @next/next/no-img-element -- small static art, already sized */}
      <img src="/art/shade.webp" alt="" loading="lazy" className="wall-shade" />
      <img src="/art/bicycle.svg" alt="" className="wall-bicycle" />
      <img src="/art/tree.webp" alt="" loading="lazy" className="wall-tree" />
      <img src="/art/women.webp" alt="" className="wall-women" />
      {/* eslint-enable @next/next/no-img-element */}
    </div>
  );
}
