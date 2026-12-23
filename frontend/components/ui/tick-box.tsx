import { cn } from "@/lib/utils";

/** A box to tick. Follows a checked input before it, or `on`. */
export function TickBox({ on, className }: { on?: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      data-on={on}
      className={cn(
        "tickbox relative mt-0.5 inline-block size-6 shrink-0 rounded-sm border-[1.5px] border-input bg-card",
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        data-on={on === undefined ? undefined : on}
        className="tick absolute -top-px -left-px size-6 overflow-visible"
      >
        <path
          d="M6 12.6 L10.4 17 L18.4 7.4"
          fill="none"
          stroke="#fff"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
