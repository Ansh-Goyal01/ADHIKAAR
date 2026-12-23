import * as React from "react";

import { cn } from "@/lib/utils";

function Input({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      className={cn(
        // text-base (16px) prevents iOS auto-zoom; h-11 keeps a 44px touch target
        "h-12 w-full rounded-md border-[1.5px] border-input bg-card px-3.5 text-lg ink placeholder:text-muted-foreground transition-colors duration-150",
        "aria-invalid:border-destructive",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
