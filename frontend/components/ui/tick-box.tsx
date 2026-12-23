import { cn } from "@/lib/utils";

/** The square on a printed form, ticked in ballpoint. The pen overshoots the
 * box the way a real one does. Follows a checked input before it, or `on`. */
export function TickBox({ on, className }: { on?: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "tickbox relative mt-0.5 inline-block size-5.5 shrink-0 border-[1.5px] border-foreground bg-card",
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        data-on={on === undefined ? undefined : on}
        className="tick absolute -top-1.5 -left-0.5 size-7.5 overflow-visible"
      >
        <path
          d="M4.5 13.2 L9.6 18.6 L21 3.4"
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="3.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
