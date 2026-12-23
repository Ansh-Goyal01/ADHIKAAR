"use client";

import { TickBox } from "@/components/ui/tick-box";
import { cn } from "@/lib/utils";

/** One box to tick, with its words. A real checkbox underneath, so keyboards
 * and screen readers work as usual. */
export function TickLabel({
  checked,
  onChange,
  className,
  children,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-3 leading-snug has-focus-visible:outline-3 has-focus-visible:outline-offset-4 has-focus-visible:outline-ring",
        className,
      )}
    >
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <TickBox />
      <span className="pt-0.5">{children}</span>
    </label>
  );
}
