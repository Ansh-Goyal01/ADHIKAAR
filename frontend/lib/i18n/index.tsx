"use client";

/** Client-side i18n: a context provider + hooks. Language choice lives ONLY
 * in localStorage. The first paint is English and the stored language applies
 * on hydration, a deliberate trade against hydration mismatches. Each language
 * is its own download, so a Tamil reader never fetches ten other dictionaries.
 * The rules engine never sees the language: verdicts can't depend on it. */

import * as React from "react";

import { UNREAD_NOTE } from "../engine/evaluate";
import { DEFAULT_LANG, LANG_STORAGE_KEY, LANGUAGES, enabledLanguages } from "./config";
import { type UiDict, en } from "./locales/en";
import type { WizardOverlay } from "./overlay";

interface Locale {
  ui: UiDict;
  wizard: WizardOverlay | null;
  /** English rule sentence -> translation. Missing entries stay in English. */
  rules: Record<string, string>;
  /** Scheme id -> everyday name. */
  names: Record<string, string>;
}

const ENGLISH: Locale = { ui: en, wizard: null, rules: {}, names: {} };

const LOADERS: Record<string, () => Promise<Locale>> = {
  hi: async () => {
    const [m, n, r] = await Promise.all([
      import("./locales/hi"),
      import("./names/hi.json"),
      import("./rules/hi.json"),
    ]);
    return { ui: m.hi, wizard: m.hiWizard, names: n.default, rules: r.default };
  },
  bn: async () => {
    const [m, n] = await Promise.all([
      import("./locales/bn"),
      import("./names/bn.json"),
    ]);
    return { ui: m.bn, wizard: m.bnWizard, names: n.default, rules: {} };
  },
  mr: async () => {
    const [m, n] = await Promise.all([
      import("./locales/mr"),
      import("./names/mr.json"),
    ]);
    return { ui: m.mr, wizard: m.mrWizard, names: n.default, rules: {} };
  },
  te: async () => {
    const [m, n] = await Promise.all([
      import("./locales/te"),
      import("./names/te.json"),
    ]);
    return { ui: m.te, wizard: m.teWizard, names: n.default, rules: {} };
  },
  ta: async () => {
    const [m, n] = await Promise.all([
      import("./locales/ta"),
      import("./names/ta.json"),
    ]);
    return { ui: m.ta, wizard: m.taWizard, names: n.default, rules: {} };
  },
  gu: async () => {
    const [m, n] = await Promise.all([
      import("./locales/gu"),
      import("./names/gu.json"),
    ]);
    return { ui: m.gu, wizard: m.guWizard, names: n.default, rules: {} };
  },
  kn: async () => {
    const [m, n] = await Promise.all([
      import("./locales/kn"),
      import("./names/kn.json"),
    ]);
    return { ui: m.kn, wizard: m.knWizard, names: n.default, rules: {} };
  },
  ml: async () => {
    const [m, n] = await Promise.all([
      import("./locales/ml"),
      import("./names/ml.json"),
    ]);
    return { ui: m.ml, wizard: m.mlWizard, names: n.default, rules: {} };
  },
  pa: async () => {
    const [m, n] = await Promise.all([
      import("./locales/pa"),
      import("./names/pa.json"),
    ]);
    return { ui: m.pa, wizard: m.paWizard, names: n.default, rules: {} };
  },
  or: async () => {
    const [m, n] = await Promise.all([
      import("./locales/or"),
      import("./names/or.json"),
    ]);
    return { ui: m.or, wizard: m.orWizard, names: n.default, rules: {} };
  },
};

const loaded = new Map<string, Locale>([[DEFAULT_LANG, ENGLISH]]);
const loading = new Set<string>();
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

function load(code: string): void {
  if (loaded.has(code) || loading.has(code) || !LOADERS[code]) return;
  loading.add(code);
  LOADERS[code]()
    .then((locale) => loaded.set(code, locale))
    // Offline or a failed download: stay readable in English.
    .catch(() => undefined)
    .finally(() => {
      loading.delete(code);
      notify();
    });
}

function readStoredLang(): string {
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (stored && enabledLanguages().some((l) => l.code === stored)) return stored;
  } catch {
    // storage unavailable — stay on the default
  }
  return DEFAULT_LANG;
}

/** The language on screen: the chosen one once its dictionary has arrived. */
function currentLang(): string {
  const wanted = readStoredLang();
  return loaded.has(wanted) ? wanted : DEFAULT_LANG;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

interface LanguageContextValue {
  lang: string;
  locale: Locale;
  setLang: (code: string) => void;
  ttsLang: string;
}

const LanguageContext = React.createContext<LanguageContextValue>({
  lang: DEFAULT_LANG,
  locale: ENGLISH,
  setLang: () => {},
  ttsLang: "en-IN",
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const lang = React.useSyncExternalStore(subscribe, currentLang, () => DEFAULT_LANG);

  React.useEffect(() => load(readStoredLang()), []);
  React.useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = React.useCallback((code: string) => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, code);
    } catch {
      // fine — the choice just won't persist
    }
    load(code);
    notify();
  }, []);

  const value = React.useMemo(
    () => ({
      lang,
      locale: loaded.get(lang) ?? ENGLISH,
      setLang,
      ttsLang: LANGUAGES.find((l) => l.code === lang)?.ttsLang ?? "en-IN",
    }),
    [lang, setLang],
  );
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  return React.useContext(LanguageContext);
}

type Params = Record<string, string | number>;
export type T = (path: string, params?: Params) => string;

function lookup(dict: UiDict, path: string): string | undefined {
  let node: unknown = dict;
  for (const part of path.split(".")) {
    if (typeof node !== "object" || node === null) return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === "string" ? node : undefined;
}

function interpolate(template: string, params?: Params): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (m, key: string) =>
    key in params ? String(params[key]) : m,
  );
}

/** t("results.print") — active locale with English fallback. */
export function useT(): T {
  const { locale } = useLanguage();
  return React.useCallback(
    (path, params) =>
      interpolate(lookup(locale.ui, path) ?? lookup(en, path) ?? path, params),
    [locale],
  );
}

/** The active locale's wizard string overlay (null = English canonical). */
export function useWizardOverlay(): WizardOverlay | null {
  return useLanguage().locale.wizard;
}

/** Rule sentences ("You are now the main earner…"). Untranslated ones come
 * back in English, marked so screen readers switch voice. */
export function useRuleText(): (text: string) => { text: string; lang?: "en" } {
  const { lang, locale } = useLanguage();
  return React.useCallback(
    (text) => {
      // On most schemes, so it is one of the site's own strings in every language.
      if (text === UNREAD_NOTE) return { text: lookup(locale.ui, "report.unreadNote") ?? text };
      const translated = locale.rules[text];
      if (translated) return { text: translated };
      return lang === DEFAULT_LANG ? { text } : { text, lang: "en" };
    },
    [lang, locale],
  );
}

export { localizeField } from "./overlay";
