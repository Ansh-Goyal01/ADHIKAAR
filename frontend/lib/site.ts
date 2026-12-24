/** Site-wide constants. */

import counts from "@/lib/data/counts.json";

export const SITE_NAME = "Adhikaar";

export const SITE_TAGLINE = "Find out which government schemes you can get";

export { GITHUB_URL, MYSCHEME_URL } from "./links.ts";

/** Counted by scripts/generate_scheme_data.py, so copy can never drift from the
 * data. SCHEME_COUNT is what the check decides today: rules written, applicant
 * is a person, still taking applications. Never claim a bigger number for it. */
export const SCHEME_COUNT = counts.schemes;
export const CLOSED_COUNT = counts.closed;
export const CATALOG_COUNT = counts.catalog;
export const OUT_OF_SCOPE_COUNT = counts.out_of_scope;
export const RULE_COUNT = counts.rules;
/** Schemes whose rules no person has read yet. */
export const UNREAD_COUNT = counts.unread;

/** Where an AI assistant reaches the same rules. */
export const MCP_URL = "https://adhikaar-frontend.vercel.app/api/mcp";

export const DISCLAIMER =
  "Adhikaar explains eligibility using official scheme documents. It is informational only — not legal advice — and final decisions rest with the implementing authorities. Always confirm on the official portal before acting.";
