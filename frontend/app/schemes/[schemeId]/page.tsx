import { SchemeName } from "@/components/schemes/scheme-name";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import ReactMarkdown from "react-markdown";

import { OutLink } from "@/components/assess/scheme-row";
import { Closing } from "@/components/site/closing";
import { Container } from "@/components/site/container";
import { ButtonLink } from "@/components/ui/button";
import { ENGINE_SCHEMES } from "@/lib/engine/assess";
import { LAST_CHECKED, getDrift, wasChecked } from "@/lib/freshness";
import { SCHEME_TEXTS, type SectionKey } from "@/lib/scheme-texts";
import { CATEGORY_LABELS, SCHEMES, getScheme } from "@/lib/schemes";
import { SCHEME_COUNT } from "@/lib/site";

export function generateStaticParams() {
  return SCHEMES.map((scheme) => ({ schemeId: scheme.scheme_id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ schemeId: string }>;
}): Promise<Metadata> {
  const { schemeId } = await params;
  const scheme = getScheme(schemeId);
  if (!scheme) return {};
  return {
    title: scheme.plain_name ?? scheme.short_name,
    description: scheme.benefit_snippet,
  };
}

const SECTION_ORDER: { key: SectionKey; title: string }[] = [
  { key: "details", title: "Overview" },
  { key: "benefits", title: "What you get" },
  { key: "eligibility", title: "Who is eligible" },
  { key: "exclusions", title: "Who is not eligible" },
  { key: "documents", title: "Documents you'll need" },
  { key: "application", title: "How to apply" },
];

const markdownStyles =
  "max-w-[68ch] text-[1.0625rem] leading-relaxed [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_h1]:mt-4 [&_h1]:font-semibold [&_h2]:mt-4 [&_h2]:font-semibold [&_h3]:mt-3 [&_h3]:font-semibold [&_li]:mt-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-2 [&_table]:mt-2 [&_table]:block [&_table]:overflow-x-auto [&_td]:border [&_td]:border-border [&_td]:px-2 [&_td]:py-1 [&_th]:border [&_th]:border-border [&_th]:px-2 [&_th]:py-1 [&_ul]:list-disc [&_ul]:pl-6 first:[&>*]:mt-0";

/** One heading per part, printed like the sections of a form. */
function Part({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-x-10 gap-y-3 border-t-[1.5px] border-foreground pt-4 md:grid-cols-[13rem_minmax(0,1fr)]"
    >
      <h2 id={id} className="display text-2xl">
        {title}
      </h2>
      <div>{children}</div>
    </section>
  );
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex max-w-3xl flex-col gap-1.5 rounded-lg border border-verdict-info-border bg-verdict-info-soft px-5 py-4">
      <p className="text-lg font-semibold">{title}</p>
      <div className="leading-snug">{children}</div>
    </div>
  );
}

