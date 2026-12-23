/** "₹5 lakh", "₹1,000 a month": one scheme's amount in as few words as it takes. */

import type { T } from "@/lib/i18n";
import type { BenefitValue } from "@/lib/schemes";

export function shortAmount(value: BenefitValue | null | undefined, t: T): string | null {
  if (!value || value.period === "varies" || !value.amount_inr) return null;
  const rupees = (n: number) => {
    if (n < 100_000) return `₹${n.toLocaleString("en-IN")}`;
    const lakh = n / 100_000;
    return t("results.lakh", { n: Number.isInteger(lakh) ? lakh : lakh.toFixed(2) });
  };
  // amount_inr is yearly for anything paid regularly.
  if (value.period === "month")
    return t("results.valuePerMonth", { amount: rupees(value.amount_inr / 12) });
  if (value.period === "year")
    return t("results.valuePerYear", { amount: rupees(value.amount_inr) });
  return rupees(value.amount_inr);
}
