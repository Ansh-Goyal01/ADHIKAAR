// Vendored shadcn/ui-style button (simplified: no Slot/asChild).
// Links that look like buttons use <ButtonLink> so navigation stays an anchor.
import * as React from "react";
import Link from "next/link";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors duration-150 ease-soft disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-hover",
        secondary:
          "border border-input bg-card text-foreground hover:bg-muted active:bg-muted",
        // On the picture, where a filled box would hide the sky.
        outline:
          "border-[1.5px] border-foreground text-foreground hover:bg-foreground hover:text-background active:bg-foreground active:text-background",
        ghost: "text-foreground hover:bg-muted active:bg-muted",
      },
      size: {
        default: "min-h-11 px-5 py-1.5 text-base",
        sm: "min-h-9 px-3.5 py-1 text-[0.9375rem]",
        lg: "min-h-13 px-7 py-2 text-lg",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants>) {
  return (
    <button className={cn(buttonVariants({ variant, size, className }))} {...props} />
  );
}

function ButtonLink({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof Link> & VariantProps<typeof buttonVariants>) {
  return (
    <Link className={cn(buttonVariants({ variant, size, className }))} {...props} />
  );
}

export { Button, ButtonLink, buttonVariants };
