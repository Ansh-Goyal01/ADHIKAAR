"use client";

import * as React from "react";

import { useT } from "@/lib/i18n";
import type { DocumentsHave } from "@/lib/packet";
import type { SchemeResult } from "@/lib/types";
import { useSchemeName } from "@/lib/use-scheme-name";
import { DocumentTrackerList } from "./application-packet";

/** Every document the person's schemes ask for, scheme by scheme. A known type
 * (Aadhaar, income certificate…) is one tick shared by all of them. Without a
 * controlling parent the ticks are local and forgotten on leaving. */
export function DocumentChecklist({
  results,
  have,
  onToggle,
}: {
  results: SchemeResult[];
  have?: DocumentsHave;
  onToggle?: (key: string) => void;
}) {
  const t = useT();
  const nameOf = useSchemeName();
  const [localHave, setLocalHave] = React.useState<DocumentsHave>({});
  const toggle =
    onToggle ?? ((key: string) => setLocalHave((prev) => ({ ...prev, [key]: !prev[key] })));
  return (
    <div className="flex flex-col gap-5">
      <p className="max-w-[62ch] text-muted-foreground">{t("results.checklistLead")}</p>
      {results.map((result) => (
        <div key={result.scheme_id} className="print-avoid-break border-t border-border pt-3">
          <h3 className="mb-2 font-semibold">{nameOf(result.scheme_id)}</h3>
          <DocumentTrackerList
            result={result}
            have={have ?? localHave}
            onToggle={toggle}
            showGuides={false}
          />
        </div>
      ))}
    </div>
  );
}
