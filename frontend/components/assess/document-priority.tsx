"use client";

import { useT } from "@/lib/i18n";
import { type DocumentsHave, rankMissingDocuments } from "@/lib/packet";
import type { SchemeResult } from "@/lib/types";
import { useSchemeName } from "@/lib/use-scheme-name";

/** Which missing document to get first, ranked by how many of the person's
 * schemes ask for it. Built only from the official documents lists. */
export function DocumentPriority({
  results,
  have,
  onToggle,
}: {
  results: SchemeResult[];
  have: DocumentsHave;
  onToggle: (key: string) => void;
}) {
  const t = useT();
  const nameOf = useSchemeName();
  const ranked = rankMissingDocuments(results, have);
  const withoutList = results.filter(
    (r) => !r.document_items.some((item) => item.kind === "item"),
  ).length;
  if (ranked.length === 0 && withoutList === 0) return null;

  return (
    <section aria-labelledby="documents-first" className="flex flex-col gap-4">
      <div>
        <h2 id="documents-first" className="display text-2xl sm:text-3xl">
          {t("packet.priorityTitle")}
        </h2>
        <p className="text-lg text-muted-foreground">{t("packet.priorityLead")}</p>
      </div>
      {ranked.length === 0 ? (
        <p className="border-y border-border py-3">{t("packet.priorityAllInHand")}</p>
      ) : (
        <ol className="border-t-[1.5px] border-foreground">
          {ranked.map((entry, i) => (
            <li
              key={entry.key}
              className="grid grid-cols-[1.75rem_minmax(0,1fr)_auto] gap-x-2 border-b border-border py-3"
            >
              <span className="text-lg font-semibold">{i + 1}.</span>
              <div>
                <p className="text-lg leading-snug font-semibold">
                  {t("packet.priorityItem", {
                    document: t(`docGuides.${entry.key}.name`),
                    count: entry.schemeIds.length,
                    total: results.length,
                  })}
                </p>
                <p className="leading-snug">{entry.schemeIds.map(nameOf).join(", ")}</p>
                <p className="leading-snug text-muted-foreground">
                  {t(`docGuides.${entry.key}.where`)}
                </p>
              </div>
              <label className="print-hidden flex cursor-pointer items-start gap-2 self-start font-medium">
                <input
                  type="checkbox"
                  checked={Boolean(have[`doc:${entry.key}`])}
                  onChange={() => onToggle(`doc:${entry.key}`)}
                  className="mt-0.5 size-5 accent-primary"
                />
                {t("packet.haveIt")}
              </label>
            </li>
          ))}
        </ol>
      )}
      {withoutList > 0 && (
        <p className="text-muted-foreground">{t("packet.priorityUnlisted", { count: withoutList })}</p>
      )}
    </section>
  );
}
