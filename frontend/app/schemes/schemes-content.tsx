"use client";

import { SchemeCatalog } from "@/components/schemes/catalog";
import { Container } from "@/components/site/container";
import { PageHead } from "@/components/site/page-head";
import { useT } from "@/lib/i18n";
import { SCHEME_COUNT } from "@/lib/site";

export function SchemesContent() {
  const t = useT();
  return (
    <>
      <PageHead title={t("catalog.title")}>
        <p>{t("catalog.lead", { schemeCount: SCHEME_COUNT })}</p>
      </PageHead>
      <Container className="py-10">
        <SchemeCatalog />
      </Container>
    </>
  );
}
