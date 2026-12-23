import { cn } from "@/lib/utils";

/* Indian milestones: a painted cap over a white face. The cap says what kind of
   road it is — yellow for national, green for state, orange for village roads —
   so on this site yellow marks a central scheme and green a state one. */

const CAPS = {
  central: "var(--color-wheat)",
  state: "var(--color-verdict-yes)",
  village: "var(--color-village)",
} as const;

/** The small milestone used as the logo and beside each scheme. */
export function StoneMark({
  cap = "village",
  className,
}: {
  cap?: keyof typeof CAPS;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 74 100" aria-hidden="true" className={cn("h-7 w-auto shrink-0", className)}>
      <path
        d="M3 98V40a34 34 0 0 1 68 0v58z"
        fill="var(--color-background)"
        stroke="currentColor"
        strokeWidth="5"
      />
      <path d="M5.5 46v-6a31.5 31.5 0 0 1 63 0v6z" fill={CAPS[cap]} />
    </svg>
  );
}

/** Roughly how wide a word is drawn, in ems. Marks above and below a letter
 * add nothing; vowel signs beside it add a little; Tamil and Malayalam are wide. */
const width = (text: string) =>
  [...text].reduce((sum, letter) => {
    if (/\p{Mn}/u.test(letter)) return sum;
    const wide = /[\u0b80-\u0bff\u0d00-\u0d7f]/.test(letter);
    if (/\p{Mc}/u.test(letter)) return sum + (wide ? 0.62 : 0.36);
    return sum + (letter < "\u0250" ? 0.54 : wide ? 0.98 : 0.68);
  }, 0);

/** A roadside milestone: a place, and how many things to do there. Decorative;
 * the heading beside it says the same in words. */
export function Stone({
  name,
  count,
  unit,
  className,
}: {
  name: string;
  count: number;
  unit: string;
  className?: string;
}) {
  const fit = (text: string, most: number) => Math.min(most, 68 / width(text));
  return (
    <svg viewBox="-39 -123 89 124" aria-hidden="true" className={cn("h-auto w-22", className)}>
      <path
        d="M38 0v-84a38 38 0 0 0-38-38h10a38 38 0 0 1 39 38V0z"
        fill="var(--color-stone-side)"
      />
      <path d="M-38 0v-84a38 38 0 0 1 76 0V0z" fill="var(--color-stone)" />
      <path d="M-38-80v-4a38 38 0 0 1 76 0v4z" fill="var(--color-village)" />
      <g fill="var(--color-foreground)" textAnchor="middle" fontWeight="700">
        <text y="-53" fontSize={fit(name, 20)}>
          {name}
        </text>
        <text y="-21" fontSize="30">
          {count}
        </text>
        <text y="-7" fontSize={fit(unit, 12)} fontWeight="600">
          {unit}
        </text>
      </g>
    </svg>
  );
}
