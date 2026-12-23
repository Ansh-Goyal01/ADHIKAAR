/** English UI strings — the canonical dictionary that defines the key shape.
 * Wizard question text is NOT duplicated here: wizard.ts is its canonical
 * source and other locales overlay it (see `WizardOverlay` in ../index).
 */

export const en = {
  nav: {
    howItWorks: "How it works",
    exploreSchemes: "Explore schemes",
    trust: "Trust & sources",
    about: "About",
    checkEligibility: "Check eligibility",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    language: "Language",
  },
  footer: {
    explore: "Explore",
    sources: "Sources",
    myscheme: "myScheme (Government of India)",
    sourceCode: "Source code on GitHub",
    copyrightNote:
      "Scheme text belongs to the Government of India and is reproduced from public official sources. No personal data is collected or stored.",
    disclaimer:
      "Adhikaar explains eligibility using official scheme documents. It is informational only — not legal advice — and final decisions rest with the implementing authorities. Always confirm on the official portal before acting.",
  },
  common: {
    skipToContent: "Skip to content",
    continue: "Continue",
    back: "Back",
    choose: "Choose",
  },
  assisted: {
    toggle: "Assisted mode",
    on: "Assisted mode: on",
    lead:
      "For a CSC / Jan Seva Kendra operator helping someone apply. Mark the documents you have seen for yourself — this adds a note beside the result and never changes it. On a shared computer, export the case and clear it when you're done.",
    checksTitle: "Operator: documents seen",
    checksLead:
      "Tick only what you have seen in person. The verdict above stays the rules engine's own.",
    documentSeen: "Document seen —",
    noteLabel: "Short operator note",
    notePlaceholder: "e.g. BPL card no. checked (optional)",
    badge: "Verified by operator: {seen} of {total}",
    verifiedBy: "Verified by operator:",
    handoffTitle: "Operator hand-off",
    handoffConfirmed: "Facts confirmed by the operator",
    handoffNoneConfirmed: "None yet.",
    handoffPending: "Still to be confirmed at the office",
    handoffMissing: "Documents still missing",
    handoffNoneMissing: "None — every listed document is in hand.",
    handoffNext: "Where to go next (from the official page)",
    handoffNoOffline:
      "The official page lists no in-person steps — apply online at the official link below.",
  },
  caseFile: {
    title: "Case file",
    haveFile: "Have a case file from an earlier check?",
    lead:
      "Keep this check — answers, document ticks and operator notes — to pick up later or move between a phone and a CSC computer. No name or ID number is stored, and nothing leaves this device unless you export it.",
    saveOnDevice: "Save this case on this device.",
    saveOnDeviceHelp: "Next time, you'll see what changed since this check.",
    sharedComputer:
      "Assisted mode: this case is not saved on this computer. Export it to hand it over, then clear it.",
    export: "Export case file",
    import: "Open a case file",
    clear: "Clear from this device",
    importInvalid:
      "That file isn't an Adhikaar case file, or it has been changed. Nothing was loaded.",
    imported: "Case file opened — checking again with its answers.",
    savedToast: "This case will be kept on this device.",
    unsavedToast: "This case is no longer kept on this device.",
    clearedToast: "Cleared — nothing from this case is left on this device.",
    changedTitle: "What changed since {date}",
    noChanges: "No verdict has changed since then.",
    unlocked: "Newly within reach",
    added: "New for you",
    lost: "No longer matching",
    changed: "Other changes",
  },
  demo: {
    heading: "Try a demo",
    lead: "See the full result for a sample person.",
    widow: "Widow, rural Uttar Pradesh",
    student: "OBC student, Lucknow",
    vendor: "Street vendor, Kanpur",
  },
  check: {
    openCount: "{count} still possible",
    fitCount: "{count} fit so far",
    outCount: "{count} ruled out",
    stateOpen: "Possible",
    stateFit: "Fits",
    stateOut: "Ruled out",
    left: "About {count} questions left",
    decides: "This decides {schemes}.",
    decidesMore: "This decides {schemes} and {count} more.",
    seeResults: "See my results",
    seeNow: "See results so far",
    skip: "Skip this question",
    perMonth: "a month",
    perYear: "a year",
    yearEcho: "That is {amount} a year.",
    done: "That is all we need",
    doneLead: "No other question would change your results.",
    yourAnswers: "Your answers",
    startOver: "Start again",
    private: "Your answers stay on this device. Nothing is sent.",
    register: "{count} schemes we check",
    registerLead: "Schemes are crossed out as you answer.",
    otherWays: "Other ways to start",
  },
  report: {
    fitOne: "1 scheme fits your answers",
    fitMany: "{count} schemes fit your answers",
    fitNone: "No scheme fits yet",
    fitLead:
      "Worked out on your device from the official rules. The office makes the final decision.",
    youSaid: "You told us",
    allMet: "All conditions met",
    confirmOne: "Confirm 1 thing",
    confirmMany: "Confirm {count} things",
    why: "How your answers compare",
    needs: "Scheme needs",
    you: "You said",
    confirmTitle: "Confirm before you apply",
    confirmLead: "If any of these is not true for you, the scheme may refuse.",
    officialWords: "Official wording",
    notFit: "Does not fit",
    notFitLead: "The answer that ruled each one out.",
    closed: "No longer open",
    closedLead: "Official sources say these are not taking new applications.",
    seeInstead: "Look at {scheme} instead",
    undecided: "Still undecided",
    undecidedLead: "Answer these and your results update at once.",
    moreTools: "More you can do",
    atLeast: "{value} or more",
    atMost: "{value} or less",
    under: "under {value}",
    between: "{min} to {max}",
    not: "not {value}",
    or: "or",
    notAnswered: "Not answered",
    englishNote: "Official wording and some notes are shown in English.",
  },
  wizardChrome: {
    loading: "Loading your questions…",
    saveResume: "Save & resume later",
    resumeCode: "Your code",
    restore: "Restore my answers",
    resumeInvalid: "That code doesn't look right. Check it and try again.",
    resumeWelcome: "Welcome back — your answers are restored.",
    codeCopied: "Code copied. Paste it here later to carry on.",
    codeIs: "Your code: {code}",
    fillRequired: "Please fill this in before continuing.",
    chooseAnswer: "Please choose an answer — “Not sure” is always fine.",
    numberRange: "Please enter a number between {min} and {max}.",
    yes: "Yes",
    no: "No",
    notSure: "Not sure",
  },
  results: {
    print: "Print or save as PDF",
    copyLink: "Copy shareable link",
    shareWhatsApp: "Share on WhatsApp",
    whatsappMessage: "My Adhikaar result: the government schemes that fit my answers, and why.",
    changeAnswers: "Change my answers",
    linkCopied: "Link copied — anyone with it sees this report, so share with care.",
    linkCopyFailed: "Couldn't copy automatically — you can copy the address bar instead.",
    emptyTitle: "No answers to check yet",
    emptyBody:
      "Answer a few questions first. It takes about three minutes, and your answers stay on this device.",
    emptyAction: "Check your eligibility",
    valueTitle: "What this could be worth",
    valueTotal: "about {amount} a year",
    valuePerYear: "{amount} a year",
    valueCover: "{amount} insurance cover",
    valueOneTime: "{amount} one-time",
    valueVaries: "amount varies",
    valueNotSummed: "not in the total — government pensions are usually not paid together",
    valueNote:
      "Estimates from the official benefit text, shown only where a person has verified the amount against it. The implementing office's calculation is always final.",
    checklistTitle: "Documents to gather",
    checklistLead:
      "Everything the schemes above ask for, in one list — tick items off as you collect them. Printed, the empty boxes make a checklist you can carry to the office.",
  },
  packet: {
    open: "Prepare application",
    hide: "Hide application packet",
    title: "Application packet",
    lead:
      "Everything to get ready for this scheme: your details, the documents its official page lists, and its official steps.",
    worksheetTitle: "Your details — generic worksheet",
    worksheetLead:
      "Fields most application forms ask for. This is not the scheme's official form — copy these onto the real one.",
    fields: {
      name: "Full name (as on Aadhaar)",
      age: "Age",
      gender: "Gender",
      social_category: "Social category",
      annual_family_income_inr: "Yearly family income",
      state: "State",
      area: "Village or city",
      has_bpl_card: "BPL card",
      has_bank_account: "Bank account",
    },
    toFill: "to fill in",
    filledFromCheck:
      "Filled values come from your answers in this check; the blanks are yours to complete.",
    yes: "Yes",
    no: "No",
    documentsTitle: "Documents the official page lists",
    documentsProgress: "{have} of {total} ready",
    noDocumentsListed:
      "The official page doesn't list documents — confirm at the office before you go.",
    askAtOffice: "Ask the office or the scheme helpline where to get this.",
    stepsTitle: "How to apply — official steps",
    stepsSource: "Steps are quoted from the official scheme page, in its own order.",
    noStepsListed:
      "The official page doesn't describe the application steps — check it or ask at the office.",
    modes: {
      online: "Apply online",
      offline: "Apply in person",
      csc: "Apply at a Common Service Centre (CSC)",
      other: "How to apply",
    },
    beforeYouGo: "Before you go, confirm:",
    print: "Print packet",
    share: "Share on WhatsApp",
    shareHeading: "Application packet from Adhikaar:",
    shareMissing: "Still to collect:",
    shareAllDocuments: "All listed documents are ready.",
    priorityTitle: "Get these documents first",
    priorityLead: "Ranked by how many of your schemes each document unlocks.",
    priorityItem: "{document}: needed for {count} of your {total} schemes",
    priorityAllInHand:
      "You've ticked every common document your schemes ask for. Check each scheme's list below for anything specific to it.",
    priorityUnlisted:
      "{count} of your schemes don't list documents on their official page — confirm those at the office.",
    haveIt: "I have it",
  },
  nearMiss: {
    title: "Close to qualifying",
    bodyEligible: "This is the only condition you don’t meet. You meet all the others.",
    bodyLikely:
      "This is the only condition you don’t meet. The rest look fine, but the office still has to confirm some of them.",
  },
  whatIf: {
    title: "What if things were different?",
    lead:
      "Try a different age, income or BPL card and see which results would change. Your result above stays as it is.",
    age: "Age",
    income: "Annual family income (₹)",
    bplCard: "Has a BPL card",
    noChange: "No result changes with these values.",
    changesHeading: "Results that would change",
  },
  feedback: {
    title: "Report a problem with this report",
    lead:
      "Tell us what looks wrong. This opens a public GitHub issue with your words filled in, and you press submit there.",
    category: "What kind of problem?",
    categories: {
      wrong_verdict: "A verdict looks wrong",
      missing_scheme: "A scheme is missing",
      translation: "A translation is off",
      documents: "Documents or steps are outdated",
      other: "Something else",
    },
    scheme: "Which scheme?",
    schemeNone: "Not about one scheme",
    message: "What went wrong?",
    noPii: "Anyone can read it, so leave out names, phone numbers and ID numbers.",
    submit: "Continue on GitHub",
  },
  card: {
    officialPage: "Official scheme page",
  },
  verdicts: {
    eligible: "You appear eligible",
    likely_eligible: "Likely eligible",
    need_more_info: "Needs one more detail",
    not_eligible: "Not eligible for this one",
  },
  readAloud: {
    listen: "Listen to this section",
    stop: "Stop reading aloud",
  },
  family: {
    addMember: "Add a family member",
    addMemberHelp:
      "One report for the whole household: add a family member and the shared details — income, home, ration card — carry over, so only their personal questions remain.",
    entitledTitle: "Together, your family may be entitled to {count} benefits",
    noEntitlementTitle: "We couldn't confirm an entitlement for the family yet",
    lead:
      "Each person was checked separately against the same official rules — household facts were shared, everything personal is their own answers. Every verdict below is cited, exactly as in a single report.",
    memberLabel: "Family member {n}",
    noneForMember: "No scheme matched for this member — circumstances change, and so can this.",
    notMatchedCount: "{count} schemes didn't match for this member.",
  },
  chips: {
    yearsOld: "{age} years old",
    income: "₹{amount}/year family income",
    bplCard: "BPL card",
    ownsFarmland: "owns farmland",
    cultivatesCrops: "cultivates crops",
    disability: "{percent}% disability",
    hasBankAccount: "has bank account",
    noIncomeTax: "no income tax",
    paysIncomeTax: "pays income tax",
    govtJobInFamily: "govt job in family",
    ownsVehicle: "owns vehicle",
    noLpg: "no LPG connection",
    vendingCertificate: "vending certificate",
    daughter: "daughter, {age}",
    children: "{count} children in family",
    otherGovtPension: "already draws a govt pension",
    house: {
      kutcha: "kutcha house",
      pucca: "pucca house",
    },
  },
  docGuides: {
    title: "How to get these documents",
    lead:
      "Practical notes for the documents your schemes ask for. Fees and timelines vary by state — treat these as typical, not exact.",
    whereLabel: "Where",
    costLabel: "Cost",
    timeLabel: "Time",
    aadhaar: {
      name: "Aadhaar card",
      where:
        "Any Aadhaar Seva Kendra or Common Service Centre (CSC); book or locate one on uidai.gov.in.",
      cost: "First enrolment is free; most updates cost about ₹50.",
      time:
        "Enrolment takes minutes; the card arrives by post within about 30 days. The enrolment slip works as proof sooner.",
    },
    bank_account: {
      name: "Bank account / passbook",
      where:
        "Any bank branch, India Post Payments Bank, or a banking correspondent. Ask for a Jan Dhan (PMJDY) account — zero balance, no charges.",
      cost: "Free for Jan Dhan accounts.",
      time: "Usually opened the same day with Aadhaar.",
    },
    caste_certificate: {
      name: "Caste / category certificate",
      where: "Your tehsil / SDM office, or your state’s e-district portal online.",
      cost: "Free to about ₹50 depending on the state.",
      time: "Typically 2–4 weeks.",
    },
    income_certificate: {
      name: "Income certificate",
      where: "Tehsil / revenue office, or your state’s e-district portal.",
      cost: "Nominal (usually under ₹50).",
      time:
        "Typically 1–3 weeks. Note: most states treat it as valid for 6–12 months, so check yours is current.",
    },
    bpl_card: {
      name: "BPL listing",
      where:
        "Your gram panchayat or the district food & civil supplies office keeps the BPL / SECC list; ask them to check your family’s inclusion.",
      cost: "Checking the list is free.",
      time:
        "The check itself is quick; adding a family to the list is a state process that can take much longer.",
    },
    ration_card: {
      name: "Ration card",
      where:
        "Your state food & civil supplies department — online portal or the local ration office.",
      cost: "Free to nominal, by state.",
      time: "Typically 2–4 weeks.",
    },
    land_records: {
      name: "Land records (khasra / khatauni)",
      where:
        "Your patwari or tehsil office; most states also give instant online copies on their bhulekh / land-records portal.",
      cost: "Online copies are free or a few rupees; certified copies cost a small fee.",
      time: "Online: immediate. Certified copy: a few days.",
    },
    disability_certificate: {
      name: "Disability certificate / UDID",
      where:
        "The medical board at a government hospital; apply for the UDID card on swavlambancard.gov.in.",
      cost: "Free.",
      time: "A few weeks including the medical assessment.",
    },
    photo: {
      name: "Passport-size photographs",
      where: "Any photo studio.",
      cost: "About ₹30–100 for a set.",
      time: "Same day.",
    },
    age_proof: {
      name: "Proof of age / birth certificate",
      where:
        "The municipal body or gram panchayat where the birth was registered; a school-leaving certificate usually also works.",
      cost: "Free to nominal.",
      time: "Typically 1–2 weeks for a fresh copy.",
    },
    residence_proof: {
      name: "Residence / domicile certificate",
      where: "Tehsil office or your state’s e-district portal.",
      cost: "Nominal.",
      time: "Typically 1–3 weeks.",
    },
    death_certificate: {
      name: "Death certificate",
      where: "The municipal body or gram panchayat where the death was registered.",
      cost: "Free to nominal (first copy is often free).",
      time: "Typically 1–2 weeks.",
    },
  },
  catalog: {
    title: "Explore the schemes",
    lead:
      "Benefits, official text and sources for every scheme here. The check covers {schemeCount} of them today.",
    searchLabel: "Search schemes",
    searchPlaceholder: "Search by name or benefit",
    filterCategoryLabel: "Filter by category",
    filterAudienceLabel: "Filter by who it's for",
    filterLevelLabel: "Filter by central or state scheme",
    allLevels: "Central and state",
    centralSchemes: "Central schemes",
    stateScheme: "State scheme — {state}",
    allCategories: "All categories",
    everyone: "Everyone",
    showing: "Showing {shown} of {total} schemes",
    emptyTitle: "No schemes match",
    emptyBody: "Try a different word, or clear the filters — every scheme will come back.",
    emptyClear: "Clear search and filters",
    individualsOnly: "Individuals only",
    comingSoon: "Check coming soon",
    categories: {
      farmers: "Farming",
      pension: "Pensions",
      insurance: "Insurance",
      health: "Health",
      housing: "Housing",
      education: "Education",
      livelihood: "Livelihood",
      household: "Household",
      savings: "Savings",
    },
    audiences: {
      women: "Women & daughters",
      farmers: "Farmers",
      workers: "Workers & vendors",
      students: "Students",
      seniors: "Older adults",
      disability: "Persons with disabilities",
      families: "Low-income families",
    },
  },
  marketing: {
    home: {
      heroTitle: "Find out which government schemes you can get",
      heroLead:
        "Answer a few plain questions. Adhikaar checks the official rules of {schemeCount} central and Uttar Pradesh schemes, and shows you why each one fits or doesn’t.",
      ctaCheck: "Check your eligibility",
      ctaHow: "See how it works",
      heroNote: "Free. No login. About 3 minutes.",
      sampleTitle: "What a result looks like",
      sampleLead: "Black is what the scheme asks for. Blue is what this person said.",
      demoFits: "{count} schemes fit",
      howTitle: "How it works",
      step1Title: "Tell us about yourself",
      step1Body:
        "A few plain questions about your age, work and home. No login and no documents. Your answers stay on this device.",
      step2Title: "We check the official rules",
      step2Body:
        "Each condition comes from the government’s own text and is checked one by one. Nothing is guessed, and no AI decides.",
      step3Title: "You see why, and what to do next",
      step3Body:
        "For each scheme: what it asks for beside what you said, the papers to gather, the official steps, and what to confirm at the office.",
    },
    about: {
      title: "Adhikaar means “right” — because that’s what these are",
      intro1:
        "India runs some of the largest welfare programmes in the world, but knowing what you’re entitled to still takes expertise most people don’t have: the rules live across portals and PDFs, in language written for administrators. Many entitlements go unclaimed not because people don’t qualify, but because they never find out they do.",
      intro2:
        "Adhikaar is an attempt to close that gap carefully. It answers one question — “what am I entitled to?” — for {schemeCount} central and Uttar Pradesh schemes, in plain language, with every claim traceable to the government’s own text, and then helps prepare the application. It would rather say “not sure, ask this at the office” than be confidently wrong.",
      openTitle: "Open source, verifiable",
      openBody:
        "The whole system is open: the rules files (one clause of official text per rule), the evaluation dataset and results, and this site. If you find a rule that’s wrong or out of date, you can point at the exact line — and fix it.",
      linkSource: "Source code and rule files on GitHub",
      linkMyscheme: "myScheme — the official scheme portal",
      privacyTitle: "Privacy, simply",
      privacyBody:
        "There are no accounts and no database of people. The rules run inside your browser, so your answers are never sent to us. They stay on your device, in a link you choose to share, or in a case file you save yourself.",
      finePrintTitle: "The honest fine print",
      contactTitle: "Contact",
      contactBody: "Found a mistake in a rule, or want to help cover more schemes?",
      contactLink: "Open an issue on GitHub",
      contactEnd: "— corrections are the most valuable contribution this project can get.",
      closing: "Find out what you’re owed.",
    },
    trust: {
      title: "Every answer, traced to its source",
      intro:
        "Adhikaar decides eligibility from the government’s own words, not a summary of them. Every rule is written from an official clause and carries a link to the exact scheme page it came from. This page shows the provenance of the whole rule base — and how we know it’s still current.",
      lastCheckedLabel: "Sources last verified",
      neverChecked: "not yet run",
      statSchemes: "schemes monitored",
      statSchemesNote: "official pages re-fetched and diffed against our audited copy",
      statRules: "clause-cited rules",
      statRulesNote: "each one links to the exact government source",
      statDrift: "drifted since audit",
      statDriftNote: "official text that changed and is queued for human review",
      howTitle: "How freshness is checked",
      howBody:
        "A monitor re-fetches every myScheme-sourced page, cleans it the same way as our committed copy, and diffs the meaning-bearing sections. Wording changes in eligibility, exclusions, benefits, or documents are flagged for a human to re-audit before any verdict relies on them.",
      tableTitle: "Provenance by scheme",
      tableCaption:
        "Live schemes the eligibility check decides on. Each links to its official source and rule breakdown.",
      colScheme: "Scheme",
      colRules: "Cited rules",
      colStatus: "Source status",
      colSource: "Official source",
      statusVerified: "Verified {date}",
      statusDrift: "Changed — under review",
      statusUncovered: "Not auto-monitored",
      viewRules: "View rules",
      openSource: "Official page",
      disclaimer:
        "“Verified” means the official page text matched our audited copy on the last monitor run — not that eligibility was individually re-confirmed. Government text can change at any time; always confirm on the official portal before acting.",
      ctaTitle: "See a full rule-by-rule breakdown for any scheme.",
      ctaLink: "Browse all schemes",
    },
    lifeEvents: {
      relevantTitle: "This check covers, among others:",
      ctaNote: "About 3 minutes · No login · Answers stay on your device",
      startCheck: "Start the check",
      widowedTitle: "Support after losing your spouse",
      widowedLead:
        "A monthly widow pension and survivor benefits exist, but many go unclaimed simply because nobody says so at the office. Answer a few plain questions and see exactly what you can claim — every answer backed by the official rules.",
      pregnantTitle: "Expecting a child? Check what support you can claim now",
      pregnantLead:
        "Health cover and family-support schemes have specific windows — some must be claimed during pregnancy or soon after birth. A few questions show what applies to you, with the official text to take along.",
      farmerTitle: "Farming a small holding? Some support is yours by right",
      farmerLead:
        "Income support, crop insurance, and pension schemes exist for farming families — with exclusions that are hard to guess. Check which ones your household can actually claim, cited to the official rules.",
      studentTitle: "Scholarships your family may be missing",
      studentLead:
        "Post-matric scholarships and education support depend on category, income, and course — rules that are easy to misread. Answer for the student in your family and see what applies, with sources.",
      seniorTitle: "Past 60? A monthly pension may already be yours",
      seniorLead:
        "Old-age pensions are small but real, and the eligibility rules are precise. Two minutes of questions show whether you or a parent can claim one — and exactly what to take to the office.",
      disabilityTitle: "Living with a disability? Check your entitlements",
      disabilityLead:
        "Disability pensions and support schemes depend on the certified disability percentage and a few facts about your household. See what the official rules say you can claim.",
    },
    howItWorks: {
      title: "Built so you can check its work",
      intro:
        "Adhikaar does not use AI to decide who qualifies. Each condition in the official text is written down as a rule, and the rules run on your own phone or computer.",
      pipelineTitle: "From your answers to a result",
      pipe1Title: "You answer a few questions",
      pipe1Body:
        "Only the ones that can still change your result are asked. Your answers stay on your device.",
      pipe2Title: "Official conditions become rules",
      pipe2Body:
        "{ruleCount} conditions from {schemeCount} schemes. Each one is kept beside the official sentence it comes from, with a link to the source.",
      pipe3Title: "The rules decide",
      pipe3Body:
        "Each condition comes out as met, not met or not known. “Not known” becomes a question. It is never a guess.",
      pipe4Title: "What we can’t check, we tell you",
      pipe4Body:
        "Some conditions only you or the office can confirm. They are listed under “Confirm before you apply”, and until then the result never says that all conditions are met.",
      pipe5Title: "You see why",
      pipe5Body: "Every result shows what the scheme asks for beside what you said.",
      measuredTitle: "How we test it",
      measuredLead:
        "We keep {people} sample people whose correct answers were worked out by hand, and run the rules against them on every change.",
      statWrongYes: "told “yes” by mistake",
      statWrongNo: "told “no” by mistake",
      statChecks: "checks in total",
      measuredNote:
        "This is a small test, written by the people who built Adhikaar. It does not prove that every rule is right for everyone.",
      limitsTitle: "What this can’t do yet",
      limitCoverage:
        "It checks {schemeCount} central and Uttar Pradesh schemes. India has thousands more, so “does not fit” here never means that no help exists.",
      limitStates: "Of the state schemes, only Uttar Pradesh’s are covered so far.",
      limitSelfReported:
        "It takes your answers as true. The office checks your papers and makes the final decision.",
      limitReview: "Rules changed in December 2026 have not yet been read by a second person.",
      limitLanguages:
        "Every language except English was translated by machine and is waiting for a native speaker’s review.",
      closing: "The best way to understand it is to try it.",
    },
  },
} as const;

/** Every key is optional in other languages: a missing one shows in English.
 * tests/i18n.test.mts lists what may be missing. */
type Translated<T> = { [K in keyof T]?: T[K] extends string ? string : Translated<T[K]> };
export type UiDict = Translated<typeof en>;
