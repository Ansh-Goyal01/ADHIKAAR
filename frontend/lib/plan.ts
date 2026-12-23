/** Turns a list of schemes into trips: which office to visit, and what for.
 * Pure and import-free, so `node --test` can load it.
 *
 * Where each scheme is applied for comes from data/apply_places.yaml, which
 * keeps the official sentence behind every entry. */

import type { DocumentPriority } from "./packet";
import type { SchemeResult } from "./types";

/** In the order a person would go: papers first, then the forms they open. */
export const PLACES = [
  "tehsil",
  "csc",
  "bank",
  "post",
  "panchayat",
  "hospital",
  "ration",
  "gas",
  "welfare",
  "labour",
  "sainik",
  "school",
  "farm",
  "anganwadi",
  "daycare",
  "office",
] as const;
export type Place = (typeof PLACES)[number];

/** Papers issued at the tehsil (see docGuides.*.where). */
const TEHSIL_PAPERS = [
  "income_certificate",
  "caste_certificate",
  "residence_proof",
  "land_records",
];

export interface Stop {
  place: Place;
  papers: DocumentPriority[];
  schemes: SchemeResult[];
}

export interface Plan {
  stops: Stop[];
  /** Papers that need no trip of their own: Aadhaar, photos, passbook… */
  alsoReady: DocumentPriority[];
}

export function planOf(
  fits: SchemeResult[],
  documents: DocumentPriority[],
  placeOf: (schemeId: string) => Place | null | undefined,
): Plan {
  const stops = PLACES.map((place) => ({
    place,
    papers: place === "tehsil" ? documents.filter((d) => TEHSIL_PAPERS.includes(d.key)) : [],
    // A scheme without a known office is never dropped: a CSC can look it up.
    schemes: fits.filter((r) => (placeOf(r.scheme_id) ?? "csc") === place),
  }));
  return {
    stops: stops.filter((s) => s.papers.length + s.schemes.length > 0),
    alsoReady: documents.filter((d) => !TEHSIL_PAPERS.includes(d.key)),
  };
}

/** Pensions that fit, when taking one of them rules out the others. */
export function pensionChoice(fits: SchemeResult[], isPension: (schemeId: string) => boolean) {
  const pensions = fits.filter((r) => isPension(r.scheme_id));
  const exclusive = pensions.filter((r) =>
    r.findings.some((f) => JSON.stringify(f.rule.when).includes('"receives_other_govt_pension"')),
  );
  return {
    count: pensions.length,
    /** Schemes whose own rules refuse a second pension. */
    exclusive: pensions.length > 1 ? exclusive.map((r) => r.scheme_id) : [],
  };
}

/** places.<key> for the word under a milestone's number. */
export const unitKey = (kind: "papers" | "forms", count: number) =>
  kind === "papers" ? (count === 1 ? "onePaper" : "papers") : count === 1 ? "oneForm" : "forms";
