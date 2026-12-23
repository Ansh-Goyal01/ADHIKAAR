/** The questions, and how answers become the engine's profile.
 *
 * Which questions a person actually sees is decided in lib/engine/questions.ts:
 * past the few core ones, a question is asked only while its answer can still
 * change a result.
 *
 * Answers are a flat record keyed by UserProfile field name. Three-valued
 * booleans ("yes" | "no" | "unsure") mirror the rules engine's met/failed/
 * unknown logic — "not sure" is always an honest, allowed answer.
 */

import { settleFacts } from "./engine/evaluate.ts";
import type { UserProfile } from "./types";

export type AnswerValue = string | number | null;
export type Answers = Record<string, AnswerValue>;

export const STORAGE_KEY = "adhikaar-wizard-v1";

export const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir",
  "Ladakh", "Lakshadweep", "Puducherry",
] as const;

export interface FieldDef {
  key: string;
  /** "multi": any number of options, stored comma-joined. */
  type: "number" | "select" | "radio" | "yesno" | "multi";
  label: string;
  help?: string;
  whyWeAsk?: string;
  optional?: boolean;
  /** For a number field, options are one-tap answers ("I have no disability"). */
  options?: { value: string; label: string; description?: string }[];
  /** Always asked: nearly every scheme needs it. */
  core?: boolean;
  /** A rare case. Not asked up front; offered beside the result it affects. */
  inlineOnly?: boolean;
  /** Rupee amount: shown with a month/year switch, stored per year. */
  money?: "yearly" | "monthly";
  placeholder?: string;
  min?: number;
  max?: number;
  /** Kind message when a required field is empty or a number is out of range. */
  errorText?: string;
  /** Show this field only when the predicate holds. */
  condition?: (answers: Answers) => boolean;
}

export interface StepDef {
  id: string;
  title: string;
  fields: FieldDef[];
  condition?: (answers: Answers) => boolean;
}

const YES_NO_UNSURE = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "unsure", label: "Not sure" },
];

export const selected = (value: AnswerValue | undefined): string[] =>
  typeof value === "string" && value !== "" ? value.split(",") : [];
const does = (work: string) => (a: Answers) => selected(a.occupation).includes(work);
const isFarmer = does("farmer");
const isVendor = does("street_vendor");
const isArtisan = does("artisan");
const isStudent = does("student");
/** "Minority" and "Safai Mitra" say nothing about caste, and many hold both. */
const hasNoCasteYet = (a: Answers) =>
  a.social_category === "minority" || a.social_category === "safai_mitra";

