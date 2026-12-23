/** Site-wide constants. */

import schemes from "@/lib/data/schemes.json";

export const SITE_NAME = "Adhikaar";

export const SITE_TAGLINE = "Find out which government schemes you can get";

export { GITHUB_URL, MYSCHEME_URL } from "./links.ts";

/** Derived from the generated catalog so copy can never drift from the data.
 * SCHEME_COUNT is what the check decides today: rules written, applicant is a
 * person, still taking applications. Never claim a bigger number for it. */
const live = schemes.filter((s) => s.rule_count > 0 && !s.out_of_scope);

export const SCHEME_COUNT = live.filter((s) => !s.closed).length;
export const CLOSED_COUNT = live.filter((s) => s.closed).length;
export const CATALOG_COUNT = schemes.length;
export const OUT_OF_SCOPE_COUNT = schemes.filter((s) => s.out_of_scope).length;
export const PENDING_COUNT = CATALOG_COUNT - live.length - OUT_OF_SCOPE_COUNT;
export const RULE_COUNT = live
  .filter((s) => !s.closed)
  .reduce((total, s) => total + s.rule_count, 0);

export const DISCLAIMER =
  "Adhikaar explains eligibility using official scheme documents. It is informational only — not legal advice — and final decisions rest with the implementing authorities. Always confirm on the official portal before acting.";
