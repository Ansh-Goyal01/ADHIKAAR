/** Problem reports open a prefilled GitHub issue.
 *
 * There is no server to post to, and that is deliberate: nothing a visitor
 * types leaves their device until they press submit on GitHub themselves. */

import { GITHUB_URL } from "./links.ts";

export const FEEDBACK_CATEGORIES = [
  "wrong_verdict",
  "missing_scheme",
  "translation",
  "documents",
  "other",
] as const;
export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number];

/** Long digit runs and e-mail addresses never belong in a public issue. */
export function redact(text: string): string {
  return text
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[removed]")
    .replace(/(?:\d[\s-]?){8,}/g, "[removed]");
}

export function issueUrl(report: {
  category: FeedbackCategory;
  scheme: string | null;
  message: string;
  lang: string;
}): string {
  const title = `[${report.category}] ${report.scheme ?? "general"}`;
  const body = [
    redact(report.message),
    "",
    `- Kind: ${report.category}`,
    `- Scheme: ${report.scheme ?? "not about one scheme"}`,
    `- Language: ${report.lang}`,
  ].join("\n");
  return `${GITHUB_URL}/issues/new?${new URLSearchParams({ title, body })}`;
}
