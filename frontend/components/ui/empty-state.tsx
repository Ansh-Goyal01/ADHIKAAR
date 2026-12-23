import * as React from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  body?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon: Icon, title, body, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-start gap-3 rounded-xl border border-border bg-muted px-6 py-10 sm:px-10",
        className,
      )}
    >
      {Icon && (
        <Icon className="size-7" aria-hidden="true" />
      )}
      <p className="display text-3xl">{title}</p>
      {body && <p className="max-w-[56ch] text-lg text-muted-foreground">{body}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
