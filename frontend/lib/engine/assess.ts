/** Everything the results page shows about each scheme, worked out locally. */

import engineData from "../data/engine.json";
import packetData from "../data/packets.json";
import type { AssessResponse, ConfirmationStep, SchemeResult, UserProfile, Verdict } from "../types";
import {
  type EngineScheme,
  evaluateScheme,
  findNearMiss,
  isOutOfState,
  leavesOf,
  settleFacts,
} from "./evaluate";

export const ENGINE_SCHEMES = engineData as unknown as EngineScheme[];

type Packet = Pick<
  SchemeResult,
  | "page_url"
  | "references"
  | "documents"
  | "how_to_apply"
  | "document_guide_keys"
  | "application_modes"
  | "document_items"
>;
const PACKETS = packetData as unknown as Record<string, Packet>;

const ORDER: Record<Verdict, number> = {
  // One group: what matters to a reader is how closely a scheme fits them.
  eligible: 0,
  likely_eligible: 0,
  need_more_info: 2,
  not_eligible: 3,
};

/** How many separate facts about this person the scheme turned on. A widow's
 * pension matches six; "anyone over ten" matches one and belongs last. */
const specificity = (result: SchemeResult) =>
  new Set(
    result.findings
      .filter((f) => f.status === "met")
      .flatMap((f) => leavesOf(f.rule.when).map((leaf) => leaf.field)),
  ).size;

export function assessProfile(input: UserProfile): AssessResponse {
  const profile = settleFacts(input);
  const results: SchemeResult[] = [];
  for (const scheme of ENGINE_SCHEMES) {
    const result = evaluateScheme(scheme, profile);
    if (isOutOfState(result)) continue;
    const { verdict, findings } = result;
    const entitled = verdict === "eligible" || verdict === "likely_eligible";
    const packet = PACKETS[scheme.scheme_id];
    const confirmations: ConfirmationStep[] =
      verdict === "likely_eligible" ? result.confirmations : [];
    results.push({
      scheme_id: scheme.scheme_id,
      scheme_name: scheme.name,
      short_name: scheme.short_name,
      verdict,
      findings,
      availability: scheme.availability ?? null,
      missing_info: findings
        .filter((f) => f.status === "unknown" && f.rule.if_unknown !== "confirm")
        .map((f) => f.rule.ask),
      confirmations,
      near_miss: findNearMiss(scheme, result, profile),
      ...packet,
      // Application steps only where there is something to apply for.
      application_modes: entitled ? packet.application_modes : [],
      document_items: entitled ? packet.document_items : [],
    });
  }
  results.sort(
    (a, b) =>
      ORDER[a.verdict] - ORDER[b.verdict] ||
      a.missing_info.length - b.missing_info.length ||
      specificity(b) - specificity(a),
  );
  return { profile, results };
}
