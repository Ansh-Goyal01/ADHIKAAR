import { Home } from "@/components/home/home";
import packets from "@/lib/data/packets.json";
import { DEMO_PROFILES, type DemoProfile } from "@/lib/demo-profiles";
import { assessProfile } from "@/lib/engine/assess";
import { factRows } from "@/lib/engine/facts";
import { isEntitled, rankMissingDocuments } from "@/lib/packet";
import { planOf } from "@/lib/plan";
import { getScheme } from "@/lib/schemes";
import type { SchemeResult, UserProfile } from "@/lib/types";
import { answersToProfile, encodeAnswers } from "@/lib/wizard";

/** The schemes painted on the wall. Ticks come from the rules engine. */
const ON_THE_WALL = [
  "wpup",
  "pm-kisan",
  "ab-pmjay",
  "pmay-g",
  "pmfby",
  "pmuy",
  "mpss",
  "pmjjby",
  "pmsby",
];
const AT_THE_WALL: [DemoProfile["id"], string][] = [
  ["widow", "personWidow"],
  ["farmer", "personFarmer"],
  ["student", "personStudent"],
];

/** Worked out once, when the site is built: the page itself ships no rules. */
function check(id: DemoProfile["id"]) {
  const { answers } = DEMO_PROFILES.find((demo) => demo.id === id)!;
  const { profile, results } = assessProfile(answersToProfile(answers));
  return { answers, profile, fits: results.filter((r) => isEntitled(r.verdict)) };
}

export default function HomePage() {
  const people = AT_THE_WALL.map(([id, labelKey]) => {
    const { answers, fits } = check(id);
    return {
      labelKey,
      fits: fits.map((r) => r.scheme_id),
      href: `/results?p=${encodeAnswers(answers)}`,
    };
  });

  const widow = check("widow");
  const fits = widow.fits.map((result) => ({
    ...result,
    ...(packets as unknown as Record<string, Partial<SchemeResult>>)[result.scheme_id],
  }));
  const pension = widow.fits.find((r) => r.scheme_id === "wpup")!;
  const shown: (keyof UserProfile)[] = ["marital_status", "age", "annual_family_income_inr"];
  const papers = rankMissingDocuments(fits, {});
  const { stops } = planOf(fits, papers, (id) => getScheme(id)?.place);

  return (
    <Home
      people={people}
      rows={ON_THE_WALL.map((id) => ({ id, value: getScheme(id)?.benefit_value ?? null }))}
      sample={{
        profile: widow.profile,
        rules: factRows(pension.findings, widow.profile)
          .filter((row) => shown.includes(row.field))
          .sort((a, b) => shown.indexOf(a.field) - shown.indexOf(b.field)),
        papers: papers.slice(0, 4).map(({ key, schemeIds }) => ({ key, count: schemeIds.length })),
        stops: stops.slice(0, 4).map((stop) => ({
          place: stop.place,
          count: stop.papers.length || stop.schemes.length,
          kind: stop.papers.length ? "papers" : "forms",
        })),
      }}
    />
  );
}
