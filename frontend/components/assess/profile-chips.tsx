"use client";

import * as React from "react";

import { type T, useT } from "@/lib/i18n";
import type { UserProfile } from "@/lib/types";
import { optionValue, rupees, useFields } from "@/lib/use-facts";
import type { FieldDef } from "@/lib/wizard";

function describe(t: T, fields: Map<string, FieldDef>, profile: UserProfile): string[] {
  /** The words of the answer itself, so a fact never reads differently here. */
  const answer = (field: string, value: string) =>
    fields.get(field)?.options?.find((o) => o.value === optionValue(value))?.label ?? value;

  const facts: string[] = [];
  if (profile.age != null) facts.push(t("chips.yearsOld", { age: profile.age }));
  if (profile.gender) facts.push(answer("gender", profile.gender));
  if (profile.marital_status) facts.push(answer("marital_status", profile.marital_status));
  if (profile.occupation) facts.push(answer("occupation", profile.occupation));
  if (profile.is_street_vendor) facts.push(answer("occupation", "street_vendor"));
  if (profile.is_vishwakarma_trade_artisan) facts.push(answer("occupation", "artisan"));
  if (profile.is_student) facts.push(answer("occupation", "student"));
  if (profile.study_level) facts.push(answer("study_level", profile.study_level));
  if (profile.state) facts.push(profile.state);
  if (profile.area) facts.push(answer("area", profile.area));
  if (profile.annual_family_income_inr != null)
    facts.push(
      t("chips.income", { amount: rupees(profile.annual_family_income_inr).slice(1) }),
    );
  if (profile.social_category && profile.social_category !== "general")
    facts.push(answer("social_category", profile.social_category));
  if (profile.has_bpl_card) facts.push(t("chips.bplCard"));
  if (profile.is_farmer_with_land) facts.push(t("chips.ownsFarmland"));
  if (profile.cultivates_crops) facts.push(t("chips.cultivatesCrops"));
  if (profile.disability_percent)
    facts.push(t("chips.disability", { percent: profile.disability_percent }));
  if (profile.has_bank_account) facts.push(t("chips.hasBankAccount"));
  if (profile.pays_income_tax === false) facts.push(t("chips.noIncomeTax"));
  if (profile.pays_income_tax) facts.push(t("chips.paysIncomeTax"));
  if (profile.family_member_in_govt_service) facts.push(t("chips.govtJobInFamily"));
  if (profile.house_type === "kutcha" || profile.house_type === "pucca")
    facts.push(t(`chips.house.${profile.house_type}`));
  if (profile.house_type === "none") facts.push(answer("house_type", "none"));
  if (profile.owns_motorized_vehicle) facts.push(t("chips.ownsVehicle"));
  if (profile.has_lpg_connection === false) facts.push(t("chips.noLpg"));
  if (profile.has_vending_certificate_or_lor) facts.push(t("chips.vendingCertificate"));
  if (profile.daughter_age != null)
    facts.push(t("chips.daughter", { age: profile.daughter_age }));
  if (profile.number_of_children != null)
    facts.push(t("chips.children", { count: profile.number_of_children }));
  if (profile.receives_other_govt_pension) facts.push(t("chips.otherGovtPension"));
  // "Street vendor" can be both the occupation and a fact of its own.
  return [...new Set(facts)];
}

/** What the person told us, as short phrases. */
export function useFactList(profile: UserProfile): string[] {
  const t = useT();
  const fields = useFields();
  return React.useMemo(() => describe(t, fields, profile), [t, fields, profile]);
}