export const STEPS: StepDef[] = [
  {
    id: "about",
    title: "About you",
    fields: [
      {
        key: "age",
        type: "number",
        label: "Your age",
        help: "In years. Most schemes have an age window, so this matters a lot.",
        min: 1,
        max: 120,
        core: true,
        errorText: "Please enter your age — most schemes depend on it.",
        placeholder: "e.g. 45",
      },
      {
        key: "gender",
        type: "radio",
        core: true,
        label: "Gender",
        options: [
          { value: "female", label: "Female" },
          { value: "male", label: "Male" },
          { value: "other", label: "Another gender" },
          { value: "unsure", label: "Prefer not to say" },
        ],
        whyWeAsk:
          "Some schemes are only for women, such as the widow pension. Your answer never leaves this device.",
      },
      {
        key: "marital_status",
        type: "radio",
        label: "Marital status",
        options: [
          { value: "single", label: "Single" },
          { value: "married", label: "Married" },
          { value: "widowed", label: "Widowed" },
          { value: "divorced_separated", label: "Divorced or separated" },
          { value: "unsure", label: "Prefer not to say" },
        ],
        whyWeAsk:
          "Widow pensions depend on this. Your answer never leaves this device.",
      },
    ],
  },
  {
    id: "place",
    title: "Where you live",
    fields: [
      {
        key: "state",
        type: "select",
        label: "State or union territory",
        help: "Central schemes apply across India. For Uttar Pradesh we also check its state schemes. If you study or work away from home, choose your home state.",
        core: true,
        optional: true,
        options: INDIAN_STATES.map((s) => ({ value: s, label: s })),
        placeholder: "Choose your state",
      },
      {
        key: "area",
        type: "radio",
        core: true,
        label: "Do you live in a village or a city?",
        options: [
          { value: "rural", label: "Village (rural)" },
          { value: "urban", label: "City or town (urban)" },
        ],
        help: "Housing help is different in villages and cities.",
      },
    ],
  },
  {
    id: "work",
    title: "Your work and income",
    fields: [
      {
        key: "occupation",
        type: "multi",
        core: true,
        label: "What work do you do?",
        help: "Choose all that fit. Include your family's farming, weaving, fishing, animals, plantation or sanitation work.",
        options: [
          { value: "farmer", label: "Farmer" },
          { value: "street_vendor", label: "Street vendor or hawker" },
          { value: "artisan", label: "Traditional artisan or craftsperson" },
          { value: "daily_wage", label: "Daily-wage or manual labourer" },
          { value: "salaried", label: "Salaried job (private)" },
          { value: "govt_service", label: "Government service" },
          { value: "self_employed", label: "Self-employed or small business" },
          { value: "weaver", label: "Handloom weaving" },
          { value: "fisher", label: "Fishing or fish farming" },
          { value: "animals", label: "Keeping cows, goats, pigs or hens" },
          { value: "plantation", label: "Coffee, tea, rubber, coconut, coir, jute or salt work" },
          { value: "sanitation", label: "Sanitation work, waste picking or tanning hides" },
          { value: "artist", label: "Music, dance, painting, writing or other arts" },
          { value: "homemaker", label: "Homemaker" },
          { value: "student", label: "Student" },
          { value: "retired", label: "Retired" },
          { value: "unemployed", label: "Not working at the moment" },
          { value: "other", label: "Something else" },
        ],
      },
      {
        key: "annual_family_income_inr",
        type: "number",
        label: "How much does your whole family earn?",
        help: "Everyone in the household together, before tax. A rough estimate is fine.",
        core: true,
        money: "yearly",
        optional: true,
        min: 0,
        max: 100000000,
        placeholder: "e.g. 120000",
      },
      {
        key: "pays_income_tax",
        type: "yesno",
        label: "Did anyone in your family pay income tax last year?",
        options: YES_NO_UNSURE,
        help: "Some schemes exclude income-tax payers. “Not sure” is a fine answer.",
      },
      {
        key: "applicant_pays_income_tax",
        type: "yesno",
        label: "Are you the one who pays income tax?",
        options: YES_NO_UNSURE,
        condition: (a) => a.pays_income_tax === "yes",
        help: "Some pensions refuse only the person who pays tax, not their family.",
      },
      {
        key: "applicant_monthly_income_inr",
        type: "number",
        label: "How much do you yourself earn in a month?",
        help: "Only your own earnings. Put 0 if you don't earn.",
        optional: true,
        money: "monthly",
        min: 0,
        max: 10000000,
        placeholder: "e.g. 9000",
      },
      {
        key: "member_earns_over_10k",
        type: "yesno",
        label: "Does anyone in your household earn more than ₹10,000 a month?",
        options: YES_NO_UNSURE,
        help: "One person's earnings, not everyone's added together.",
      },
      {
        key: "has_pf_esi_or_nps",
        type: "yesno",
        label: "Do you have a PF, ESI or National Pension System account through a job?",
        options: YES_NO_UNSURE,
        help: "Your salary slip shows a cut for PF or ESI if you do.",
      },
    ],
  },
  {
    id: "work-details",
    title: "A little more about your work",
    condition: (a) => isFarmer(a) || isVendor(a) || isArtisan(a) || isStudent(a),
    fields: [
      {
        key: "is_farmer_with_land",
        type: "yesno",
        label: "Does your family own cultivable land in its own name?",
        options: YES_NO_UNSURE,
        condition: isFarmer,
        help: "PM-KISAN support goes to landholding farmer families.",
      },
      {
        key: "cultivates_crops",
        type: "yesno",
        label: "Do you grow crops on that land?",
        options: YES_NO_UNSURE,
        condition: isFarmer,
        help: "Crop insurance applies to farmers actually growing notified crops.",
      },
      {
        key: "has_land_ownership_or_tenure_docs",
        type: "yesno",
        label: "Do you have land papers — ownership or tenancy documents?",
        options: YES_NO_UNSURE,
        condition: isFarmer,
      },
      {
        key: "holds_constitutional_or_political_post",
        type: "yesno",
        label:
          "Has anyone in your family held a constitutional post or elected office — minister, MP, MLA, mayor, or district panchayat chairperson?",
        options: YES_NO_UNSURE,
        condition: isFarmer,
        inlineOnly: true,
        help: "PM-KISAN excludes families of such office-holders.",
      },
      {
        key: "is_practicing_registered_professional",
        type: "yesno",
        label:
          "Is anyone in your family a practicing registered professional — doctor, engineer, lawyer, chartered accountant, or architect?",
        options: YES_NO_UNSURE,
        condition: isFarmer,
        inlineOnly: true,
        help: "PM-KISAN excludes families of practicing registered professionals.",
      },
      {
        key: "has_vending_certificate_or_lor",
        type: "yesno",
        label: "Do you have a vending certificate or a letter of recommendation from your town body?",
        options: YES_NO_UNSURE,
        condition: isVendor,
        help: "PM SVANidhi loans ask for one of these. If not, your town's vending committee can issue it.",
      },
      {
        key: "is_vishwakarma_trade_artisan",
        type: "yesno",
        label: "Is your craft one of the 18 traditional trades — like carpenter, blacksmith, tailor, potter, cobbler, or goldsmith?",
        options: YES_NO_UNSURE,
        condition: isArtisan,
        help: "PM Vishwakarma supports these listed family trades.",
      },
      {
        key: "study_level",
        type: "radio",
        label: "What are you studying now?",
        condition: isStudent,
        options: [
          { value: "school_1_8", label: "Class 1 to 8" },
          { value: "school_9_10", label: "Class 9 or 10" },
          { value: "school_11_12", label: "Class 11 or 12" },
          { value: "diploma", label: "Diploma, polytechnic or ITI" },
          { value: "degree", label: "Degree (BA, BSc, BTech, MBBS…)" },
          { value: "postgraduate", label: "Master's or higher" },
          { value: "other", label: "Something else" },
        ],
      },
      {
        key: "is_first_year_student",
        type: "yesno",
        label: "Are you in the first year of your course?",
        options: YES_NO_UNSURE,
        condition: isStudent,
        help: "Say yes if you joined directly in the second year (lateral entry).",
      },
      {
        key: "receives_other_scholarship",
        type: "yesno",
        label: "Do you already get another government scholarship?",
        options: YES_NO_UNSURE,
        condition: isStudent,
      },
    ],
  },
  {
    id: "household",
    title: "Your household",
    fields: [
      {
        key: "social_category",
        type: "radio",
        label: "Social category",
        options: [
          { value: "general", label: "General" },
          { value: "obc", label: "OBC" },
          { value: "sc", label: "SC" },
          { value: "st", label: "ST" },
          { value: "ews", label: "EWS (Economically Weaker Section)" },
          { value: "dnt", label: "DNT (Denotified or Nomadic Tribe)" },
          {
            value: "safai_mitra",
            label: "Safai Mitra (sanitation worker or waste picker)",
          },
          {
            value: "minority",
            label: "Minority (Muslim, Christian, Sikh, Buddhist, Jain, Parsi)",
          },
          { value: "unsure", label: "Prefer not to say" },
        ],
        whyWeAsk:
          "Some scholarships are only for SC, ST, OBC or minority students. Your answer never leaves this device.",
      },
      {
        key: "caste_certificate",
        type: "radio",
        label: "Do you also hold one of these certificates?",
        condition: hasNoCasteYet,
        options: [
          { value: "sc", label: "SC" },
          { value: "st", label: "ST" },
          { value: "obc", label: "OBC" },
          { value: "dnt", label: "DNT (Denotified or Nomadic Tribe)" },
          { value: "none", label: "None of these" },
          { value: "unsure", label: "Not sure" },
        ],
      },
      {
        key: "has_bpl_card",
        type: "yesno",
        label: "Is your family on the BPL list, or do you hold a BPL, Antyodaya or priority ration card?",
        options: YES_NO_UNSURE,
        whyWeAsk:
          "Pension and cooking-gas schemes use the BPL list. Since we can't check the list itself, a “yes” makes those verdicts “likely eligible”, to be confirmed at the office.",
      },
      {
        key: "house_type",
        type: "radio",
        label: "What kind of house do you live in?",
        options: [
          { value: "kutcha", label: "Kutcha", description: "Mud, thatch, or other temporary materials" },
          { value: "pucca", label: "Pucca", description: "Brick, cement, or concrete" },
          { value: "none", label: "No house", description: "Homeless, or in a temporary shelter" },
          { value: "unsure", label: "Not sure" },
        ],
      },
      {
        key: "family_owns_pucca_house",
        type: "yesno",
        label: "Does anyone in your family own a pucca house anywhere in India?",
        options: YES_NO_UNSURE,
        help: "A rented house does not count.",
      },
      {
        key: "has_lpg_connection",
        type: "yesno",
        label: "Does your household already have an LPG gas connection?",
        options: YES_NO_UNSURE,
      },
      {
        key: "owns_motorized_vehicle",
        type: "yesno",
        label: "Does anyone in the family own a motorised vehicle — a car, tractor, or two-wheeler?",
        options: YES_NO_UNSURE,
        help: "A few schemes use this to identify better-off households.",
      },
      {
        key: "household_has_listed_assets",
        type: "yesno",
        label: "Does your household have a fridge, a landline phone, farm machinery, or a Kisan Credit Card with a limit of ₹50,000 or more?",
        options: YES_NO_UNSURE,
        help: "Say yes if you have any one of these.",
      },
    ],
  },
  {
    id: "family",
    title: "You and your family",
    fields: [
      {
        key: "has_bank_account",
        type: "yesno",
        label: "Do you have a bank account?",
        options: YES_NO_UNSURE,
        help: "Insurance and pension schemes pay through a bank account.",
      },
      {
        key: "family_member_in_govt_service",
        type: "yesno",
        label: "Is anyone in your family a serving or retired government employee?",
        options: YES_NO_UNSURE,
        help: "Some schemes exclude government-employee families.",
      },
      {
        key: "receives_govt_pension_over_10k",
        type: "yesno",
        label: "Does anyone in the family receive a government pension of ₹10,000 or more a month?",
        options: YES_NO_UNSURE,
      },
      {
        key: "govt_job_is_group_d",
        type: "yesno",
        label: "Is that job, or was it, Multi Tasking Staff, Class IV or Group D?",
        options: YES_NO_UNSURE,
        condition: (a) =>
          a.family_member_in_govt_service === "yes" || a.receives_govt_pension_over_10k === "yes",
        help: "For example peon, sweeper, guard or helper. PM-KISAN still accepts these families.",
      },
      {
        key: "receives_other_govt_pension",
        type: "yesno",
        label: "Do you already receive a pension under another state or central government scheme — old-age, widow, disability or similar?",
        options: YES_NO_UNSURE,
        help: "Uttar Pradesh's widow and divyang pensions are not paid alongside another government pension.",
      },
      {
        key: "has_daughter",
        type: "yesno",
        label: "Do you have a daughter?",
        options: YES_NO_UNSURE,
      },
      {
        key: "daughter_age",
        type: "number",
        label: "How old is your youngest daughter?",
        help: "In completed years. Put 0 for a baby.",
        condition: (a) => a.has_daughter === "yes",
        min: 0,
        max: 60,
        placeholder: "e.g. 4",
      },
      {
        key: "number_of_children",
        type: "number",
        label: "How many children are in your family?",
        optional: true,
        min: 0,
        max: 20,
        placeholder: "e.g. 2",
        condition: (a) => a.has_daughter === "yes",
        help: "Uttar Pradesh's Kanya Sumangala Yojana is for families with at most two children.",
      },
      {
        key: "is_pregnant",
        type: "yesno",
        label: "Are you pregnant, or have you had a baby in the last 9 months?",
        options: YES_NO_UNSURE,
        condition: (a) => a.gender === "female" && !(Number(a.age) > 55),
      },
      {
        key: "earlier_children",
        type: "number",
        label: "How many children did you already have before this baby?",
        help: "Put 0 if this is your first child.",
        condition: (a) => a.is_pregnant === "yes",
        min: 0,
        max: 20,
        placeholder: "e.g. 0",
      },
      {
        key: "disability_percent",
        type: "number",
        label: "If you live with a disability, what percentage is on your certificate?",
        help: "Different schemes start at 40% and at 80%.",
        core: true,
        options: [{ value: "0", label: "I have no disability" }],
        optional: true,
        min: 0,
        max: 100,
        placeholder: "e.g. 80",
      },
      {
        key: "disability_type",
        type: "select",
        label: "Which category is on the disability certificate?",
        condition: (a) => Number(a.disability_percent) > 0,
        optional: true,
        whyWeAsk:
          "Some disability schemes apply only to specific categories named in the National Trust Act. Leave this blank if you're not sure.",
        options: [
          { value: "", label: "Prefer not to say / not sure" },
          { value: "autism", label: "Autism" },
          { value: "cerebral_palsy", label: "Cerebral palsy" },
          { value: "intellectual_disability", label: "Intellectual disability" },
          { value: "multiple_disabilities", label: "Multiple disabilities" },
          { value: "other", label: "Another disability" },
        ],
      },
      {
        key: "bereavement_event",
        type: "yesno",
        label: "Has the main earner of your family passed away?",
        options: YES_NO_UNSURE,
        whyWeAsk:
          "The National Family Benefit Scheme gives a one-time payment to a poor family whose primary breadwinner has died. We ask only to check that scheme.",
      },
      {
        key: "family_situation",
        type: "multi",
        label: "Does any of this fit your family?",
        help: "Choose all that fit. Include someone who has died.",
        options: [
          { value: "tb", label: "Being treated for TB" },
          { value: "cancer", label: "Being treated for cancer" },
          { value: "serious", label: "Another life-threatening illness" },
          { value: "leprosy", label: "Disability from leprosy" },
          { value: "lost_parent", label: "A child who has lost a mother or father" },
          { value: "no_toilet", label: "No proper toilet of our own at home" },
          { value: "construction", label: "A registered construction worker (labour card)" },
          { value: "factory", label: "A factory or shop worker on ₹15,000 a month or less" },
          { value: "player", label: "A player picked for a district, state or India team" },
          { value: "none", label: "None of these" },
        ],
        whyWeAsk:
          "There is separate money for each of these. Your answer never leaves this device.",
      },
      {
        key: "family_service",
        type: "multi",
        label: "Has anyone in your family served in one of these?",
        help: "Choose all that fit. Include someone who has died.",
        options: [
          { value: "army", label: "Army, Navy or Air Force" },
          { value: "capf", label: "CRPF, BSF, CISF, ITBP, SSB or Assam Rifles" },
          { value: "police", label: "State police" },
          { value: "rpf", label: "Railway Protection Force" },
          { value: "freedom_fighter", label: "Freedom struggle" },
          { value: "none", label: "None of these" },
        ],
      },
      {
        key: "help_wanted",
        type: "multi",
        label: "Are you looking for any of these?",
        help: "Loans, courses and savings accounts are shown only if you want them.",
        options: [
          { value: "business", label: "A loan to start or grow a business" },
          { value: "training", label: "A skill course, apprenticeship or new job" },
          { value: "savings", label: "A safe place to save money" },
          { value: "abroad", label: "Studying abroad" },
          { value: "research", label: "A PhD or research" },
          { value: "none", label: "None of these" },
        ],
      },
      {
        key: "is_pmjay_priority_category",
        type: "yesno",
        label: "Is your family in a deprived or priority group — for example landless labourers, or listed in the SECC survey?",
        options: YES_NO_UNSURE,
        help: "Ayushman Bharat health cover uses these categories. “Not sure” is fine — many families are listed without knowing.",
      },
    ],
  },
];

