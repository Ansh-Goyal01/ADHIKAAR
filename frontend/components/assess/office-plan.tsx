"use client";

import * as React from "react";

import { Stone } from "@/components/site/stone";
import { TickLabel } from "@/components/ui/tick-label";
import { useT } from "@/lib/i18n";
import { type DocumentsHave, rankMissingDocuments } from "@/lib/packet";
import { type Place, planOf, unitKey } from "@/lib/plan";
import { getScheme } from "@/lib/schemes";
import type { SchemeResult } from "@/lib/types";
import { useSchemeName } from "@/lib/use-scheme-name";

/** The results as a road: one stop per office, with everything to do there. */
export function OfficePlan({
  fits,
  papersReady,
  inCity,
  have,
  onToggle,
  renderScheme,
}: {
  fits: SchemeResult[];
  /** Document lists arrive a moment after the verdicts. */
  papersReady: boolean;
  inCity: boolean;
  have: DocumentsHave;
  onToggle: (key: string) => void;
  renderScheme: (result: SchemeResult) => React.ReactNode;
}) {
  const t = useT();
  const nameOf = useSchemeName();
  const plan = React.useMemo(
    () =>
      planOf(fits, papersReady ? rankMissingDocuments(fits, {}) : [], (id) => getScheme(id)?.place),
    [fits, papersReady],
  );
  // Nothing is said about papers until their lists are here, but the first
  // stop keeps its place so the page doesn't jump.
  const waiting = !papersReady;
  const wordsFor = (place: Place) => (place === "panchayat" && inCity ? "city" : place);

  return (
    <div className="road relative">
      <ol className="flex flex-col gap-9">
        {waiting && <li aria-hidden="true" className="min-h-64" />}
        {plan.stops.map(({ place, papers, schemes }) => {
          const count = papers.length || schemes.length;
          const unit = t(`places.${unitKey(papers.length ? "papers" : "forms", count)}`);
          const headingId = `stop-${place}`;
          return (
            <li key={place} className="stop">
              <Stone
                name={t(`places.${wordsFor(place)}.short`)}
                count={count}
                unit={unit}
                className="stop-stone"
              />
              <section aria-labelledby={headingId} className="min-w-0">
                <h2
                  id={headingId}
                  className="display border-b-[1.5px] border-foreground pb-1.5 text-2xl sm:text-[1.625rem]"
                >
                  {t(`places.${wordsFor(place)}.name`)}{" "}
                  {place === "tehsil" && (
                    <span className="text-base font-normal tracking-normal text-muted-foreground">
                      {t("places.tehsilNote")}
                    </span>
                  )}
                </h2>
                {papers.length > 0 && (
                  <ul>
                    {papers.map(({ key, schemeIds }) => (
                      <li key={key} className="border-b border-border py-3 last:border-b-0">
                        <TickLabel
                          checked={Boolean(have[`doc:${key}`])}
                          onChange={() => onToggle(`doc:${key}`)}
                        >
                          <span className="block text-lg font-semibold">
                            {t(`docGuides.${key}.name`)}
                          </span>
                          <span className="block text-muted-foreground">
                            {t("places.forSchemes", { schemes: schemeIds.map(nameOf).join(", ") })}
                          </span>
                          <span className="block text-muted-foreground">
                            {t(`docGuides.${key}.time`)}
                          </span>
                        </TickLabel>
                      </li>
                    ))}
                  </ul>
                )}
                {place === "tehsil" && plan.alsoReady.length > 0 && (
                  <div className="mt-2 rounded-lg bg-muted px-4 py-3">
                    <h3 className="font-semibold">{t("places.alsoReady")}</h3>
                    <ul className="mt-2 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                      {plan.alsoReady.map(({ key }) => (
                        <li key={key}>
                          <TickLabel
                            checked={Boolean(have[`doc:${key}`])}
                            onChange={() => onToggle(`doc:${key}`)}
                          >
                            {t(`docGuides.${key}.name`)}
                          </TickLabel>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {schemes.map((result) => (
                  <React.Fragment key={result.scheme_id}>{renderScheme(result)}</React.Fragment>
                ))}
              </section>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
