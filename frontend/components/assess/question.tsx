"use client";

import * as React from "react";

import {
  Armchair,
  Briefcase,
  Building2,
  CookingPot,
  GraduationCap,
  Hammer,
  Landmark,
  type LucideIcon,
  Search,
  ShoppingBasket,
  Shovel,
  Store,
  Trees,
  Wheat,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Choices } from "@/components/ui/radio-group";
import { Select } from "@/components/ui/select";
import { rupees } from "@/lib/use-facts";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { type AnswerValue, type FieldDef, selected } from "@/lib/wizard";

/** Pictures for the answers people look for fastest. */
const ICONS: Record<string, LucideIcon> = {
  "occupation.farmer": Wheat,
  "occupation.street_vendor": ShoppingBasket,
  "occupation.artisan": Hammer,
  "occupation.daily_wage": Shovel,
  "occupation.salaried": Briefcase,
  "occupation.govt_service": Landmark,
  "occupation.self_employed": Store,
  "occupation.homemaker": CookingPot,
  "occupation.student": GraduationCap,
  "occupation.retired": Armchair,
  "occupation.unemployed": Search,
  "area.rural": Trees,
  "area.urban": Building2,
};

/** One question and its answer box. `onTap` fires when a single tap has fully
 * answered it. The question text itself is the heading, supplied by the page
 * through `labelledBy`, so it is read out once. */
export function QuestionInput({
  field,
  value,
  onChange,
  onTap,
  onEnter,
  labelledBy,
  error,
  compact,
  inline,
}: {
  field: FieldDef;
  value: AnswerValue | undefined;
  onChange: (value: AnswerValue) => void;
  onTap?: () => void;
  onEnter?: () => void;
  labelledBy: string;
  error?: string;
  /** Inside a results row: yes/no side by side at any width. */
  compact?: boolean;
  /** Short options in one row where there is room. */
  inline?: boolean;
}) {
  const t = useT();
  const errorId = error ? `${field.key}-error` : undefined;

  if (field.type === "radio" || field.type === "yesno" || field.type === "multi") {
    const options =
      field.type === "yesno"
        ? [
            { value: "yes", label: t("wizardChrome.yes") },
            { value: "no", label: t("wizardChrome.no") },
            { value: "unsure", label: t("wizardChrome.notSure") },
          ]
        : (field.options ?? []).map((o) => ({ ...o, icon: ICONS[`${field.key}.${o.value}`] }));
    const chosen = selected(value);
    return (
      <div role={field.type === "multi" ? "group" : "radiogroup"} aria-labelledby={labelledBy}>
        <Choices
          name={field.key}
          options={options}
          selected={chosen}
          multiple={field.type === "multi"}
          describedBy={errorId}
          tight={compact}
          onTap={field.type === "multi" ? undefined : onTap}
          onChange={(v) => {
            if (field.type !== "multi") return onChange(v);
            // Kept in form order so the same choices always encode the same way.
            // "None of these" and a real choice can't both be true.
            const next = options
              .map((o) => o.value)
              .filter((o) => (o === v ? !chosen.includes(o) : chosen.includes(o)))
              .filter((o) => o === v || (o === "none") === (v === "none"));
            onChange(next.length ? next.join(",") : null);
          }}
          className={cn(
            field.type === "yesno" && !compact && "sm:grid-cols-3",
            field.type !== "yesno" && !inline && options.length > 4 && "sm:grid-cols-2",
            inline && (options.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"),
          )}
        />
        {error && (
          <p id={errorId} role="alert" className="mt-2 text-destructive">
            {error}
          </p>
        )}
      </div>
    );
  }

  if (field.type === "select") {
    return (
      <Select
        aria-labelledby={labelledBy}
        value={typeof value === "string" ? value : ""}
        onChange={(e) => onChange(e.target.value || null)}
        className="max-w-md"
      >
        <option value="">{field.placeholder ?? t("common.choose")}</option>
        {(field.options ?? []).map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </Select>
    );
  }

  return (
    <NumberInput
      key={field.key}
      {...{ field, value, onChange, onTap, onEnter, labelledBy, error, errorId }}
    />
  );
}

function NumberInput({
  field,
  value,
  onChange,
  onTap,
  onEnter,
  labelledBy,
  error,
  errorId,
}: {
  field: FieldDef;
  value: AnswerValue | undefined;
  onChange: (value: AnswerValue) => void;
  onTap?: () => void;
  onEnter?: () => void;
  labelledBy: string;
  error?: string;
  errorId?: string;
}) {
  const t = useT();
  const number = typeof value === "number" ? value : null;
  // People know their monthly income; the rules use a yearly figure.
  const [monthly, setMonthly] = React.useState(false);
  const shown = number === null ? "" : String(monthly ? Math.round(number / 12) : number);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-stretch gap-3">
        <div className="relative">
          {field.money && (
            <span
              aria-hidden="true"
              className="ink absolute top-1/2 left-4 -translate-y-1/2 text-2xl"
            >
              ₹
            </span>
          )}
          <Input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            aria-labelledby={labelledBy}
            aria-describedby={errorId}
            aria-invalid={error ? true : undefined}
            placeholder={field.placeholder}
            value={shown}
            onChange={(e) => {
              const digits = e.target.value.replace(/[^\d]/g, "").slice(0, 9);
              if (digits === "") return onChange(null);
              onChange(Number(digits) * (monthly ? 12 : 1));
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") onEnter?.();
            }}
            className={cn("h-16 text-2xl", field.money ? "w-60 pl-10" : "w-44")}
          />
        </div>
        {field.money === "yearly" && (
          <div role="group" className="flex overflow-hidden rounded-md border-[1.5px] border-input">
            {[true, false].map((perMonth) => (
              <button
                key={String(perMonth)}
                type="button"
                aria-pressed={monthly === perMonth}
                onClick={() => {
                  if (monthly === perMonth) return;
                  setMonthly(perMonth);
                  // Keep the typed figure; only its meaning changes.
                  if (number !== null) onChange(perMonth ? number * 12 : Math.round(number / 12));
                }}
                className="min-h-12 px-4 text-lg font-medium aria-pressed:bg-foreground aria-pressed:text-background"
              >
                {t(perMonth ? "check.perMonth" : "check.perYear")}
              </button>
            ))}
          </div>
        )}
      </div>
      {monthly && number !== null && number > 0 && (
        <p className="text-lg text-muted-foreground" aria-live="polite">
          {t("check.yearEcho", { amount: rupees(number) })}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-destructive">
          {error}
        </p>
      )}
      {field.options && (
        <Choices
          name={field.key}
          options={field.options}
          selected={number === null ? [] : [String(number)]}
          onChange={(v) => onChange(Number(v))}
          onTap={onTap}
          className="max-w-md"
        />
      )}
    </div>
  );
}