/** Every answer key the wizard can produce — the allow-list for imported
 * case files. */
export const ANSWER_KEYS: ReadonlySet<string> = new Set([
  ...STEPS.flatMap((step) => step.fields.map((field) => field.key)),
  // Asked by earlier versions; old links and case files still carry them.
  "is_post_matric_student",
  "single_girl_child",
]);

export const FIELDS: FieldDef[] = STEPS.flatMap((step) => step.fields);

/** Steps that apply for the current answers (conditions evaluated live). */
export function visibleSteps(answers: Answers): StepDef[] {
  return STEPS.filter((step) => !step.condition || step.condition(answers));
}

export function visibleFields(step: StepDef, answers: Answers): FieldDef[] {
  return step.fields.filter((f) => !f.condition || f.condition(answers));
}

/** Facts settled by one choice of a question with several answers. Once the
 * question is answered, a choice left out is a real "no". */
export const CHOICE_FACTS: Record<string, Record<string, keyof UserProfile>> = {
  occupation: {
    farmer: "is_farmer",
    artisan: "is_artisan",
    daily_wage: "is_daily_wage",
    self_employed: "is_self_employed",
    unemployed: "is_unemployed",
    weaver: "is_handloom_weaver",
    fisher: "is_fisher",
    animals: "keeps_animals",
    sanitation: "is_sanitation_worker",
    plantation: "is_plantation_worker",
    artist: "is_performing_artist",
  },
  help_wanted: {
    business: "wants_business",
    training: "wants_training",
    savings: "wants_savings",
    abroad: "wants_study_abroad",
    research: "wants_research",
  },
  family_situation: {
    tb: "has_tb_patient",
    cancer: "has_cancer_patient",
    serious: "has_serious_illness",
    leprosy: "has_leprosy_disability",
    lost_parent: "child_lost_parent",
    no_toilet: "has_no_toilet",
    construction: "has_construction_worker_card",
    factory: "has_factory_worker_under_15k",
    player: "played_for_state_or_country",
  },
  family_service: {
    army: "is_ex_serviceman_family",
    capf: "is_capf_family",
    police: "is_state_police_family",
    rpf: "is_rpf_family",
    freedom_fighter: "is_freedom_fighter_family",
  },
};

