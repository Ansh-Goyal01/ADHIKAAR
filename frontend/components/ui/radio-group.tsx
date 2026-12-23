"use client";

// Native radios and checkboxes, drawn as rows with a box to tick. Keyboard
// and screen-reader behaviour comes from the platform; only the looks are ours.
import * as React from "react";

import type { LucideIcon } from "lucide-react";

import { TickBox } from "@/components/ui/tick-box";
import { cn } from "@/lib/utils";

export interface Option {
  icon?: LucideIcon;
  value: string;
  label: string;
  description?: string;
}

interface ChoiceProps {
  name: string;
  options: Option[];
  selected: string[];
  multiple?: boolean;
  onChange: (value: string) => void;
  /** Called after a tap or click (not arrow keys), so a page may move on. */
  onTap?: () => void;
  describedBy?: string;
  className?: string;
  /** One row of small boxes, wrapping only when the words don't fit. */
  tight?: boolean;
}

/** The boxes alone; the caller supplies the fieldset and legend. */
export function Choices({
  name,
  options,
  selected,
  multiple,
  onChange,
  onTap,
  describedBy,
  className,
  tight,
}: ChoiceProps) {
  const tapped = React.useRef(false);
  return (
    <div
      className={cn(tight ? "flex flex-wrap gap-2 *:grow" : "grid gap-x-3 gap-y-2", className)}
      aria-describedby={describedBy}
    >
      {options.map((option) => (
        <label
          key={option.value}
          onPointerDown={() => {
            tapped.current = true;
          }}
          className={cn(
            "flex min-h-14 cursor-pointer items-center rounded-lg border border-border bg-card py-3",
            tight ? "gap-2.5 px-2.5 sm:gap-3 sm:px-3.5" : "gap-3.5 px-3.5",
            "hover:border-input has-checked:border-primary has-checked:bg-accent-soft",
            "has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
          )}
        >
          <input
            type={multiple ? "checkbox" : "radio"}
            name={name}
            value={option.value}
            checked={selected.includes(option.value)}
            onChange={() => {
              onChange(option.value);
              if (tapped.current) onTap?.();
              tapped.current = false;
            }}
            // Tapping the answer already chosen also moves on.
            onClick={() => {
              if (!multiple && selected.includes(option.value) && tapped.current) {
                tapped.current = false;
                onTap?.();
              }
            }}
            className="peer sr-only"
          />
          <TickBox className="order-3 mt-0 ml-auto" />
          {option.icon && (
            <option.icon
              className="size-7 shrink-0 text-paint"
              strokeWidth={1.6}
              aria-hidden="true"
            />
          )}
          <span className="flex flex-col peer-checked:font-semibold">
            <span className="text-lg leading-snug">{option.label}</span>
            {option.description && (
              <span className="text-base leading-snug text-muted-foreground">
                {option.description}
              </span>
            )}
          </span>
        </label>
      ))}
    </div>
  );
}
