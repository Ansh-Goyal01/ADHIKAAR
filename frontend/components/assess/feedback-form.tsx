"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { FEEDBACK_CATEGORIES, type FeedbackCategory, issueUrl } from "@/lib/feedback";
import { useT } from "@/lib/i18n";
import { useSchemeName } from "@/lib/use-scheme-name";
import type { SchemeResult } from "@/lib/types";

/** Carries only the kind of problem, the scheme and the person's own words.
 * Their answers are never included. */
export function FeedbackForm({ results, lang }: { results: SchemeResult[]; lang: string }) {
  const t = useT();
  const nameOf = useSchemeName();
  const [category, setCategory] = React.useState<FeedbackCategory>("wrong_verdict");
  const [scheme, setScheme] = React.useState("");
  const [message, setMessage] = React.useState("");

  return (
    <form
      className="flex max-w-2xl flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const url = issueUrl({ category, scheme: scheme || null, message: message.trim(), lang });
        window.open(url, "_blank", "noopener,noreferrer");
      }}
    >
      <p className="text-muted-foreground">{t("feedback.lead")}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="feedback-category" label={t("feedback.category")}>
          <Select value={category} onChange={(e) => setCategory(e.target.value as FeedbackCategory)}>
            {FEEDBACK_CATEGORIES.map((value) => (
              <option key={value} value={value}>
                {t(`feedback.categories.${value}`)}
              </option>
            ))}
          </Select>
        </Field>
        <Field id="feedback-scheme" label={t("feedback.scheme")}>
          <Select value={scheme} onChange={(e) => setScheme(e.target.value)}>
            <option value="">{t("feedback.schemeNone")}</option>
            {results.map((r) => (
              <option key={r.scheme_id} value={r.short_name}>
                {nameOf(r.scheme_id)}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field id="feedback-message" label={t("feedback.message")} help={t("feedback.noPii")}>
        <textarea
          rows={4}
          maxLength={2000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="ink w-full rounded-md border-[1.5px] border-input bg-card px-3.5 py-2.5"
        />
      </Field>
      <Button type="submit" variant="secondary" className="w-fit" disabled={message.trim().length < 3}>
        {t("feedback.submit")}
      </Button>
    </form>
  );
}