function choiceFacts(answers: Answers): Partial<UserProfile> {
  const facts: Record<string, boolean | null> = {};
  for (const [question, choices] of Object.entries(CHOICE_FACTS)) {
    const chosen = selected(answers[question]);
    for (const [option, fact] of Object.entries(choices))
      facts[fact] = chosen.length === 0 ? null : chosen.includes(option);
  }
  return facts;
}

const toBool = (v: AnswerValue): boolean | null =>
  v === "yes" ? true : v === "no" ? false : null;

/** The one work label a few rules compare with. Farming, vending, crafts and
 * study have their own facts, so an employment status wins over them. */
const WORK_PRIORITY = [
  "govt_service", "salaried", "daily_wage", "self_employed", "homemaker",
  "retired", "unemployed", "farmer", "street_vendor", "artisan", "weaver", "fisher", "animals",
  "plantation", "sanitation", "artist", "student", "other",
];

/** Map answers onto the engine's profile. An unanswered question stays null. */
export function answersToProfile(answers: Answers): UserProfile {
  const num = (key: string): number | null => {
    const v = answers[key];
    return typeof v === "number" && Number.isFinite(v) ? v : null;
  };
  const str = (key: string): string | null => {
    const v = answers[key];
    return typeof v === "string" && v && v !== "unsure" ? v : null;
  };
  const bool = (key: string): boolean | null => toBool(answers[key] ?? null);

  const work = selected(answers.occupation);
  /** Not choosing "street vendor" once work is answered is a real "no". */
  const works = (kind: string): boolean | null =>
    work.length === 0 ? null : work.includes(kind);
  /** A follow-up about one kind of work: "no" when they don't do that work. */
  const ofWork = (kind: string, key: string): boolean | null =>
    works(kind) === false ? (bool(key) ?? false) : bool(key);

  const marital = str("marital_status");
  const occupation = WORK_PRIORITY.find((w) => work.includes(w)) ?? null;
  const daughterAge = num("daughter_age");

  return settleFacts({
    age: num("age"),
    gender: str("gender"),
    marital_status: marital === "divorced_separated" ? "divorced" : marital,
    state: str("state"),
    area: str("area"),
    occupation: occupation ? occupation.replace(/_/g, " ") : null,
    is_farmer_with_land: ofWork("farmer", "is_farmer_with_land"),
    annual_family_income_inr: num("annual_family_income_inr"),
    applicant_monthly_income_inr: num("applicant_monthly_income_inr"),
    member_earns_over_10k: bool("member_earns_over_10k"),
    social_category: str("social_category"),
    caste_group: hasNoCasteYet(answers)
      ? str("caste_certificate") === "none" ? "general" : str("caste_certificate")
      : str("social_category"),
    has_bpl_card: bool("has_bpl_card"),
    disability_percent: num("disability_percent"),
    has_bank_account: bool("has_bank_account"),
    pays_income_tax: bool("pays_income_tax"),
    applicant_pays_income_tax: bool("applicant_pays_income_tax"),
    has_pf_esi_or_nps: bool("has_pf_esi_or_nps"),
    is_student: works("student"),
    study_level: str("study_level") as UserProfile["study_level"],
    is_first_year_student: bool("is_first_year_student"),
    receives_other_scholarship: bool("receives_other_scholarship"),
    is_post_matric_student: bool("is_post_matric_student"),
    has_daughter: bool("has_daughter"),
    daughter_age: bool("has_daughter") === false ? null : daughterAge,
    number_of_children: num("number_of_children"),
    is_pregnant:
      str("gender") === "male" || (num("age") ?? 0) > 55 ? false : bool("is_pregnant"),
    earlier_children: num("earlier_children"),
    family_member_in_govt_service:
      works("govt_service") === true ? true : bool("family_member_in_govt_service"),
    receives_govt_pension_over_10k: bool("receives_govt_pension_over_10k"),
    govt_job_is_group_d: bool("govt_job_is_group_d"),
    holds_constitutional_or_political_post: bool("holds_constitutional_or_political_post"),
    is_practicing_registered_professional: bool("is_practicing_registered_professional"),
    cultivates_crops: ofWork("farmer", "cultivates_crops"),
    has_land_ownership_or_tenure_docs: bool("has_land_ownership_or_tenure_docs"),
    house_type: str("house_type") as UserProfile["house_type"],
    family_owns_pucca_house: bool("family_owns_pucca_house"),
    owns_motorized_vehicle: bool("owns_motorized_vehicle"),
    household_has_listed_assets: bool("household_has_listed_assets"),
    is_pmjay_priority_category: bool("is_pmjay_priority_category"),
    has_lpg_connection: bool("has_lpg_connection"),
    is_street_vendor: works("street_vendor"),
    has_vending_certificate_or_lor: bool("has_vending_certificate_or_lor"),
    is_vishwakarma_trade_artisan: ofWork("artisan", "is_vishwakarma_trade_artisan"),
    single_girl_child: bool("single_girl_child"),
    disability_type: str("disability_type") as UserProfile["disability_type"],
    bereavement_event: bool("bereavement_event"),
    receives_other_govt_pension: bool("receives_other_govt_pension"),
    ...choiceFacts(answers),
  });
}

/** URL-safe answer encoding for save/resume codes and shareable report links. */
export function encodeAnswers(answers: Answers): string {
  const compact = Object.fromEntries(
    Object.entries(answers).filter(([, v]) => v !== null && v !== ""),
  );
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeAnswers(code: string): Answers | null {
  try {
    const b64 = code.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(b64);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return null;
    const entries = Object.entries(parsed as Record<string, unknown>).filter(
      ([, v]) => typeof v === "string" || typeof v === "number",
    );
    return Object.fromEntries(entries) as Answers;
  } catch {
    return null;
  }
}
