/** Shared types. UserProfile and NearMiss mirror backend/app/agent/state.py. */

import type { Availability, Finding } from "./engine/evaluate";

export type Verdict = "eligible" | "likely_eligible" | "not_eligible" | "need_more_info";

export interface Citation {
  quote: string;
  source_url: string;
}

export interface NearMissCondition {
  field: string;
  op: "eq" | "ne" | "gt" | "gte" | "lt" | "lte";
  value: boolean | number | string;
}

/** R1 — a scheme blocked by exactly one rule; resolving it alone would
 * make the person eligible. Computed by the deterministic rules engine. */
export interface NearMiss {
  rule_id: string;
  kind: "require" | "exclude";
  clause: string;
  source_url: string;
  ask: string;
  unlocked_verdict: Verdict;
  conditions: NearMissCondition[];
}

/** One line of the official application process — split, never rewritten. */
export interface ApplicationStep {
  kind: "step" | "heading" | "note";
  text: string;
}

export interface ApplicationMode {
  mode: "online" | "offline" | "csc" | "other";
  steps: ApplicationStep[];
  links: string[];
}

/** One line of the official documents list; only `item` lines are tickable. */
export interface DocumentItem {
  kind: "item" | "group" | "note";
  text: string;
  guide_key?: string | null;
}

/** One thing a likely_eligible verdict still rests on. */
export interface ConfirmationStep {
  rule_id: string;
  /** self_declared: an office will verify it. unanswered: a question settles it.
   * unchecked: official text no question covers.
   * unread: no person has compared this scheme's rules with its page yet. */
  kind: "self_declared" | "unanswered" | "unchecked" | "unread";
  text: string;
  clause: string;
  source_url: string;
}

export interface SchemeResult {
  scheme_id: string;
  scheme_name: string;
  short_name: string;
  verdict: Verdict;
  /** Every rule with how it came out for this person. */
  findings: Finding[];
  confirmations: ConfirmationStep[];
  /** Set when the scheme no longer takes applications. */
  availability: Availability | null;
  /** Questions still needed before a verdict (need_more_info only). */
  missing_info: string[];
  near_miss: NearMiss | null;
  page_url: string;
  /** Language-invariant keys of common documents; guides render per key. */
  document_guide_keys: string[];
  /** Application packet: added by useWithPackets, on fitting results only. */
  application_modes: ApplicationMode[];
  document_items: DocumentItem[];
}

export interface UserProfile {
  age?: number | null;
  gender?: string | null;
  marital_status?: string | null;
  state?: string | null;
  area?: string | null;
  occupation?: string | null;
  is_farmer_with_land?: boolean | null;
  annual_family_income_inr?: number | null;
  social_category?: string | null;
  caste_group?: string | null;
  has_bpl_card?: boolean | null;
  disability_percent?: number | null;
  has_bank_account?: boolean | null;
  pays_income_tax?: boolean | null;
  is_student?: boolean | null;
  has_daughter?: boolean | null;
  daughter_age?: number | null;
  family_member_in_govt_service?: boolean | null;
  receives_govt_pension_over_10k?: boolean | null;
  holds_constitutional_or_political_post?: boolean | null;
  is_practicing_registered_professional?: boolean | null;
  cultivates_crops?: boolean | null;
  has_land_ownership_or_tenure_docs?: boolean | null;
  /** "none": the family has no house at all. */
  house_type?: "kutcha" | "pucca" | "none" | null;
  owns_motorized_vehicle?: boolean | null;
  is_pmjay_priority_category?: boolean | null;
  has_lpg_connection?: boolean | null;
  is_street_vendor?: boolean | null;
  has_vending_certificate_or_lor?: boolean | null;
  is_vishwakarma_trade_artisan?: boolean | null;
  is_pregnant?: boolean | null;
  is_post_matric_student?: boolean | null;
  single_girl_child?: boolean | null;
  disability_type?:
    | "autism"
    | "cerebral_palsy"
    | "intellectual_disability"
    | "multiple_disabilities"
    | "other"
    | "none"
    | null;
  bereavement_event?: boolean | null;
  receives_other_govt_pension?: boolean | null;
  number_of_children?: number | null;
  /** Children a pregnant woman or new mother had before this baby. */
  earlier_children?: number | null;
  applicant_pays_income_tax?: boolean | null;
  applicant_monthly_income_inr?: number | null;
  member_earns_over_10k?: boolean | null;
  has_pf_esi_or_nps?: boolean | null;
  govt_job_is_group_d?: boolean | null;
  household_has_listed_assets?: boolean | null;
  family_owns_pucca_house?: boolean | null;
  study_level?:
    | "school_1_8"
    | "school_9_10"
    | "school_11_12"
    | "diploma"
    | "degree"
    | "postgraduate"
    | "other"
    | null;
  is_first_year_student?: boolean | null;
  receives_other_scholarship?: boolean | null;
  is_farmer?: boolean | null;
  is_artisan?: boolean | null;
  is_daily_wage?: boolean | null;
  is_self_employed?: boolean | null;
  is_unemployed?: boolean | null;
  is_handloom_weaver?: boolean | null;
  is_fisher?: boolean | null;
  keeps_animals?: boolean | null;
  is_sanitation_worker?: boolean | null;
  is_plantation_worker?: boolean | null;
  is_performing_artist?: boolean | null;
  wants_business?: boolean | null;
  wants_training?: boolean | null;
  wants_savings?: boolean | null;
  wants_study_abroad?: boolean | null;
  wants_research?: boolean | null;
  has_tb_patient?: boolean | null;
  has_cancer_patient?: boolean | null;
  has_serious_illness?: boolean | null;
  has_leprosy_disability?: boolean | null;
  is_ex_serviceman_family?: boolean | null;
  is_capf_family?: boolean | null;
  is_state_police_family?: boolean | null;
  is_rpf_family?: boolean | null;
  is_freedom_fighter_family?: boolean | null;
  has_no_toilet?: boolean | null;
  has_construction_worker_card?: boolean | null;
  has_factory_worker_under_15k?: boolean | null;
  child_lost_parent?: boolean | null;
  played_for_state_or_country?: boolean | null;
  notes?: string;
}

export interface AssessResponse {
  profile: UserProfile;
  results: SchemeResult[];
}
