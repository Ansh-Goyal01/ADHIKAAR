/** Wizard string overlays: wizard.ts stays the canonical (English) source of
 * questions and logic; a locale overlays only STRINGS on top of it, keyed by
 * step id / field key / option value. Missing keys fall back to English;
 * tests/i18n.test.mts reports them, and they never break the page. */

import type { FieldDef } from "@/lib/wizard";

export interface FieldOverlay {
  label?: string;
  help?: string;
  whyWeAsk?: string;
  errorText?: string;
  placeholder?: string;
  options?: Record<string, { label?: string; description?: string }>;
}

export interface WizardOverlay {
  steps?: Record<string, { title?: string; lead?: string }>;
  fields?: Record<string, FieldOverlay>;
}

/** Yes / no / not sure are not here: they are shared words in the dictionary
 * (wizardChrome), so forty questions don't each need their own copy. */
export function localizeField(field: FieldDef, overlay: WizardOverlay | null): FieldDef {
  const o = overlay?.fields?.[field.key];
  if (!o) return field;
  return {
    ...field,
    label: o.label ?? field.label,
    help: o.help ?? field.help,
    whyWeAsk: o.whyWeAsk ?? field.whyWeAsk,
    errorText: o.errorText ?? field.errorText,
    placeholder: o.placeholder ?? field.placeholder,
    options: field.options?.map((opt) => ({
      ...opt,
      label: o.options?.[opt.value]?.label ?? opt.label,
      description: o.options?.[opt.value]?.description ?? opt.description,
    })),
  };
}
