import { cn } from "@/lib/utils";

/** Shared page gutter: 1240px of content, 8pt-aligned padding. */
export function Container({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto w-full max-w-[80rem] px-4 sm:px-6 xl:px-5", className)}
      {...props}
    />
  );
}
