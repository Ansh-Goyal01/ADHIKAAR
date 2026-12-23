"use client";

// Case file UI: opt-in save on this device, JSON export/import between a
// phone and a CSC computer, and "what changed since last time".
import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Download, Trash2, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { type CaseFile, caseFileName, parseCaseFile } from "@/lib/case";
import { useT } from "@/lib/i18n";
import type { CaseDiff, VerdictChange } from "@/lib/verdict-diff";
import { isEmptyDiff } from "@/lib/verdict-diff";
import { useSchemeName } from "@/lib/use-scheme-name";
import { ANSWER_KEYS, encodeAnswers } from "@/lib/wizard";
import { VerdictBadge } from "./verdict-badge";

/** Hand-over key for a case imported on /check: the results page reads it
 * once on load (sessionStorage — this tab only, gone when it closes). */
export const PENDING_IMPORT_KEY = "adhikaar-case-import";

export function readPendingImport(): CaseFile | null {
  try {
    const text = window.sessionStorage.getItem(PENDING_IMPORT_KEY);
    if (!text) return null;
    const parsed = parseCaseFile(text, ANSWER_KEYS);
    return parsed.ok ? parsed.value : null;
  } catch {
    return null;
  }
}

export function clearPendingImport(): void {
  try {
    window.sessionStorage.removeItem(PENDING_IMPORT_KEY);
  } catch {
    // Storage unavailable — nothing was stashed.
  }
}

export function downloadCase(value: CaseFile): void {
  const blob = new Blob([JSON.stringify(value, null, 1)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = caseFileName(new Date());
  link.click();
  URL.revokeObjectURL(url);
}

/** File picker that validates a case file. With `onImported` the caller
 * applies it in place; without, it is handed to /results via sessionStorage. */
export function CaseImportButton({
  onImported,
  variant = "secondary",
}: {
  onImported?: (value: CaseFile) => void;
  variant?: "secondary" | "ghost";
}) {
  const t = useT();
  const toast = useToast();
  const router = useRouter();
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    const parsed = parseCaseFile(await file.text(), ANSWER_KEYS);
    if (!parsed.ok) {
      toast(t("caseFile.importInvalid"));
      return;
    }
    toast(t("caseFile.imported"));
    if (onImported) {
      onImported(parsed.value);
      return;
    }
    try {
      window.sessionStorage.setItem(PENDING_IMPORT_KEY, JSON.stringify(parsed.value));
    } catch {
      // Without sessionStorage the report still opens from the answers.
    }
    router.push(`/results?p=${encodeAnswers(parsed.value.answers)}`);
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void handleFile(file);
        }}
      />
      <Button variant={variant} size="sm" onClick={() => inputRef.current?.click()}>
        <Upload className="size-4" aria-hidden="true" />
        {t("caseFile.import")}
      </Button>
    </>
  );
}

export function CasePanel({
  saved,
  assisted,
  onSaveChange,
  onExport,
  onClear,
  onImported,
}: {
  saved: boolean;
  assisted: boolean;
  onSaveChange: (save: boolean) => void;
  onExport: () => void;
  onClear: () => void;
  onImported: (value: CaseFile) => void;
}) {
  const t = useT();
  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <p className="text-muted-foreground">{t("caseFile.lead")}</p>
      {assisted ? (
        <p className="rounded-lg bg-verdict-info-soft p-3 text-sm leading-relaxed text-verdict-info">
          {t("caseFile.sharedComputer")}
        </p>
      ) : (
        <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-relaxed">
          <input
            type="checkbox"
            checked={saved}
            onChange={(e) => onSaveChange(e.target.checked)}
            className="mt-1 size-5 shrink-0 accent-primary"
          />
          <span>
            <span className="font-medium">{t("caseFile.saveOnDevice")}</span>{" "}
            <span className="text-muted-foreground">{t("caseFile.saveOnDeviceHelp")}</span>
          </span>
        </label>
      )}
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={onExport}>
          <Download className="size-4" aria-hidden="true" />
          {t("caseFile.export")}
        </Button>
        <CaseImportButton onImported={onImported} />
        <Button variant="ghost" size="sm" onClick={onClear}>
          <Trash2 className="size-4" aria-hidden="true" />
          {t("caseFile.clear")}
        </Button>
      </div>
    </div>
  );
}

function ChangeList({ title, changes }: { title: string; changes: VerdictChange[] }) {
  const nameOf = useSchemeName();
  if (changes.length === 0) return null;
  return (
    <div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="mt-1.5 flex flex-col gap-2">
        {changes.map((change) => (
          <li key={change.scheme_id} className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-medium">{nameOf(change.scheme_id)}</span>
            <VerdictBadge verdict={change.before} />
            <ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
            <VerdictBadge verdict={change.after} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** "What changed since 12 Sep": verdict flips and newly unlocked schemes
 * between the saved case's last check and this one. */
export function WhatChanged({ diff, since }: { diff: CaseDiff; since: string }) {
  const t = useT();
  const nameOf = useSchemeName();
  return (
    <section
      aria-label={t("caseFile.changedTitle", { date: since })}
      className="print-hidden flex flex-col gap-3 border-[1.5px] border-foreground px-4 py-4 sm:px-5"
    >
      <h2 className="display text-2xl">
        {t("caseFile.changedTitle", { date: since })}
      </h2>
      {isEmptyDiff(diff) ? (
        <p className="text-sm text-muted-foreground">{t("caseFile.noChanges")}</p>
      ) : (
        <>
          <ChangeList title={t("caseFile.unlocked")} changes={diff.unlocked} />
          {diff.added.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold">{t("caseFile.added")}</h3>
              <p className="mt-1 text-sm">{diff.added.map((r) => nameOf(r.scheme_id)).join(", ")}</p>
            </div>
          )}
          <ChangeList title={t("caseFile.lost")} changes={diff.lost} />
          <ChangeList title={t("caseFile.changed")} changes={diff.changed} />
        </>
      )}
    </section>
  );
}
