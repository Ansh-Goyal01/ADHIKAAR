import { ArrowRight } from "lucide-react";

import { ButtonLink } from "@/components/ui/button";

/** The last thing on an information page: one line and the way forward. */
export function Closing({ text, href, action }: { text: string; href: string; action: string }) {
  return (
    <div className="dawn flex flex-wrap items-center justify-between gap-x-8 gap-y-5 rounded-xl px-5 pt-7 sm:px-8">
      <p className="display max-w-[24ch] text-3xl">{text}</p>
      <ButtonLink href={href} size="lg">
        {action}
        <ArrowRight className="size-5" aria-hidden="true" />
      </ButtonLink>
    </div>
  );
}
