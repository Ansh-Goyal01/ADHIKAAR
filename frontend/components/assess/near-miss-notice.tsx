"use client";

import { useT } from "@/lib/i18n";
import type { NearMiss } from "@/lib/types";

/** Shown on a ruled-out scheme that is exactly one answer away. The table
 * below it says which answer. */
export function NearMissNotice({ nearMiss }: { nearMiss: NearMiss }) {
  const t = useT();
  return (
    <p className="border-l-4 border-ration bg-verdict-info-soft px-4 py-3">
      <strong className="font-semibold">{t("nearMiss.title")}</strong>{" "}
      {nearMiss.unlocked_verdict === "eligible"
        ? t("nearMiss.bodyEligible")
        : t("nearMiss.bodyLikely")}
    </p>
  );
}
