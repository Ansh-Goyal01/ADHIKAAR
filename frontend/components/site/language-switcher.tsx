"use client";

import { Languages } from "lucide-react";

import { enabledLanguages } from "@/lib/i18n/config";
import { useLanguage, useT } from "@/lib/i18n";

/** Language choice lives client-side only (localStorage) — no PII, no server
 * state. Rendered as a native select: keyboard- and screen-reader-correct
 * for free, and familiar on low-end devices. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const { lang, setLang } = useLanguage();
  const t = useT();
  const languages = enabledLanguages();
  if (languages.length < 2) return null;

  return (
    <label className={`flex items-center gap-1.5 ${className ?? ""}`}>
      {/* Decorative only: dropped where long menus need the room. */}
      <Languages className="hidden size-4 xl:block" aria-hidden="true" />
      <span className="sr-only">{t("nav.language")}</span>
      {/* The menu names all eleven scripts. In the site's own typeface that would
          download all ten font files on every page, so it uses the device's. */}
      <select
        value={lang}
        style={{ fontFamily: "system-ui, sans-serif" }}
        onChange={(e) => setLang(e.target.value)}
        className="h-10 rounded-md border-[1.5px] border-foreground bg-transparent px-2 text-base max-sm:max-w-[7rem]"
      >
        {languages.map((l) => (
          <option key={l.code} value={l.code}>
            {l.label}
          </option>
        ))}
      </select>
    </label>
  );
}
