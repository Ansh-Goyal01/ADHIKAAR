import { Container } from "@/components/site/container";
import { cn } from "@/lib/utils";

/** The top of an information page: title and first words over the fields. */
export function PageHead({
  title,
  className,
  children,
}: {
  title: string;
  /** Matches the width of the text below. */
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <header className="dawn">
      <Container className={cn("flex flex-col gap-4 pt-10 sm:pt-14", className)}>
        <h1 className="display max-w-[24ch] text-4xl sm:text-[3.25rem]">{title}</h1>
        <div className="flex max-w-[64ch] flex-col gap-4 text-lg leading-snug sm:text-xl">
          {children}
        </div>
      </Container>
    </header>
  );
}
