"use client";

import { ArrowRight } from "lucide-react";

import { Container } from "@/components/site/container";
import { ButtonLink } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { lifeEventByKey } from "@/lib/life-events";
import { getScheme } from "@/lib/schemes";
import { useSchemeName } from "@/lib/use-scheme-name";

export function LifeEventContent({ eventKey }: { eventKey: string }) {
  const t = useT();
  const nameOf = useSchemeName();
  const event = lifeEventByKey(eventKey);
  if (!event) return null; // the server component already 404s unknown keys
  const names = event.schemeIds.filter((id) => getScheme(id)?.closed === false).map(nameOf);

  return (
    <section className="border-b-[1.5px] border-foreground bg-ration">
      <Container className="grid grid-cols-1 gap-x-14 gap-y-10 py-12 sm:py-20 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col items-start gap-5">
          <h1 className="display max-w-[20ch] text-[2.75rem] sm:text-6xl">
            {t(`marketing.lifeEvents.${event.key}Title`)}
          </h1>
          <p className="max-w-[56ch] text-xl leading-snug">
            {t(`marketing.lifeEvents.${event.key}Lead`)}
          </p>
          <ButtonLink href={`/check?life=${event.key}`} size="lg">
            {t("marketing.lifeEvents.startCheck")}
            <ArrowRight className="size-5" aria-hidden="true" />
          </ButtonLink>
          <ul className="flex flex-wrap gap-x-4">
            {t("marketing.lifeEvents.ctaNote")
              .split(" · ")
              .map((note) => (
                <li key={note}>{note}</li>
              ))}
          </ul>
        </div>
        {names.length > 0 && (
          <div>
            <h2 className="border-b-[1.5px] border-foreground pb-2 text-xl font-semibold">
              {t("marketing.lifeEvents.relevantTitle")}
            </h2>
            <ul>
              {names.map((name) => (
                <li key={name} className="border-b border-foreground/30 py-2 text-lg">
                  {name}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Container>
    </section>
  );
}
