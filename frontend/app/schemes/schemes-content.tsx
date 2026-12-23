"use client";

import { SchemeCatalog } from "@/components/schemes/catalog";
import { Container } from "@/components/site/container";
import { useT } from "@/lib/i18n";
import { SCHEME_COUNT } from "@/lib/site";

export function SchemesContent() {
  const t = useT();
  return (
    <Container className="flex flex-col gap-8 py-10 sm:py-14">
      <div className="flex flex-col gap-3">
        <h1 className="display text-4xl sm:text-6xl">{t("catalog.title")}</h1>
        <p className="max-w-[60ch] text-xl leading-snug">
          {t("catalog.lead", { schemeCount: SCHEME_COUNT })}
        </p>
      </div>
      <SchemeCatalog />
    </Container>
  );
}
