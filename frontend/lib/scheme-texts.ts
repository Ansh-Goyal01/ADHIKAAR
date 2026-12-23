/** Full official text and clauses per scheme. Import only from server
 *  components: at over 400 KB it must never reach a visitor's phone. */

import "server-only";

import data from "./data/scheme-texts.json";

export type SectionKey =
  | "details"
  | "benefits"
  | "eligibility"
  | "exclusions"
  | "application"
  | "documents";

export interface SchemeText {
  sections: Partial<Record<SectionKey, string>>;
  rules: { id: string; kind: "require" | "exclude"; clause: string; source_url: string }[];
  references: { title: string; url: string }[];
}

export const SCHEME_TEXTS = data as Record<string, SchemeText>;
