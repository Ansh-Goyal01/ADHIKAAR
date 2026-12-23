"use client";

import * as React from "react";

import { ENGINE_SCHEMES } from "@/lib/engine/assess";
import { evaluateScheme, isOutOfState } from "@/lib/engine/evaluate";
import { useT } from "@/lib/i18n";
import { useSchemeName } from "@/lib/use-scheme-name";
import { cn } from "@/lib/utils";
import { type Answers, answersToProfile } from "@/lib/wizard";

export type RegisterState = "open" | "fit" | "out";

const OPEN_SCHEMES = ENGINE_SCHEMES.filter((s) => !s.availability);

export interface RegisterEntry {
  id: string;
  state: RegisterState;
}

/** Where every scheme stands for these answers. */
export function registerOf(answers: Answers): RegisterEntry[] {
  const profile = answersToProfile(answers);
  return OPEN_SCHEMES.map((scheme) => {
    const result = evaluateScheme(scheme, profile);
    const state: RegisterState =
      result.verdict === "not_eligible" || isOutOfState(result)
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
    return { entries, open: count("open"), fit: count("fit"), out: count("out") };
  }, [answers]);
}

/** Every scheme on one sheet: struck out as answers rule it out, ticked when it
 * fits. The order never changes, so the eye can follow what an answer did. */
export function Register({ entries, className }: { entries: RegisterEntry[]; className?: string }) {
  const t = useT();
  const nameOf = useSchemeName();
  const words = {
    open: t("check.stateOpen"),
    fit: t("check.stateFit"),
    out: t("check.stateOut"),
  };
  return (
    <ul className={cn("columns-2 gap-x-5 text-[0.9375rem] leading-[1.3]", className)}>
      {entries.map(({ id, state }) => (
        <li key={id} className="flex break-inside-avoid items-baseline gap-2 py-[0.21rem]">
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
  );
}
