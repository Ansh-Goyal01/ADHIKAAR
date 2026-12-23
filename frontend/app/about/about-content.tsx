"use client";

import { OutLink } from "@/components/assess/scheme-row";
import { Closing } from "@/components/site/closing";
import { Container } from "@/components/site/container";
import { useT } from "@/lib/i18n";
import { GITHUB_URL, MYSCHEME_URL, SCHEME_COUNT } from "@/lib/site";

function Part({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-x-10 gap-y-3 border-t-[1.5px] border-foreground pt-4 sm:grid-cols-[15rem_minmax(0,1fr)]"
    >
      <h2 id={id} className="display text-2xl">
        {title}
      </h2>
      <div className="flex max-w-[60ch] flex-col gap-3 text-lg leading-snug">{children}</div>
    </section>
  );
}

export function AboutContent() {
  const t = useT();
  const a = (key: string) => t(`marketing.about.${key}`, { schemeCount: SCHEME_COUNT });
  return (
    <Container className="flex max-w-4xl flex-col gap-12 py-10 sm:py-14">
      <div className="flex flex-col gap-5">
        <h1 className="display text-4xl sm:text-6xl">{a("title")}</h1>
        <p className="max-w-[64ch] text-xl leading-snug">{a("intro1")}</p>
        <p className="max-w-[64ch] text-xl leading-snug">{a("intro2")}</p>
      </div>
      <Part id="open" title={a("openTitle")}>
        <p>{a("openBody")}</p>
        <OutLink href={GITHUB_URL}>{a("linkSource")}</OutLink>
        <OutLink href={MYSCHEME_URL}>{a("linkMyscheme")}</OutLink>
      </Part>
      <Part id="privacy" title={a("privacyTitle")}>
        <p>{a("privacyBody")}</p>
      </Part>
      <Part id="fine-print" title={a("finePrintTitle")}>
        <p>{t("footer.disclaimer")}</p>
      </Part>
      <Part id="contact" title={a("contactTitle")}>
        <p>
          {a("contactBody")}{" "}
          <OutLink href={`${GITHUB_URL}/issues`}>{a("contactLink")}</OutLink> {a("contactEnd")}
        </p>
      </Part>
      <Closing text={a("closing")} href="/check" action={t("marketing.home.ctaCheck")} />
    </Container>
  );
}
