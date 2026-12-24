"use client";

import * as React from "react";

import { ENGINE_SCHEMES } from "@/lib/engine/assess";
import { evaluateScheme, isOutOfState } from "@/lib/engine/evaluate";
import { useT } from "@/lib/i18n";
import { SCHEMES } from "@/lib/schemes";
import { useSchemeName } from "@/lib/use-scheme-name";
import { cn } from "@/lib/utils";
import { type Answers, answersToProfile } from "@/lib/wizard";

export type RegisterState = "open" | "fit" | "out";

/** The schemes a person has read come first. */
const OPEN_SCHEMES = ENGINE_SCHEMES.filter((s) => !s.availability).sort(
  (a, b) => Number(a.unread ?? false) - Number(b.unread ?? false),
);
const STATE_SCHEMES = new Set(SCHEMES.filter((s) => s.state).map((s) => s.scheme_id));

export interface RegisterEntry {
  id: string;
  state: RegisterState;
}

/** Where every scheme stands for these answers. Schemes of another state are
 * left out: they were never meant for this person. */
export function registerOf(answers: Answers): RegisterEntry[] {
  const profile = answersToProfile(answers);
  return OPEN_SCHEMES.flatMap((scheme) => {
    const result = evaluateScheme(scheme, profile);
    if (isOutOfState(result)) return [];
    const state: RegisterState =
      result.verdict === "not_eligible"
        ? "out"
        : result.verdict === "need_more_info"
          ? "open"
          : "fit";
    return { id: scheme.scheme_id, state };
  });
}

export function useRegister(answers: Answers) {
  return React.useMemo(() => {
    const entries = registerOf(answers);
    const count = (state: RegisterState) => entries.filter((e) => e.state === state).length;
    // Before a state is chosen, dozens of old age pensions would only confuse.
    const waiting = answers.state ? [] : entries.filter((e) => STATE_SCHEMES.has(e.id));
    return {
      entries,
      shown: entries.filter((e) => !waiting.includes(e)),
      waiting: waiting.length,
      open: count("open"),
      fit: count("fit"),
      out: count("out"),
    };
  }, [answers]);
}

/** Every scheme on one sheet: struck out as answers rule it out, ticked when it
 * fits. The order never changes, so the eye can follow what an answer did. The
 * sheet scrolls in place: two hundred names would push the rest of the page away. */
export function Register({
  entries,
  labelledBy,
  className,
}: {
  entries: RegisterEntry[];
  labelledBy: string;
  className?: string;
}) {
  const t = useT();
  const nameOf = useSchemeName();
  const words = {
    open: t("check.stateOpen"),
    fit: t("check.stateFit"),
    out: t("check.stateOut"),
  };
  return (
    <div
      role="group"
      tabIndex={0}
      aria-labelledby={labelledBy}
      className={cn(
        "relative max-h-[min(26rem,55vh)] overflow-y-auto overscroll-contain",
        className,
      )}
    >
      <ul className="grid grid-cols-2 gap-x-5 text-[0.9375rem] leading-[1.3]">
        {entries.map(({ id, state }) => (
          <li key={id} className="flex items-baseline gap-2 py-[0.21rem]">
            <span
              aria-hidden="true"
              className={cn(
                "size-2 shrink-0 rounded-full border border-current",
                state === "fit" && "bg-verdict-yes text-verdict-yes",
                state === "out" && "opacity-35",
              )}
            />
            {/* The inner span stays inline, so the pen line follows wrapped text. */}
            <span>
              <span
                data-out={state === "out"}
                className={cn(
                  "strike transition-colors duration-200",
                  state === "fit" && "font-semibold text-verdict-yes",
                  state === "out" && "text-current/50",
                )}
              >
                {nameOf(id)}
              </span>
            </span>
            <span className="sr-only">{words[state]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
