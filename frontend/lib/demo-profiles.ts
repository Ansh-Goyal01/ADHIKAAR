/** One-click demo profiles — ordinary wizard answers, sent through the same
 * `/results?p=` share link a real person gets, so a demo exercises exactly
 * the production path. Nothing is stored. Titles live in the i18n
 * dictionary under `demo.<id>`.
 *
 * Kept free of runtime imports (type-only imports are erased) so
 * `node --test` can load it with native type stripping. */

import type { Answers } from "./wizard";

export interface DemoProfile {
  id: "widow" | "farmer" | "student" | "vendor";
  answers: Answers;
}

export const DEMO_PROFILES: DemoProfile[] = [
  {
    // A widow in rural Uttar Pradesh with a BPL card.
    id: "widow",
    answers: {
      age: 62,
      gender: "female",
      marital_status: "widowed",
      state: "Uttar Pradesh",
      area: "rural",
      occupation: "homemaker",
      annual_family_income_inr: 40000,
      pays_income_tax: "no",
      social_category: "obc",
      has_bpl_card: "yes",
      house_type: "kutcha",
      has_lpg_connection: "no",
      owns_motorized_vehicle: "no",
      has_bank_account: "yes",
      family_member_in_govt_service: "no",
      receives_govt_pension_over_10k: "no",
      receives_other_govt_pension: "no",
      family_situation: "no_toilet",
      family_service: "none",
      help_wanted: "none",
    },
  },
  {
    // A small farmer in rural Uttar Pradesh, on his own land.
    id: "farmer",
    answers: {
      age: 45,
      gender: "male",
      marital_status: "married",
      state: "Uttar Pradesh",
      area: "rural",
      occupation: "farmer",
      is_farmer_with_land: "yes",
      cultivates_crops: "yes",
      has_land_ownership_or_tenure_docs: "yes",
      annual_family_income_inr: 90000,
      pays_income_tax: "no",
      social_category: "obc",
      has_bpl_card: "no",
      house_type: "kutcha",
      has_lpg_connection: "yes",
      owns_motorized_vehicle: "no",
      has_bank_account: "yes",
      family_member_in_govt_service: "no",
      receives_govt_pension_over_10k: "no",
      family_situation: "none",
      family_service: "none",
      help_wanted: "none",
    },
  },
  {
    // An OBC post-matric student in Lucknow.
    id: "student",
    answers: {
      age: 19,
      gender: "female",
      marital_status: "single",
      state: "Uttar Pradesh",
      area: "urban",
      occupation: "student",
      study_level: "degree",
      is_first_year_student: "yes",
      receives_other_scholarship: "no",
      annual_family_income_inr: 180000,
      pays_income_tax: "no",
      social_category: "obc",
      has_bpl_card: "no",
      has_bank_account: "yes",
      family_member_in_govt_service: "no",
      family_situation: "none",
      family_service: "none",
      help_wanted: "none",
    },
  },
  {
    // A street vendor in Kanpur with a young daughter.
    id: "vendor",
    answers: {
      age: 34,
      gender: "male",
      marital_status: "married",
      state: "Uttar Pradesh",
      area: "urban",
      occupation: "street_vendor",
      has_vending_certificate_or_lor: "yes",
      annual_family_income_inr: 150000,
      pays_income_tax: "no",
      social_category: "general",
      has_bpl_card: "no",
      has_bank_account: "yes",
      family_member_in_govt_service: "no",
      has_daughter: "yes",
      daughter_age: 5,
      number_of_children: 2,
      family_situation: "none",
      family_service: "none",
      help_wanted: "business",
    },
  },
];