export default async function SchemeDetailPage({
  params,
}: {
  params: Promise<{ schemeId: string }>;
}) {
  const { schemeId } = await params;
  const scheme = getScheme(schemeId);
  if (!scheme) notFound();
  const { sections, rules, references } = SCHEME_TEXTS[scheme.scheme_id];
  const availability = ENGINE_SCHEMES.find((s) => s.scheme_id === schemeId)?.availability;
  const checks = ENGINE_SCHEMES.find((s) => s.scheme_id === schemeId)?.checks ?? [];
  const instead = availability?.replaced_by ? getScheme(availability.replaced_by) : undefined;
  const isCheckable = scheme.rule_count > 0 && !scheme.out_of_scope && !scheme.closed;
  const drift = getDrift(scheme.scheme_id);

  return (
    <>
      <header className="dawn">
        <Container className="flex max-w-5xl flex-col gap-4 pt-8 sm:pt-10">
          <Link
            href="/schemes"
            className="flex w-fit items-center gap-1.5 font-medium underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            All schemes
          </Link>
          <h1 className="display max-w-[24ch] text-4xl sm:text-[3.25rem]">
            <SchemeName id={scheme.scheme_id} />
          </h1>
          <p className="max-w-[62ch] text-xl leading-snug">
            {scheme.name.includes(scheme.short_name)
              ? scheme.name
              : `${scheme.name} (${scheme.short_name})`}
          </p>
          <p>
            {[
              scheme.ministry,
              CATEGORY_LABELS[scheme.category] ?? scheme.category,
              scheme.state && `only in ${scheme.state}`,
            ]
              .filter(Boolean)
              .join(", ")}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-1">
            {isCheckable && (
              <ButtonLink href="/check" size="lg">
                Check if you qualify
                <ArrowRight className="size-5" aria-hidden="true" />
              </ButtonLink>
            )}
            <OutLink href={scheme.page_url}>Official scheme page</OutLink>
          </div>
        </Container>
      </header>
      <Container className="flex max-w-5xl flex-col gap-12 py-10">
        {availability && (
          <Notice title={availability.status === "paused" ? "Paused" : "No longer open"}>
            <p>{availability.note}</p>
            <p className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
              {instead && (
                <Link
                  href={`/schemes/${instead.scheme_id}`}
                  className="font-medium text-primary underline underline-offset-4"
                >
                  Look at <SchemeName id={instead.scheme_id} /> instead
                </Link>
              )}
              <OutLink href={availability.source_url}>{availability.source_title}</OutLink>
            </p>
          </Notice>
        )}
        {drift && (
          <Notice title="The official page has changed since we last read it">
            Changed on myScheme: {drift.sections.join(", ")}.{" "}
            {drift.needs_review
              ? "This affects who is eligible, so treat our result for this scheme as provisional."
              : "The text our rules rest on is the same."}
          </Notice>
        )}
        {scheme.unread && (
          <Notice title="No person has read these rules yet">
            AI wrote and checked them against the official text below. Until a person has compared
            the two, the check never says more than “likely” for this scheme. Read the official page
            before you go.
          </Notice>
        )}
        {scheme.out_of_scope && (
          <Notice title="Not for individuals">{scheme.out_of_scope_reason}</Notice>
        )}
        {!scheme.out_of_scope && scheme.rule_count === 0 && (
          <Notice title="Not in the check yet">
            The rules for this scheme are drafted but nobody has verified them, so the check leaves
            it out. The official text is below.
          </Notice>
        )}

        {SECTION_ORDER.map(({ key, title }) =>
          sections[key] ? (
            <Part key={key} id={`section-${key}`} title={title}>
              <div className={markdownStyles}>
                <ReactMarkdown>{sections[key]}</ReactMarkdown>
              </div>
            </Part>
          ) : null,
        )}

        {rules.length > 0 && (
          <Part id="section-rules" title="What we check">
            <p className="max-w-[62ch] text-lg leading-snug">
              Each line is official wording that your answers are compared with.
            </p>
            <ul className="mt-3 border-t border-border">
              {rules.map((rule) => (
                <li
                  key={rule.id}
                  className="grid gap-x-5 gap-y-0.5 border-b border-border py-3 sm:grid-cols-[7rem_minmax(0,1fr)]"
                >
                  <span className="font-semibold">
                    {rule.kind === "require" ? "Must be true" : "Must not be"}
                  </span>
                  <span className="leading-snug">“{rule.clause}”</span>
                </li>
              ))}
            </ul>
            {checks.length > 0 && (
              <>
                <p className="mt-7 max-w-[62ch] text-lg leading-snug">
                  These we cannot check, so we ask you to confirm them.
                </p>
                <ul className="mt-3 border-t border-border">
                  {checks.map((check) => (
                    <li key={check.id} className="border-b border-border py-3 leading-snug">
                      {check.text}
                      <span className="mt-1 block text-muted-foreground">“{check.clause}”</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Part>
        )}

        {references.length > 0 && (
          <Part id="section-refs" title="Official documents">
            <ul className="flex flex-col gap-2">
              {references.map((ref) => (
                <li key={ref.url}>
                  <OutLink href={ref.url}>{ref.title}</OutLink>
                </li>
              ))}
            </ul>
          </Part>
        )}

        <p className="text-muted-foreground">
          Official text read on {scheme.fetched_at}
          {wasChecked(scheme) && !drift && LAST_CHECKED
            ? `, and compared with the live page again on ${LAST_CHECKED} with no change.`
            : "."}
        </p>
        <Closing
          text="See every scheme that fits you"
          href="/check"
          action={`Check ${SCHEME_COUNT} schemes`}
        />
      </Container>
    </>
  );
}
