"use client";

// Searchable, filterable scheme catalog. All data is static — filtering is
// instant and works even when the backend is asleep.
import * as React from "react";
import Link from "next/link";
import { Search, SearchX } from "lucide-react";

import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { StoneMark } from "@/components/site/stone";
import { SchemeLevelBadge } from "@/components/schemes/scheme-level-badge";
import { useT } from "@/lib/i18n";
import { useSchemeName } from "@/lib/use-scheme-name";
import { AUDIENCES_ALL, CATEGORIES, SCHEMES, STATES, audiencesOf } from "@/lib/schemes";

export function SchemeCatalog() {
  const t = useT();
  const nameOf = useSchemeName();
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("");
  const [audience, setAudience] = React.useState("");
  // "" = all, "central", or a state name (state schemes for that state).
  const [level, setLevel] = React.useState("");

  const filtered = SCHEMES.filter((scheme) => {
    if (category && scheme.category !== category) return false;
    if (audience && !audiencesOf(scheme.scheme_id).includes(audience)) return false;
    if (level === "central" && scheme.level !== "central") return false;
    if (level && level !== "central" && scheme.state !== level) return false;
    if (query) {
      const haystack =
        `${nameOf(scheme.scheme_id)} ${scheme.short_name} ${scheme.name} ${scheme.ministry} ${scheme.benefit_snippet}`.toLowerCase();
      if (!haystack.includes(query.toLowerCase().trim())) return false;
    }
    return true;
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_auto]">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            aria-label={t("catalog.searchLabel")}
            placeholder={t("catalog.searchPlaceholder")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-16 pl-11"
          />
        </div>
        <Select
          aria-label={t("catalog.filterLevelLabel")}
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="lg:w-60"
        >
          <option value="">{t("catalog.allLevels")}</option>
          <option value="central">{t("catalog.centralSchemes")}</option>
          {STATES.map((state) => (
            <option key={state} value={state}>
              {t("catalog.stateScheme", { state })}
            </option>
          ))}
        </Select>
        <Select
          aria-label={t("catalog.filterCategoryLabel")}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="lg:w-56"
        >
          <option value="">{t("catalog.allCategories")}</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {t(`catalog.categories.${c}`)}
            </option>
          ))}
        </Select>
        <Select
          aria-label={t("catalog.filterAudienceLabel")}
          value={audience}
          onChange={(e) => setAudience(e.target.value)}
          className="lg:w-60"
        >
          <option value="">{t("catalog.everyone")}</option>
          {AUDIENCES_ALL.map((value) => (
            <option key={value} value={value}>
              {t(`catalog.audiences.${value}`)}
            </option>
          ))}
        </Select>
      </div>

      <p className="text-muted-foreground" role="status">
        {t("catalog.showing", { shown: filtered.length, total: SCHEMES.length })}
      </p>

      {filtered.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title={t("catalog.emptyTitle")}
          body={t("catalog.emptyBody")}
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setQuery("");
                setCategory("");
                setAudience("");
                setLevel("");
              }}
            >
              {t("catalog.emptyClear")}
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-10">
          {CATEGORIES.filter((c) => filtered.some((s) => s.category === c)).map((c) => (
            <section key={c} aria-labelledby={`category-${c}`}>
              <h2
                id={`category-${c}`}
                className="display border-b-[1.5px] border-foreground pb-1.5 text-2xl"
              >
                {t(`catalog.categories.${c}`)}
              </h2>
              <ul>
                {filtered
                  .filter((scheme) => scheme.category === c)
                  .map((scheme) => (
                    <li key={scheme.scheme_id} className="border-b border-border">
                      <Link
                        href={`/schemes/${scheme.scheme_id}`}
                        className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3 gap-y-1 rounded-md py-3.5 hover:bg-muted sm:px-2 md:grid-cols-[1.5rem_18rem_minmax(0,1fr)]"
                      >
                        <StoneMark cap={scheme.level} className="mt-0.5" />
                        <span>
                          <span className="block text-lg leading-snug font-semibold">
                            {nameOf(scheme.scheme_id)}
                          </span>
                          <span className="text-muted-foreground" lang="en">
                            {scheme.short_name}
                          </span>
                          <span className="mt-1.5 flex flex-wrap gap-1.5 empty:hidden">
                            <SchemeLevelBadge schemeId={scheme.scheme_id} />
                            {scheme.closed && <Chip tone="info">{t("report.closed")}</Chip>}
                            {scheme.out_of_scope ? (
                              <Chip>{t("catalog.individualsOnly")}</Chip>
                            ) : (
                              scheme.rule_count === 0 && <Chip>{t("catalog.comingSoon")}</Chip>
                            )}
                          </span>
                        </span>
                        <span className="line-clamp-3 leading-snug max-md:col-start-2" lang="en">
                          {scheme.benefit_snippet}
                        </span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
