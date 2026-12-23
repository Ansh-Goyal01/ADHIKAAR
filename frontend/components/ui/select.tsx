import * as React from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

function Select({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <div className={cn("relative", className)}>
      <select
        className={cn(
          "h-16 w-full appearance-none rounded-md border-[1.5px] border-input bg-card px-4 pr-11 text-xl ink transition-colors duration-150",
          "aria-invalid:border-destructive",
          "disabled:cursor-not-allowed disabled:opacity-50",
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-foreground"
        aria-hidden="true"
      />
    </div>
  );
}

export { Select };
