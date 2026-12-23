"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Link2, Printer } from "lucide-react";

import { DocumentChecklist } from "@/components/assess/document-checklist";
import { PrintSchemeList } from "@/components/assess/print-scheme-list";
import { useFactList } from "@/components/assess/profile-chips";
import { SchemeRow } from "@/components/assess/scheme-row";
import { Button, ButtonLink } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { assessProfile } from "@/lib/engine/assess";
import { useWithPackets } from "@/lib/use-packets";
import { encodeFamily, saveFamilyMembers } from "@/lib/family";
import { useT } from "@/lib/i18n";
import type { AssessResponse, SchemeResult } from "@/lib/types";
import { useSchemeName } from "@/lib/use-scheme-name";
import { type Answers, answersToProfile } from "@/lib/wizard";

/** One household, several people. Each member is checked separately against the
 * same rules; this only groups the outcomes. */

const isEntitled = (r: SchemeResult) =>
  r.verdict === "eligible" || r.verdict === "likely_eligible";

function Member({ index, report }: { index: number; report: AssessResponse }) {
  const t = useT();
  const nameOf = useSchemeName();
  const facts = useFactList(report.profile);
  const heading = t("family.memberLabel", { n: index + 1 });
  const fits = report.results.filter(isEntitled);
  const undecided = report.results.filter((r) => r.verdict === "need_more_info");
  const out = report.results.length - fits.length - undecided.length;

  return (
    <section aria-label={heading} className="flex flex-col gap-4">
      <div>
        <h2 className="display text-3xl">{heading}</h2>
        <p className="ink mt-1 text-lg leading-snug">{facts.join(", ")}</p>
      </div>
      {fits.length === 0 && undecided.length === 0 && (
        <p className="text-muted-foreground">{t("family.noneForMember")}</p>
      )}
      {fits.length > 0 && (
        <>
          <PrintSchemeList results={fits} profile={report.profile} />
          <div className="print-hidden border-[1.5px] border-foreground">
            {fits.map((result) => (
              <SchemeRow key={result.scheme_id} result={result} profile={report.profile} />
            ))}
          </div>
        </>
      )}
      {undecided.length > 0 && (
        <p>
          <span className="font-semibold">{t("report.undecided")}: </span>
          {undecided.map((r) => nameOf(r.scheme_id)).join(", ")}
        </p>
      )}
      {out > 0 && (
        <p className="text-muted-foreground">{t("family.notMatchedCount", { count: out })}</p>
      )}
    </section>
  );
}

export function FamilyReport({ members }: { members: Answers[] }) {
  const router = useRouter();
  const toast = useToast();
  const t = useT();
  const reports = React.useMemo(
    () => members.map((m) => assessProfile(answersToProfile(m))),
    [members],
  );
  const fits = reports.flatMap((r) => r.results.filter(isEntitled));
  // One checklist for the household, each scheme once.
  const { results: unique, ready: packetsReady } = useWithPackets(
    React.useMemo(
      () => [
        ...new Map(
          reports.flatMap((r) => r.results.filter(isEntitled)).map((r) => [r.scheme_id, r] as const),
        ).values(),
      ],
      [reports],
    ),
  );
  const shareUrl = () => `${window.location.origin}/results?f=${encodeFamily(members)}`;

  return (
    <div className="flex flex-col gap-12">
      <header className="flex flex-col gap-4 border-[1.5px] border-foreground bg-ration px-5 py-7 sm:px-8">
        <h1 className="display text-4xl sm:text-5xl">
          {fits.length > 0
            ? t("family.entitledTitle", { count: fits.length })
            : t("family.noEntitlementTitle")}
        </h1>
        <p className="max-w-[60ch] text-lg leading-snug">{t("family.lead")}</p>
        <div className="print-hidden flex flex-wrap gap-2.5">
          <Button
            onClick={() => {
              saveFamilyMembers(members);
              router.push("/check?member=new");
            }}
          >
            {t("family.addMember")}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              const text = `${t("results.whatsappMessage")}\n${shareUrl()}`;
              window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
            }}
          >
            <WhatsAppIcon className="size-5" />
            {t("results.shareWhatsApp")}
          </Button>
          <Button
            variant="secondary"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(shareUrl());
                toast(t("results.linkCopied"));
              } catch {
                toast(t("results.linkCopyFailed"));
              }
            }}
          >
            <Link2 className="size-5" aria-hidden="true" />
            {t("results.copyLink")}
          </Button>
          <Button variant="secondary" onClick={() => window.print()}>
            <Printer className="size-5" aria-hidden="true" />
            {t("results.print")}
          </Button>
          <ButtonLink variant="ghost" href="/check">
            {t("results.changeAnswers")}
          </ButtonLink>
        </div>
      </header>

      {reports.map((report, index) => (
        <Member key={index} index={index} report={report} />
      ))}

      {packetsReady && unique.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="display text-3xl">{t("results.checklistTitle")}</h2>
          <DocumentChecklist results={unique} />
        </section>
      )}
      <p className="text-base text-muted-foreground">{t("footer.disclaimer")}</p>
    </div>
  );
}
