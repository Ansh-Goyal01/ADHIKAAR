"use client";

import * as React from "react";

import { useLanguage } from "@/lib/i18n";
import { getScheme } from "@/lib/schemes";

/** What a scheme is, in everyday words: "Widow pension", not "IGNWPS". */
export function useSchemeName(): (id: string) => string {
  const { locale } = useLanguage();
  return React.useCallback(
    (id) => {
      const scheme = getScheme(id);
      return locale.names[id] ?? scheme?.plain_name ?? scheme?.short_name ?? id;
    },
    [locale],
  );
}

/** What a scheme gives, in one line. Only amounts a person has checked. */
export function useBenefit(): (id: string) => { text: string; lang?: "en" } | null {
  const { locale } = useLanguage();
  return React.useCallback(
    (id) => {
      const translated = locale.names[`${id}:benefit`];
      if (translated) return { text: translated };
      const label = getScheme(id)?.benefit_value?.label;
      return label ? { text: label, lang: "en" } : null;
    },
    [locale],
  );
}
