/** Bengali (à¦¬à¦¾à¦‚à¦²à¦¾) â€” MACHINE-TRANSLATED, pending native-speaker review.
 *
 * Generated 2026-07-18 by scripts/generate_locales.py through the
 * backend translation pipeline (disk-cached, canonical values copied through).
 * Coverage: all strings translated. Do not hand-edit strings here without also
 * recording the review in the vault sign-off notes; regenerate with:
 *   node frontend/scripts/i18n-export.mts
 *   backend/.venv/Scripts/python.exe -X utf8 -u scripts/generate_locales.py
 */

import type { UiDict } from "./en";
import type { WizardOverlay } from "../overlay";

export const bn: UiDict = {
  "nav": {
    "trust": "Trust & sources",
    "howItWorks": "এটি কীভাবে কাজ করে",
    "exploreSchemes": "স্কিমগুলি অন্বেষণ করুন",
    "about": "সম্পর্কে",
    "checkEligibility": "যোগ্যতা পরীক্ষা করুন",
    "openMenu": "মেনু খুলুন",
    "closeMenu": "মেনু বন্ধ করুন",
    "language": "ভাষা"
  },
  "footer": {
    "explore": "অন্বেষণ করুন",
    "sources": "উত্স",
    "myscheme": "আমার স্কিম (ভারত সরকার)",
    "sourceCode": "গিটহাবে সোর্স কোড",
    "copyrightNote": "স্কিম পাঠ্য ভারত সরকারের অন্তর্গত এবং সরকারী উত্স থেকে পুনরুত্পাদিত। কোনো ব্যক্তিগত তথ্য সংগ্রহ বা সংরক্ষণ করা হয় না।",
    "disclaimer": "অধিকার সরকারী স্কিম নথি ব্যবহার করে যোগ্যতা ব্যাখ্যা করে। এটি শুধুমাত্র তথ্যপূর্ণ — আইনি পরামর্শ নয় — এবং চূড়ান্ত সিদ্ধান্তগুলি বাস্তবায়নকারী কর্তৃপক্ষের সাথে বিশ্রাম করে। সর্বদা অফিসিয়াল পোর্টালে কাজ করার আগে নিশ্চিত করুন।"
  },
  "common": {
    "skipToContent": "বিষয়বস্তুতে যান",
    "edit": "সম্পাদনা করুন",
    "continue": "চালিয়ে যান",
    "back": "ফিরে যান",
    "tryAgain": "আবার চেষ্টা করুন",
    "choose": "বেছে নিন"
  },
  "wizardChrome": {
    "loading": "আপনার প্রশ্নগুলি লোড হচ্ছে…",
    "stepOf": "মোট {total} এর মধ্যে {current} ধাপ",
    "review": "আপনার উত্তরগুলি পরীক্ষা করুন",
    "reviewLead": "আমরা আপনার প্রতিবেদন তৈরি করার আগে একটি দ্রুত পর্যালোচনা। আপনি যা ইচ্ছা পরিবর্তন করতে পারেন।",
    "defaultLead": "আপনি যা পারেন তা উত্তর দিন — “নিশ্চিত নই” সর্বদা অনুমোদিত, এবং কিছুই সংরক্ষণ করা হয় না।",
    "whyWeAsk": "আমরা কেন জিজ্ঞাসা করি",
    "saveResume": "সংরক্ষণ করুন এবং পরে পুনরায় শুরু করুন",
    "getReport": "আমার প্রতিবেদন পান",
    "haveCode": "আপনার কাছে একটি পুনরায় শুরু করার কোড আছে?",
    "resumeCode": "পুনরায় শুরু করার কোড",
    "resumeHelp": "আপনি যেখানে থামলেন সেখান থেকে পিক আপ করার জন্য আগে অনুলিপি করা কোডটি পেস্ট করুন।",
    "resumePlaceholder": "আপনার কোড পেস্ট করুন",
    "restore": "আমার উত্তরগুলি পুনরুদ্ধার করুন",
    "neverMind": "চিন্তা করবেন না",
    "resumeInvalid": "সেই কোডটি সঠিক মনে হচ্ছে না। এটি পরীক্ষা করুন এবং আবার চেষ্টা করুন।",
    "resumeWelcome": "আবার স্বাগত — আপনার উত্তরগুলি পুনরুদ্ধার করা হয়েছে।",
    "codeCopied": "আপনার বিরতি কোড অনুলিপি করা হয়েছে — এটি যেকোনো সময় এখানে পেস্ট করুন চালিয়ে যেতে।",
    "codeIs": "আপনার বিরতি কোড: {code}",
    "fillRequired": "অনুগ্রহ করে চালিয়ে যাওয়ার আগে এটি পূরণ করুন।",
    "chooseAnswer": "অনুগ্রহ করে একটি উত্তর বেছে নিন — \"নিশ্চিত নয়\" সর্বদা ঠিক আছে।",
    "numberRange": "অনুগ্রহ করে {min} এবং {max} এর মধ্যে একটি সংখ্যা প্রবেশ করুন।",
    "yes": "হ্যাঁ",
    "no": "না",
    "notSure": "নিশ্চিত নয়"
  },
  "results": {
    "preparing": "আপনার প্রতিবেদন প্রস্তুত করা হচ্ছে",
    "preparingBody": "{count} স্কিমের অফিসিয়াল নিয়মগুলির বিরুদ্ধে আপনার উত্তরগুলি পরীক্ষা করা হচ্ছে — এটি সাধারণত অর্ধেক মিনিটেরও কম সময় নেয়।",
    "reportLabel": "যোগ্যতা প্রতিবেদন",
    "entitledTitleOne": "আপনি ১টি স্কিমের জন্য যোগ্য হতে পারেন",
    "entitledTitleMany": "আপনি {count} স্কিমের জন্য যোগ্য হতে পারেন",
    "noEntitlementTitle": "আমরা এখনও কোনও সুবিধা নিশ্চিত করতে পারিনি",
    "entitledLead": "আপনি যা বলেছেন এবং আমাদের আনুষ্ঠানিক নিয়ম অনুসারে, এখানে আপনার অবস্থা — ঠিক কেন, কী নিয়ে আসতে হবে এবং কোথায় আবেদন করতে হবে।",
    "moreInfoLead": "কয়েকটি স্কিমের জন্য একটি বিশদ বিবরণ প্রয়োজন — সেগুলি নীচে তালিকাভুক্ত করা হয়েছে যা ঠিক কী নিশ্চিত করতে হবে।",
    "noneLead": "আপনি যা বলেছেন তার উপর ভিত্তি করে, {count} কভার করা স্কিমগুলির মধ্যে কোনটিই মেলেনি — কারণগুলি নীচে রয়েছে এবং সেগুলি যে নিয়মগুলির উপর নির্ভর করে তা লিঙ্ক করা আছে।",
    "print": "প্রিন্ট বা পিডিএফ হিসাবে সংরক্ষণ করুন",
    "copyLink": "শেয়ারেবল লিঙ্ক কপি করুন",
    "shareWhatsApp": "হোয়াটসঅ্যাপে শেয়ার করুন",
    "whatsappMessage": "অধিকার থেকে আমার প্রকল্পের যোগ্যতার প্রতিবেদন — প্রতিটি রায় ব্যাখ্যা করা হয়েছে এবং সরকারি নিয়মাবলী উল্লেখ করে:",
    "changeAnswers": "আমার উত্তর পরিবর্তন করুন",
    "linkCopied": "লিঙ্ক কপি করা হয়েছে — এটি দেখতে যারা এটি পাবে, তাই সাবধানে শেয়ার করুন।",
    "linkCopyFailed": "স্বয়ংক্রিয়ভাবে কপি করতে পারিনি — আপনি অ্যাড্রেস বারটি কপি করতে পারেন।",
    "entitledSection": "আপনি যোগ্য বলে মনে হচ্ছে",
    "entitledSectionLead": "সম্ভাব্য হিসাবে চিহ্নিত রায়গুলি সেই তথ্যের উপর নির্ভর করে যা অফিস যাচাই করবে, যেমন BPL তালিকা।",
    "moreInfoSection": "পরীক্ষা করার যোগ্য — একটি বিবরণ নেই",
    "moreInfoSectionLead": "আমরা অনুমান করার চেয়ে জিজ্ঞাসা করতে পছন্দ করি। প্রতিটি কার্ডে ঠিক কী নিশ্চিত করতে হবে তা বলা আছে।",
    "notEligibleSection": "এখন মেলেনি",
    "notEligibleSectionLead": "প্রতিটি কার্ড সেই নির্দিষ্ট নিয়মটি দেখায় যা পূরণ করা হয়নি — পরিস্থিতি পরিবর্তন হয় এবং এটিও পরিবর্তন হতে পারে।",
    "emptyTitle": "এখনও পর্যন্ত কোনও উত্তর পরীক্ষা করার জন্য নেই",
    "emptyBody": "আপনার পরিস্থিতি সম্পর্কে প্রথমে আমাদের বলুন — এটি প্রায় তিন মিনিট সময় নেয়, এবং কিছুই সংরক্ষণ করা হয় না।",
    "emptyAction": "আপনার যোগ্যতা পরীক্ষা করুন",
    "errorTitle": "আমরা আপনার প্রতিবেদন শেষ করতে পারিনি",
    "errorFallback": "কিছু অপ্রত্যাশিত ভুল হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
    "needInfoTitle": "আপনার প্রতিবেদনের আগে আরও একটি জিনিস",
    "needInfoFallback": "আপনি কি আপনার বয়স, কাজ এবং পরিবারের আয় সম্পর্কে একটু বেশি ভাগ করে নেবেন?",
    "yourAnswer": "আপনার উত্তর",
    "plainWords": "সরল শব্দগুলি নিখুঁত।",
    "typeAnswer": "আপনার উত্তর টাইপ করুন",
    "continueToReport": "আমার প্রতিবেদনে চালিয়ে যান",
    "valueTitle": "এর সম্ভাব্য মূল্য কত",
    "valueTotal": "প্রতি বছর প্রায় {amount}",
    "valuePerYear": "প্রতি বছর {amount}",
    "valueCover": "{amount} বীমা সুরক্ষা",
    "valueOneTime": "{amount} এককালীন",
    "valueVaries": "পরিমাণ ভিন্ন হতে পারে",
    "valueNote": "আনুষ্ঠানিক সুবিধার পাঠ্য থেকে অনুমান, শুধুমাত্র যেখানে একজন ব্যক্তি এর সাথে পরিমাণ যাচাই করেছেন সেখানেই দেখানো হয়েছে। বাস্তবায়নকারী অফিসের গণনা সর্বদা চূড়ান্ত।",
    "checklistTitle": "সংগ্রহ করার জন্য নথি",
    "checklistLead": "উপরের প্রকল্পগুলির জন্য যা যা প্রয়োজন, তার একটি তালিকা — আপনি সংগ্রহ করার সময় প্রতিটি আইটেম টিক দিন। প্রিন্ট করা হলে, খালি বাক্সগুলি একটি চেকলিস্ট তৈরি করবে যা আপনি অফিসে নিয়ে যেতে পারবেন।"
  },
  "nearMiss": {
    "title": "যোগ্যতার কাছাকাছি",
    "bodyEligible": "এটি একমাত্র নিয়ম যা আপনি পূরণ করেন না — অন্যান্য সমস্ত প্রয়োজনীয়তা ঠিক আছে।",
    "bodyLikely": "এটি একমাত্র নিয়ম যা আপনি পূরণ করেন না — অন্য সবকিছু ঠিক আছে, যা অফিস দ্বারা যাচাই করা তথ্যের উপর নির্ভর করে।",
    "needAgeAtLeast": "এটি {value} বছর বয়স থেকে প্রযোজ্য হবে।",
    "needAgeAtMost": "এটি {value} বছর বয়স পর্যন্ত প্রযোজ্য।",
    "needIncomeAtMost": "এর জন্য বার্ষিক পারিবারিক আয় ₹{amount} বা তার কম হওয়া প্রয়োজন।",
    "needIncomeAtLeast": "এর জন্য বার্ষিক পারিবারিক আয় কমপক্ষে ₹{amount} হওয়া প্রয়োজন।",
    "ruleAsks": "যে নিয়মটি নির্ধারণ করে:"
  },
  "whatIf": {
    "title": "যদি পরিস্থিতি ভিন্ন হতো?",
    "lead": "একটি ভিন্ন বয়স, আয়, অথবা একটি BPL card দিয়ে চেষ্টা করুন এবং দেখুন কোন রায়গুলি পরিবর্তিত হবে — একই সরকারি নিয়মগুলির বিরুদ্ধে যাচাই করা হয়েছে। আপনার উপরের রিপোর্টটি অক্ষত থাকবে এবং কিছুই সংরক্ষণ করা হবে না।",
    "age": "বয়স",
    "income": "বার্ষিক পারিবারিক আয় (₹)",
    "bplCard": "একটি BPL card আছে",
    "run": "দেখুন কি পরিবর্তন হয়",
    "running": "নিয়মগুলি পরীক্ষা করা হচ্ছে…",
    "noChange": "এই মানগুলির সাথে কোনো রায় পরিবর্তন হয় না।",
    "changesHeading": "যে রায়গুলি পরিবর্তিত হবে",
    "error": "সিমুলেশন চালানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
  },
  "feedback": {
    "title": "এই প্রতিবেদন নিয়ে একটি সমস্যার কথা জানান",
    "lead": "কোনো ভুল রায়, খারাপ অনুবাদ, অথবা পুরোনো নথিপত্রের তালিকা দেখেছেন? আমাদের জানান — এটি সরাসরি রক্ষণাবেক্ষণকারীদের কাছে যাবে।",
    "category": "কী ধরনের সমস্যা?",
    "categories": {
      "wrong_verdict": "একটি রায় ভুল মনে হচ্ছে",
      "missing_scheme": "একটি প্রকল্প অনুপস্থিত",
      "translation": "একটি অনুবাদ ভুল",
      "documents": "নথিপত্র বা পদক্ষেপগুলি পুরানো",
      "other": "অন্য কিছু"
    },
    "scheme": "কোন প্রকল্প?",
    "schemeNone": "একটি প্রকল্প সম্পর্কে নয়",
    "message": "কী ভুল হয়েছে?",
    "noPii": "অনুগ্রহ করে আপনার নাম, ফোন নম্বর বা কোনো আইডি নম্বর দেবেন না — রিপোর্টগুলি বেনামী রাখা হয় এবং শনাক্তকারীগুলি স্বয়ংক্রিয়ভাবে মুছে ফেলা হয়।",
    "submit": "রিপোর্ট পাঠান",
    "sending": "পাঠানো হচ্ছে...",
    "sent": "ধন্যবাদ — আপনার প্রতিবেদনটি নথিভুক্ত করা হয়েছে।",
    "error": "আপনার প্রতিবেদনটি পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
  },
  "card": {
    "why": "কেন — সরকারী পাঠ্যের উপর ভিত্তি করে",
    "confirm": "নিশ্চিত করতে, নিশ্চিত করুন: ",
    "beforeApply": "আপনি আবেদন করার আগে — এই রায়টি অফিস যাচাই করবে এমন তথ্যের উপর নির্ভর করে:",
    "documents": "আপনার প্রয়োজনীয় নথিগুলি",
    "howToApply": "আবেদন করার উপায়",
    "officialPage": "সরকারী পরিকল্পনা পৃষ্ঠা"
  },
  "verdicts": {
    "eligible": "আপনি যোগ্য বলে মনে হচ্ছে",
    "likely_eligible": "সম্ভবত যোগ্য",
    "need_more_info": "আরও একটি বিবরণ প্রয়োজন",
    "not_eligible": "এই সুবিধার জন্য যোগ্য নয়"
  },
  "readAloud": {
    "listen": "এই অংশটি শুনুন",
    "stop": "উচ্চস্বরে পড়া বন্ধ করুন"
  },
  "voice": {
    "speak": "কথা বলে উত্তর দিন",
    "stop": "শোনা থামুন"
  },
  "family": {
    "addMember": "পরিবারের একজন সদস্য যোগ করুন",
    "addMemberHelp": "একটি প্রতিবেদন পুরো পরিবারের জন্য: একজন পরিবারের সদস্য যোগ করুন এবং ভাগ করা বিবরণগুলি - আয়, বাড়ি, রেশন কার্ড - বহন করে, তাই শুধুমাত্র তাদের ব্যক্তিগত প্রশ্নগুলি অবশিষ্ট থাকে।",
    "reportLabel": "পরিবার অধিকার প্রতিবেদন",
    "entitledTitle": "একসাথে, আপনার পরিবার {count} সুবিধাগুলির জন্য যোগ্য হতে পারে",
    "noEntitlementTitle": "আমরা এখনও পরিবারের জন্য একটি অধিকার নিশ্চিত করতে পারিনি",
    "lead": "প্রত্যেক ব্যক্তিকে আলাদাভাবে একই সরকারী নিয়মের বিরুদ্ধে পরীক্ষা করা হয়েছিল - পরিবারের তথ্যগুলি ভাগ করা হয়েছিল, সবকিছু ব্যক্তিগত তাদের নিজস্ব উত্তর। নীচের প্রতিটি রায় উদ্ধৃত, ঠিক একটি প্রতিবেদনের মতোই।",
    "memberLabel": "পরিবারের সদস্য {n}",
    "needInfo": "এই সদস্যের পরীক্ষা শেষ করতে আরেকটি বিবরণ প্রয়োজন:",
    "noneForMember": "এই সদস্যের জন্য কোন স্কিম মেলেনি - পরিস্থিতি পরিবর্তন হয়, এবং এটি পরিবর্তন হতে পারে।",
    "notMatchedCount": "{count} স্কিম এই সদস্যের জন্য মেলেনি।"
  },
  "chips": {
    "heading": "আপনি যা বলেছেন তার উপর ভিত্তি করে",
    "ariaLabel": "এই প্রতিবেদনটি কোন তথ্যের উপর ভিত্তি করে",
    "yearsOld": "{age} বছর বয়সী",
    "income": "₹{amount}/বছর পরিবারের আয়",
    "bplCard": "বিপিএল কার্ড",
    "ownsFarmland": "কৃষিজমির মালিক",
    "cultivatesCrops": "ফসল চাষ করে",
    "disability": "{percent}% প্রতিবন্ধী",
    "hasBankAccount": "ব্যাংক অ্যাকাউন্ট আছে",
    "noIncomeTax": "কোন আয়কর নেই",
    "paysIncomeTax": "আয়কর প্রদান করে",
    "govtJobInFamily": "পরিবারে সরকারি চাকরি",
    "ownsVehicle": "যানবাহনের মালিক",
    "noLpg": "এলপিজি সংযোগ নেই",
    "streetVendor": "পথ বিক্রেতা",
    "vendingCertificate": "বিক্রয় প্রশংসাপত্র",
    "artisan": "ঐতিহ্যবাহী শিল্পী",
    "postMatricStudent": "মাধ্যমিকোত্তর ছাত্র",
    "student": "ছাত্র",
    "daughter": "কন্যা, {age}",
    "gender": {
      "female": "মহিলা",
      "male": "পুরুষ",
      "other": "অন্য লিঙ্গ"
    },
    "marital": {
      "single": "অবিবাহিত",
      "married": "বিবাহিত",
      "widowed": "বিধবা",
      "divorced": "বিবাহবিচ্ছেদ"
    },
    "area": {
      "rural": "গ্রামীণ এলাকা",
      "urban": "শহুরে এলাকা"
    },
    "house": {
      "kutcha": "কাঁচা বাড়ি",
      "pucca": "পাকা বাড়ি"
    },
    "occupation": {
      "farmer": "কৃষক",
      "street vendor": "পথ বিক্রেতা",
      "artisan": "ঐতিহ্যবাহী শিল্পী",
      "daily wage": "দিনমজুর",
      "salaried": "বেতনভুক্ত (বেসরকারি)",
      "govt service": "সরকারি চাকরি",
      "self employed": "স্বনিয়োজিত",
      "homemaker": "গৃহিণী",
      "student": "ছাত্র",
      "retired": "অবসরপ্রাপ্ত",
      "unemployed": "বর্তমানে কাজ করছেন না",
      "other": "অন্যান্য কাজ"
    }
  },
  "docGuides": {
    "title": "এই নথিগুলি কীভাবে পাবেন",
    "lead": "আপনার প্রকল্পগুলির জন্য প্রয়োজনীয় নথিগুলির জন্য ব্যবহারিক নোট। ফি এবং সময়সীমা রাজ্য অনুযায়ী ভিন্ন হতে পারে — এগুলিকে সাধারণ হিসাবে বিবেচনা করুন, সঠিক হিসাবে নয়।",
    "whereLabel": "কোথায়",
    "costLabel": "খরচ",
    "timeLabel": "সময়",
    "aadhaar": {
      "name": "আধার কার্ড",
      "where": "যেকোনো Aadhaar Seva Kendra বা Common Service Centre (CSC); uidai.gov.in-এ একটি বুক করুন বা খুঁজুন।",
      "cost": "প্রথম নথিভুক্তি বিনামূল্যে; বেশিরভাগ আপডেটের খরচ প্রায় ₹50।",
      "time": "নথিভুক্তিতে কয়েক মিনিট সময় লাগে; কার্ডটি প্রায় 30 দিনের মধ্যে ডাকযোগে এসে পৌঁছায়। নথিভুক্তির স্লিপটি দ্রুত প্রমাণপত্র হিসেবে কাজ করে।"
    },
    "bank_account": {
      "name": "ব্যাঙ্ক অ্যাকাউন্ট / পাসবুক",
      "where": "যেকোনো ব্যাঙ্ক শাখা, India Post Payments Bank, বা একজন ব্যাঙ্কিং করেসপন্ডেন্ট। একটি Jan Dhan (PMJDY) অ্যাকাউন্টের জন্য জিজ্ঞাসা করুন — শূন্য ব্যালেন্স, কোনো চার্জ নেই।",
      "cost": "Jan Dhan অ্যাকাউন্টের জন্য বিনামূল্যে।",
      "time": "সাধারণত একই দিনে আধার দিয়ে খোলা হয়।"
    },
    "caste_certificate": {
      "name": "জাতি / বিভাগ প্রশংসাপত্র",
      "where": "আপনার তহসিল / এসডিএম অফিস, অথবা আপনার রাজ্যের ই-জেলা পোর্টাল অনলাইন।",
      "cost": "রাজ্য অনুযায়ী প্রায় ₹50 পর্যন্ত বিনামূল্যে।",
      "time": "সাধারণত ২-৪ সপ্তাহ।"
    },
    "income_certificate": {
      "name": "আয় প্রশংসাপত্র",
      "where": "তহসিল / রাজস্ব অফিস, অথবা আপনার রাজ্যের ই-জেলা পোর্টাল।",
      "cost": "নামমাত্র (সাধারণত ₹50 এর নিচে)।",
      "time": "সাধারণত 1–3 সপ্তাহ। মনে রাখবেন: বেশিরভাগ রাজ্য এটিকে 6–12 মাসের জন্য বৈধ বলে মনে করে, তাই আপনারটি বর্তমান কিনা তা পরীক্ষা করুন।"
    },
    "bpl_card": {
      "name": "বিপিএল তালিকা",
      "where": "আপনার গ্রাম পঞ্চায়েত বা জেলা খাদ্য ও বেসামরিক সরবরাহ অফিস বিপিএল / এসইসিসি তালিকা রাখে; তাদের কাছে আপনার পরিবারের অন্তর্ভুক্তি পরীক্ষা করতে বলুন।",
      "cost": "তালিকা পরীক্ষা করা বিনামূল্যে।",
      "time": "নিজেই পরীক্ষা করা দ্রুত; তালিকায় একটি পরিবার যোগ করা একটি রাজ্যের প্রক্রিয়া যা অনেক বেশি সময় নিতে পারে।"
    },
    "ration_card": {
      "name": "রেশন কার্ড",
      "where": "আপনার রাজ্য খাদ্য ও বেসামরিক সরবরাহ বিভাগ — অনলাইন পোর্টাল বা স্থানীয় রেশন অফিস।",
      "cost": "রাজ্য অনুসারে বিনামূল্যে বা নামমাত্র।",
      "time": "সাধারণত ২-৪ সপ্তাহ।"
    },
    "land_records": {
      "name": "জমির রেকর্ড (খসরা / খাতাউনি)",
      "where": "আপনার পতওয়ারি বা তহসিল অফিস; বেশিরভাগ রাজ্যও তাদের ভূলেখ / জমির রেকর্ড পোর্টালে অনলাইন অনুলিপি দেয়।",
      "cost": "অনলাইন অনুলিপি বিনামূল্যে বা কয়েক টাকা; প্রমাণিত অনুলিপির জন্য একটি ছোট ফি দিতে হয়।",
      "time": "অনলাইন: তাত্ক্ষণিক। প্রমাণিত অনুলিপি: কয়েক দিন।"
    },
    "disability_certificate": {
      "name": "প্রতিবন্ধী প্রশংসাপত্র / ইউডিআইডি",
      "where": "সরকারি হাসপাতালের চিকিৎসা বোর্ড; swavlambancard.gov.in এ ইউডিআইডি কার্ডের জন্য আবেদন করুন।",
      "cost": "বিনামূল্যে।",
      "time": "কয়েক সপ্তাহ যার মধ্যে চিকিৎসা মূল্যায়ন অন্তর্ভুক্ত।"
    },
    "photo": {
      "name": "পাসপোর্ট-আকারের ছবি",
      "where": "যেকোনো ফটো স্টুডিও।",
      "cost": "প্রায় ₹30–100 একটি সেটের জন্য।",
      "time": "একই দিন।"
    },
    "age_proof": {
      "name": "বয়স / জন্ম নিবন্ধন প্রমাণ",
      "where": "পৌরসভা বা গ্রাম পঞ্চায়েত যেখানে জন্ম নিবন্ধিত; একটি স্কুল ছাড়ার শংসাপত্র সাধারণত কাজ করে।",
      "cost": "নিখুঁত মূল্যহীন থেকে নামমাত্র।",
      "time": "সাধারণত ১-২ সপ্তাহের জন্য একটি নতুন কপি।"
    },
    "residence_proof": {
      "name": "আবাসস্থল / বাসস্থান প্রমাণপত্র",
      "where": "তহসিল অফিস বা আপনার রাজ্যের ই-জেলা পোর্টাল।",
      "cost": "নামমাত্র।",
      "time": "সাধারণত ১-৩ সপ্তাহ।"
    },
    "death_certificate": {
      "name": "মৃত্যু প্রমাণপত্র",
      "where": "পৌরসভা বা গ্রাম পঞ্চায়েত যেখানে মৃত্যু নিবন্ধিত হয়েছে।",
      "cost": "নামমাত্র থেকে বিনামূল্যে (প্রথম কপি প্রায়শই বিনামূল্যে)।",
      "time": "সাধারণত ১-২ সপ্তাহ"
    }
  },
  "marketing": {
    "trust": {
      "title": "Every answer, traced to its source",
      "intro": "Adhikaar decides eligibility from the government’s own words, not a summary of them. Every rule is written from an official clause and carries a link to the exact scheme page it came from. This page shows the provenance of the whole rule base — and how we know it’s still current.",
      "lastCheckedLabel": "Sources last verified",
      "neverChecked": "not yet run",
      "statSchemes": "schemes monitored",
      "statSchemesNote": "official pages re-fetched and diffed against our audited copy",
      "statRules": "clause-cited rules",
      "statRulesNote": "each one links to the exact government source",
      "statDrift": "drifted since audit",
      "statDriftNote": "official text that changed and is queued for human review",
      "howTitle": "How freshness is checked",
      "howBody": "A monitor re-fetches every myScheme-sourced page, cleans it the same way as our committed copy, and diffs the meaning-bearing sections. Wording changes in eligibility, exclusions, benefits, or documents are flagged for a human to re-audit before any verdict relies on them.",
      "tableTitle": "Provenance by scheme",
      "tableCaption": "Live schemes the eligibility check decides on. Each links to its official source and rule breakdown.",
      "colScheme": "Scheme",
      "colRules": "Cited rules",
      "colStatus": "Source status",
      "colSource": "Official source",
      "statusVerified": "Verified {date}",
      "statusDrift": "Changed — under review",
      "statusUncovered": "Not auto-monitored",
      "viewRules": "View rules",
      "openSource": "Official page",
      "disclaimer": "“Verified” means the official page text matched our audited copy on the last monitor run — not that eligibility was individually re-confirmed. Government text can change at any time; always confirm on the official portal before acting.",
      "ctaTitle": "See a full rule-by-rule breakdown for any scheme.",
      "ctaLink": "Browse all schemes"
    },
    "home": {
      "heroTitle": "ঠিক কী সরকারি সহায়তা আপনি পাওয়ার যোগ্য তা খুঁজে বের করুন",
      "heroLead": "কয়েকটি সহজ প্রশ্নের উত্তর দিন। অধিকার {schemeCount}টি কেন্দ্রীয় সরকারি প্রকল্পের সরকারি নিয়মগুলি পরীক্ষা করে এবং তার কাজ দেখায় — প্রতিটি দাবি সরকারের নিজস্ব কথার সাথে সংযুক্ত।",
      "ctaCheck": "আপনার যোগ্যতা পরীক্ষা করুন",
      "ctaHow": "দেখুন এটি কিভাবে কাজ করে",
      "heroNote": "বিনামূল্যে · কোনো লগইন নেই · প্রায় 3 মিনিট সময় লাগে",
      "trustGrounded": "সরকারি নথির উপর ভিত্তি করে",
      "trustCited": "প্রতিটি দাবির উৎস উল্লেখ করা হয়েছে",
      "trustCovered": "{schemeCount}টি কেন্দ্রীয় প্রকল্প অন্তর্ভুক্ত",
      "trustOpenSource": "মুক্ত উৎস",
      "howTitle": "এটি কীভাবে কাজ করে",
      "howLead": "আপনার পরিস্থিতি থেকে একটি প্রতিবেদন পর্যন্ত যা আপনি রাখতে পারবেন, তিনটি ধাপে।",
      "stepLabel": "ধাপ {number}",
      "step1Title": "আপনার সম্পর্কে আমাদের বলুন",
      "step1Body": "আপনার বয়স, কাজ এবং পরিবার সম্পর্কে কিছু সহজ প্রশ্ন। কোনো লগইন, কোনো নথি এবং কিছুই সংরক্ষণ করা হয় না।",
      "step2Title": "আমরা সরকারি নিয়মাবলী যাচাই করি",
      "step2Body": "আপনার উত্তরগুলি প্রতিটি প্রকল্পের প্রকৃত যোগ্যতার শর্তগুলির সাথে যাচাই করা হয় — সরকারি নিজস্ব লেখা থেকে তৈরি নিয়মাবলী দ্বারা, অনুমান করে নয়।",
      "step3Title": "আপনি একটি তথ্যসূত্র সহ প্রতিবেদন পাবেন",
      "step3Body": "প্রতিটি প্রকল্পের জন্য: কেন আপনি যোগ্য, আপনি কী পাবেন, কোন নথিগুলি আনতে হবে এবং কোথায় আবেদন করতে হবে — প্রতিটি দাবি তার সরকারি উৎসের সাথে সংযুক্ত।",
      "differentTitle": "বেশিভাগ টুল অনুসন্ধান করে এবং সারসংক্ষেপ করে। অধিকার সিদ্ধান্ত নেয় — এবং তা প্রমাণ করে।",
      "differentBody1": "একটি চ্যাটবট যা কেবল প্রকল্পের পাঠ্য পুনরুদ্ধার করে, তা আত্মবিশ্বাসী শোনাতে পারে এবং তবুও ভুল হতে পারে — এবং একটি ভুল “আপনি যোগ্য” বাস্তব মানুষের বাস্তব সময় এবং আশা নষ্ট করে। অধিকার ভিন্নভাবে কাজ করে: প্রতিটি যোগ্যতার নিয়ম সরকারি ধারা থেকে লেখা হয়, আপনার উত্তরগুলি সেই নিয়মগুলির বিরুদ্ধে নির্দিষ্টভাবে পরীক্ষা করা হয়, এবং আপনি এটি দেখার আগে একজন যাচাইকারী ব্যাখ্যার প্রতিটি বাক্য উৎসের বিরুদ্ধে নিশ্চিত করে।",
      "differentBody2": "যখন আমরা একই ক্ষেত্রে উভয় পদ্ধতি পরীক্ষা করেছিলাম, তখন সাধারণ ভাষার এআই এমন 16টি অধিকার উদ্ভাবন করেছিল যা বিদ্যমান ছিল না।",
      "differentBody2Strong": "অধিকারের নিয়ম ইঞ্জিন শূন্য উদ্ভাবন করেছে।",
      "differentBody2End": "এবং যখন এটির পর্যাপ্ত তথ্য থাকে না, তখন এটি জিজ্ঞাসা করে — এটি কখনও অনুমান করে না।",
      "flowSituation": "আপনার পরিস্থিতি",
      "flowRetrieved": "সরকারি পাঠ্য থেকে পুনরুদ্ধার করা সরকারি নিয়মাবলী",
      "flowDecides": "নির্দিষ্ট নিয়ম ইঞ্জিন সিদ্ধান্ত নেয়",
      "flowVerifier": "যাচাইকারী প্রতিটি দাবি উৎসের সাথে মিলিয়ে দেখেন।",
      "flowCited": "উদ্ধৃত উত্তর আপনি রাখতে পারেন।",
      "readFull": "সম্পূর্ণ ব্যাখ্যা পড়ুন।",
      "closingTitle": "তিন মিনিট। কোনো লগইন নেই। একটি রিপোর্ট যা আপনি অফিসে নিয়ে যেতে পারেন।"
    },
    "about": {
      "title": "অধিকার মানে “অধিকার” — কারণ এগুলোই তো অধিকার।",
      "intro1": "ভারত বিশ্বের বৃহত্তম কিছু কল্যাণমূলক কর্মসূচি পরিচালনা করে, কিন্তু আপনি কিসের অধিকারী তা জানতে এখনও এমন দক্ষতার প্রয়োজন যা বেশিরভাগ মানুষের নেই: নিয়মগুলি বিভিন্ন পোর্টাল এবং PDF-এ, প্রশাসকদের জন্য লেখা ভাষায় থাকে। অনেক অধিকার দাবিহীন থেকে যায় কারণ মানুষ যোগ্য নয় বলে নয়, বরং তারা কখনও জানতে পারে না যে তারা যোগ্য।",
      "intro2": "অধিকার সাবধানে সেই ব্যবধান পূরণ করার একটি প্রচেষ্টা। এটি একটি প্রশ্নের উত্তর দেয় — “আমি কিসের অধিকারী?” — {schemeCount}টি কেন্দ্রীয় প্রকল্পের জন্য, সহজ ভাষায়, প্রতিটি দাবি সরকারের নিজস্ব পাঠ্যের সাথে যাচাইযোগ্য। এটি আত্মবিশ্বাসের সাথে ভুল হওয়ার চেয়ে বরং বলবে “নিশ্চিত নই, অফিসে জিজ্ঞাসা করুন”।",
      "openTitle": "ওপেন সোর্স, যাচাইযোগ্য।",
      "openBody": "সমগ্র সিস্টেমটি খোলা: নিয়ম ফাইল (প্রতিটি নিয়মের জন্য একটি অফিসিয়াল পাঠ), মূল্যায়ন ডেটাসেট এবং ফলাফল, এবং এই সাইট। যদি আপনি একটি নিয়ম খুঁজে পান যা ভুল বা সময়ের বাইরে, আপনি সঠিক লাইনটিতে নির্দেশ করতে পারেন — এবং এটি ঠিক করতে পারেন।",
      "linkSource": "গিটহাবে সোর্স কোড এবং নিয়ম ফাইল",
      "linkMyscheme": "আমার স্কিম — অফিসিয়াল স্কিম পোর্টাল",
      "privacyTitle": "গোপনীয়তা, সহজভাবে",
      "privacyBody": "কোনো অ্যাকাউন্ট এবং লোকেদের ডাটাবেস নেই। আপনার উত্তরগুলি আপনার ব্রাউজারে এবং আপনি যে লিঙ্ক বা রিজুম কোডটি রাখার জন্য বেছে নেন তাতে বাস করে; তারা শুধুমাত্র আপনার প্রতিবেদন গণনা করার জন্য যোগ্যতা ইঞ্জিনে পাঠানো হয় এবং সেখানে সংরক্ষণ করা হয় না।",
      "finePrintTitle": "সৎ ছোট মুদ্রণ",
      "contactTitle": "যোগাযোগ",
      "contactBody": "একটি নিয়মে একটি ভুল খুঁজে পেয়েছেন, বা আরও স্কিমগুলি কভার করতে সাহায্য করতে চান?",
      "contactLink": "গিটহাবে একটি ইস্যু খোলুন",
      "contactEnd": "— সংশোধনগুলি এই প্রকল্পের জন্য সবচেয়ে মূল্যবান অবদান",
      "closing": "আপনার যোগ্যতা কী"
    },
    "lifeEvents": {
      "eyebrow": "এই মুহূর্তের একটি পরীক্ষা",
      "relevantTitle": "এই পরীক্ষাটি অন্যদের মধ্যে কভার করে:",
      "ctaNote": "প্রায় ৩ মিনিট · কোন লগইন প্রয়োজন নেই · উত্তরগুলি আপনার ডিভাইসে থাকে",
      "startCheck": "পরীক্ষা শুরু করুন",
      "widowedTitle": "আপনার স্বামীকে হারানোর পর সহায়তা",
      "widowedLead": "একটি মাসিক বিধবা পেনশন এবং সারভাইভার সুবিধা আছে, তবে অনেকগুলি দাবি করা হয় না কারণ অফিসে কেউ বলে না। কয়েকটি সরল প্রশ্নের উত্তর দিন এবং দেখুন আপনি ঠিক কী দাবি করতে পারেন — প্রতিটি উত্তর অফিসিয়াল নিয়ম দ্বারা সমর্থিত",
      "pregnantTitle": "একটি শিশুর প্রত্যাশা করছেন? এখন আপনি কী সহায়তা দাবি করতে পারেন তা পরীক্ষা করুন",
      "pregnantLead": "স্বাস্থ্য কভার এবং পরিবার-সহায়তা স্কিমগুলির নির্দিষ্ট সময়কাল রয়েছে — কিছু অবশ্যই গর্ভাবস্থায় বা জন্মের পর দাবি করতে হবে। কয়েকটি প্রশ্ন দেখায় কী আপনার জন্য প্রযোজ্য, সাথে অফিসিয়াল টেক্সট নিয়ে যাওয়ার জন্য।",
      "farmerTitle": "ছোট জমি চাষ করছেন? কিছু সমর্থন আপনার অধিকারে",
      "farmerLead": "আয় সমর্থন, ফসল বীমা এবং পেনশন স্কিমগুলি কৃষক পরিবারের জন্য রয়েছে — বাদ দেওয়া যা অনুমান করা কঠিন। পরীক্ষা করুন কোনটি আপনার পরিবার আসলে দাবি করতে পারে, অফিসিয়াল নিয়মগুলি উদ্ধৃত করে।",
      "studentTitle": "বৃত্তি যা আপনার পরিবার মিস করতে পারে",
      "studentLead": "পোস্ট-ম্যাট্রিক বৃত্তি এবং শিক্ষা সমর্থন বিভাগ, আয় এবং কোর্সের উপর নির্ভর করে — নিয়মগুলি যা সহজেই ভুল পড়া যায়। আপনার পরিবারের শিক্ষার্থীর জন্য উত্তর দিন এবং দেখুন কী প্রযোজ্য, উত্সগুলি সহ।",
      "seniorTitle": "৬০ বছরের বেশি? একটি মাসিক পেনশন ইতিমধ্যেই আপনার হতে পারে",
      "seniorLead": "বার্ধক্য পেনশনগুলি ছোট কিন্তু বাস্তব, এবং যোগ্যতার নিয়মগুলি সঠিক। দুই মিনিটের প্রশ্নগুলি দেখায় যে আপনি বা আপনার পিতামাতা একটি দাবি করতে পারেন কিনা — এবং ঠিক কী অফিসে নিয়ে যেতে হবে।",
      "disabilityTitle": "প্রতিবন্ধীতার সাথে বাস করছেন? আপনার হক পরীক্ষা করুন",
      "disabilityLead": "প্রতিবন্ধী পেনশন এবং সহায়তা স্কিমগুলি প্রমাণিত প্রতিবন্ধী শতাংশ এবং আপনার পরিবার সম্পর্কে কয়েকটি তথ্যের উপর নির্ভর করে। দেখুন আপনি কী দাবি করতে পারেন সরকারী নিয়মগুলি বলে।"
    },
    "howItWorks": {
      "title": "এটি তৈরি করা হয়েছে যাতে আপনি এর কাজ পরীক্ষা করতে পারেন",
      "intro": "বেশিরভাগ এআই টুলগুলি যোগ্যতার প্রশ্নের উত্তর দেয় নথি অনুসন্ধান করে এবং যা খুঁজে পায় তা সংক্ষেপ করে। এটি সঠিক বলে মনে হতে পারে এবং ভুল হতে পারে। অধিকার কাজগুলিকে আলাদা করে: ভাষা মডেলগুলি শুধুমাত্র পড়ে এবং ব্যাখ্যা করে — একটি নির্ণায়ক নিয়ম ইঞ্জিন সিদ্ধান্ত নেয়, এবং একটি ভেরিফায়ার আপনি এটি দেখার আগে প্রতিটি দাবি সরকারী পাঠ্যের বিরুদ্ধে পরীক্ষা করে",
      "pipelineTitle": "আপনার উত্তর থেকে একটি উদ্ধৃত প্রতিবেদন",
      "pipe1Title": "আপনার পরিস্থিতি",
      "pipe1Body": "আপনি কয়েকটি সাধারণ প্রশ্নের উত্তর দেন — বয়স, কাজ, পরিবার। কোন লগইন প্রয়োজন নেই, এবং কোথাও কিছু সঞ্চয় করা হয় না",
      "pipe2Title": "আনুষ্ঠানিক নিয়মগুলি পুনরুদ্ধার করা হয়েছে",
      "pipe2Body": "স্কিমের পাঠ্যটি সরকারী উত্স থেকে সরাসরি আসে — myScheme এবং আনুষ্ঠানিক নির্দেশিকা — এর বিভাগীয় লেবেল এবং উত্স লিঙ্ক সহ রাখা হয়েছে। {schemeCount} কেন্দ্রীয় স্কিম, {ruleCount} এনকোডেড নিয়ম।",
      "pipe3Title": "একটি নিয়ম ইঞ্জিন সিদ্ধান্ত নেয় — এআই নয়",
      "pipe3Body": "প্রতিটি যোগ্যতা শর্ত একটি এক্সিকিউটেবল নিয়ম হিসাবে লেখা হয়েছে। আপনার উত্তরগুলি নির্ণয়াত্মকভাবে তাদের বিরুদ্ধে পরীক্ষা করা হয়: পূরণ করা হয়েছে, পূরণ করা হয়নি বা অজানা। অজানা কখনই একটি অনুমানে পরিণত হয় না — এটি একটি প্রশ্নে পরিণত হয়।",
      "pipe4Title": "একজন ভেরিফায়ার প্রতিটি দাবি পরীক্ষা করে",
      "pipe4Body": "আপনার কাছে পৌঁছানোর আগে, ব্যাখ্যার প্রতিটি বাক্য এটি উদ্ধৃত করা আনুষ্ঠানিক পাঠ্যের বিরুদ্ধে পরীক্ষা করা হয়। দাবিগুলি যা যাচাই করা যায় না তা বাদ দেওয়া হয়।",
      "pipe5Title": "আপনি একটি উদ্ধৃত উত্তর পান",
      "pipe5Body": "প্রতিটি রায় সঠিক ধারা যা এটি নির্ভর করে, আনুষ্ঠানিক উত্সের একটি লিঙ্ক এবং সততাপূর্ণ 'সম্ভবত' শব্দগুলি সহ আসে যেখানে অফিসটি এখনও একটি তথ্য যাচাই করতে হবে।",
      "measuredTitle": "পরিমাপ করা হয়েছে, সততার সাথে",
      "measuredLead": "আমরা একটি সাধারণ AI বেসলাইনের বিরুদ্ধে নিয়ম ইঞ্জিন পরীক্ষা করেছি একই 41টি লেবেলযুক্ত ক্ষেত্রে — একই পুনরুদ্ধার, একই অন্তর্নিহিত মডেল, শুধুমাত্র সিদ্ধান্ত গ্রহণকারী ভিন্ন।",
      "statFpCaption": "নিয়ম ইঞ্জিন দ্বারা দাবি করা মিথ্যা অধিকার (AI বেসলাইন 16টি দাবি করেছে)",
      "statAccCaption": "যোগ্যতার নির্ভুলতা, AI-শুধুমাত্র বেসলাইনের জন্য 57% এর বিপরীতে",
      "statFaithCaption": "এর আরও দাবি উদ্ধৃত সরকারি পাঠ্য দ্বারা যাচাইযোগ্যভাবে সমর্থিত",
      "measuredNote": "ছোট লেবেলযুক্ত মূল্যায়ন সেট — এগুলিকে ইঞ্জিনিয়ারিং গণনা হিসাবে বিবেচনা করুন, জনসংখ্যা পরিসংখ্যান হিসাবে নয়। সম্পূর্ণ পদ্ধতি এবং কাঁচা ফলাফল ওপেন-সোর্স রিপোজিটরিতে রয়েছে।",
      "principlesTitle": "এর পেছনের নীতিগুলি",
      "prin1Title": "আমরা কখনও কোনো অধিকার তৈরি করি না",
      "prin1Body": "একটি ভুল \"আপনি যোগ্য\" আসল মানুষকে বাসের ভাড়া, লাইন এবং আশা খরচ করে। নিয়ম ইঞ্জিন শুধুমাত্র সেই কোডকৃত আনুষ্ঠানিক শর্তগুলি সমর্থন করতে পারে। আমাদের মূল্যায়নে এটি 92টি রায়ের মধ্যে শূন্য মিথ্যা অধিকার নিশ্চিত করেছে - শুধুমাত্র AI-ভিত্তিক বেসলাইন 16টি নিশ্চিত করেছে।",
      "prin2Title": "“নিশ্চিত নয়” একটি প্রথম-শ্রেণীর উত্তর",
      "prin2Body": "যোগ্যতার নিয়মগুলির এখানে তিনটি ফলাফল রয়েছে: পূরণ, পূরণ করা হয়নি এবং অজানা। অজানা যা কিছু একটি প্রশ্ন বা একটি সৎ \"আরও একটি বিবরণ প্রয়োজন\" এ পরিণত হয় - কখনই একটি নিঃশব্দ অনুমান নয়।",
      "prin3Title": "কিছু তথ্য শুধুমাত্র অফিস যাচাই করতে পারে",
      "prin3Body": "আপনার পরিবার BPL বা SECC তালিকায় আছে কিনা তা একটি কথোপকথন থেকে পরীক্ষা করা যায় না। যে সিদ্ধান্তগুলি এই ধরনের তথ্যের উপর নির্ভর করে তা \"সম্ভাব্য যোগ্য\" হিসাবে চিহ্নিত করা হয় এবং প্রতিবেদনটি ঠিক কী নিশ্চিত করতে বলে।",
      "prin4Title": "তাজগি দেখা যায়",
      "prin4Body": "প্রতিটি স্কিম পৃষ্ঠায় তার আনুষ্ঠানিক পাঠ্যটি কখন আনা এবং যাচাই করা হয়েছে তার তারিখ দেখানো হয়। যদি পাঠ্যটি একটি লিপ্যন্তর (একটি স্ক্যানকৃত PDF আছে), তাহলে সেটিও প্রকাশ করা হয়।",
      "limitsTitle": "এটি কী করতে পারে না (এখনও)",
      "limitCoverage": "যোগ্যতা পরীক্ষা আজ {schemeCount} কেন্দ্রীয় স্কিম সিদ্ধান্ত নেয়। {pendingCount} আরও ক্যাটালগে নথিভুক্ত রয়েছে যার মেশিন-ড্রাফ্ট করা নিয়মগুলি মানুষের যাচাইয়ের অপেক্ষায় রয়েছে — প্রতিটি শুধুমাত্র তখনই পরীক্ষায় যোগ দেয় যখন একজন ব্যক্তি তার সরকারী উত্সের বিরুদ্ধে প্রতিটি নিয়ম প্রমাণিত করে।",
      "limitOutOfScope": "একটি আরও রেফারেন্সের জন্য তালিকাভুক্ত করা হয়েছে: এর আবেদনকারী একটি প্রতিষ্ঠান, একটি ব্যক্তি নয়, তাই একটি ব্যক্তিগত পরীক্ষা প্রয়োগ করা যায় না।",
      "limitStates": "রাজ্য স্কিমগুলি — প্রায়শই সবচেয়ে প্রাসঙ্গিক — এখনও অন্তর্ভুক্ত নয়, তাই \"এখানে যোগ্য নয়\" কখনই \"কোথাও যোগ্য নয়\" মানে হয় না।",
      "limitSelfReported": "উত্তরগুলি স্ব-প্রতিবেদিত। চূড়ান্ত সিদ্ধান্ত সর্বদা বাস্তবায়নকারী কর্তৃপক্ষের সাথে থাকে, এবং প্রতিবেদনটি তাদের কাছে নিয়ে যাওয়ার জন্য ডিজাইন করা হয়েছে — তাদের প্রতিস্থাপন করার জন্য নয়। যেখানে একটি রায় শুধুমাত্র একটি তথ্যের উপর নির্ভর করে যা শুধুমাত্র অফিস যাচাই করতে পারে (BPL বা SECC তালিকা), প্রতিবেদনটি এখন ঠিক কী নিশ্চিত করতে এবং কোথায় বলে।",
      "limitSimplified": "কয়েকটি বিরল-সক্রিয় মানদণ্ড সরলীকৃত করা হয়েছে — উদাহরণস্বরূপ, PM-KISAN-এর সাংবিধানিক-পদস্থ ধারক এবং অনুশীলনকারী পেশাদারদের জন্য বাদ দেওয়া এখন এনকোড করা হয়েছে, যখন ঘোষিত-ফসল এলাকা (PMFBY) এবং প্রতি পরিবারে দুটি অ্যাকাউন্ট (সুখন্যা সমৃদ্ধি) এর সীমাবদ্ধতা নয়। প্রতিটি অবশিষ্ট সরলীকরণ খোলা উত্স নিয়ম ফাইলগুলিতে তালিকাভুক্ত করা হয়েছে, প্রভাবিত নিয়মের পাশে।",
      "limitLanguages": "ইংরেজি এবং হিন্দির বাইরে, অন্য নয়টি ভাষা মেশিন-অনুবাদ করা হয়েছে এবং এখনও স্থানীয়-ভাষী পর্যালোচনার অপেক্ষায় রয়েছে — কিছু জায়গায় শব্দগুলি অসম্পূর্ণ হতে পারে।",
      "closing": "এটি বোঝার সেরা উপায় হল এটি চেষ্টা করা।"
    }
  },
  "citation": {
    "sections": {
      "eligibility": "যোগ্যতা শর্ত",
      "exclusions": "বাদ দেওয়ার শর্ত",
      "benefits": "সুবিধা",
      "details": "স্কিমের বিবরণ",
      "application": "আবেদন করার উপায়",
      "documents": "নথি",
      "faq": "অফিসিয়াল প্রশ্নোত্তর"
    },
    "officialText": "অফিসিয়াল লিখিত",
    "viewSource": "অফিসিয়াল উত্স দেখুন"
  },
  "catalog": {
    "title": "Explore the schemes",
    "lead": "Every central scheme documented here carries its benefits, official sources, and — for the {schemeCount} schemes the eligibility check decides today — the exact rules we check. Schemes marked “check coming soon” have machine-drafted rules awaiting human verification; we don’t judge eligibility for them until a person has certified every rule.",
    "freshnessUnchanged": "Freshness: all {checked} myScheme-sourced pages were re-fetched and diffed against our audited text on {date} — no changes found.",
    "freshnessChanged": "Freshness: all {checked} myScheme-sourced pages were re-fetched and diffed against our audited text on {date} — {changed} changed and are flagged on their pages.",
    "searchLabel": "Search schemes",
    "searchPlaceholder": "Search by name or benefit",
    "filterCategoryLabel": "Filter by category",
    "filterAudienceLabel": "Filter by who it's for",
    "allCategories": "All categories",
    "everyone": "Everyone",
    "showing": "Showing {shown} of {total} schemes",
    "emptyTitle": "No schemes match",
    "emptyBody": "Try a different word, or clear the filters — every scheme will come back.",
    "emptyClear": "Clear search and filters",
    "individualsOnly": "Individuals only",
    "comingSoon": "Check coming soon",
    "viewDetails": "View details",
    "categories": {
      "farmers": "Farming",
      "pension": "Pensions",
      "insurance": "Insurance",
      "health": "Health",
      "housing": "Housing",
      "education": "Education",
      "livelihood": "Livelihood",
      "household": "Household",
      "savings": "Savings"
    },
    "audiences": {
      "women": "Women & daughters",
      "farmers": "Farmers",
      "workers": "Workers & vendors",
      "students": "Students",
      "seniors": "Older adults",
      "disability": "Persons with disabilities",
      "families": "Low-income families"
    }
  },
  "packet": {
    "open": "Prepare application",
    "hide": "Hide application packet",
    "title": "Application packet",
    "lead": "Everything to get ready for this scheme: your details, the documents its official page lists, and its official steps.",
    "worksheetTitle": "Your details — generic worksheet",
    "worksheetLead": "Fields most application forms ask for. This is not the scheme's official form — copy these onto the real one.",
    "fields": {
      "name": "Full name (as on Aadhaar)",
      "age": "Age",
      "gender": "Gender",
      "social_category": "Social category",
      "annual_family_income_inr": "Yearly family income",
      "state": "State",
      "area": "Village or city",
      "has_bpl_card": "BPL card",
      "has_bank_account": "Bank account"
    },
    "toFill": "to fill in",
    "filledFromCheck": "Filled values come from your answers in this check; the blanks are yours to complete.",
    "yes": "Yes",
    "no": "No",
    "documentsTitle": "Documents the official page lists",
    "documentsProgress": "{have} of {total} ready",
    "noDocumentsListed": "The official page doesn't list documents — confirm at the office before you go.",
    "askAtOffice": "Ask the office or the scheme helpline where to get this.",
    "stepsTitle": "How to apply — official steps",
    "stepsSource": "Steps are quoted from the official scheme page, in its own order.",
    "noStepsListed": "The official page doesn't describe the application steps — check it or ask at the office.",
    "modes": {
      "online": "Apply online",
      "offline": "Apply in person",
      "csc": "Apply at a Common Service Centre (CSC)",
      "other": "How to apply"
    },
    "beforeYouGo": "Before you go, confirm:",
    "print": "Print packet",
    "share": "Share on WhatsApp",
    "shareHeading": "Application packet from Adhikaar:",
    "shareMissing": "Still to collect:",
    "shareAllDocuments": "All listed documents are ready.",
    "priorityTitle": "Get these documents first",
    "priorityLead": "Ranked by how many of your schemes each document unlocks.",
    "priorityItem": "{document} — needed for {count} of your {total} schemes",
    "priorityAllInHand": "You've ticked every common document your schemes ask for. Check each scheme's list below for anything specific to it.",
    "priorityUnlisted": "{count} of your schemes don't list documents on their official page — confirm those at the office.",
    "haveIt": "I have it"
  }
};

export const bnWizard: WizardOverlay = {
  "steps": {
    "about": {
      "title": "আপনার সম্পর্কে",
      "lead": "বেশিরভাগ স্কিম বয়স এবং জীবনের পরিস্থিতির উপর নির্ভর করে — এটি আপনার রিপোর্টের ভিত্তি।"
    },
    "place": {
      "title": "আপনি কোথায় থাকেন",
      "lead": "কয়েকটি স্কিম গ্রাম ও শহরে আলাদাভাবে কাজ করে।"
    },
    "work": {
      "title": "আপনার কাজ এবং আয়",
      "lead": "এটি আমাদের কৃষক, বিক্রেতা, শিল্পী এবং আয়-সংযুক্ত স্কিমগুলি পরীক্ষা করতে সাহায্য করে।"
    },
    "work-details": {
      "title": "আপনার কাজ সম্পর্কে আরও কিছু"
    },
    "household": {
      "title": "আপনার পরিবার",
      "lead": "এই উত্তরগুলি আবাসন, স্বাস্থ্য এবং রান্নার গ্যাস স্কিমগুলি সিদ্ধান্ত নেয়।"
    },
    "family": {
      "title": "আপনি এবং আপনার পরিবার",
      "lead": "শেষ সেট — পেনশন, বীমা, সঞ্চয় এবং স্বাস্থ্য কভার।"
    }
  },
  "fields": {
    "age": {
      "label": "আপনার বয়স",
      "help": "বছরে। বেশিরভাগ স্কিমের একটি বয়সের উইন্ডো আছে, তাই এটি খুব গুরুত্বপূর্ণ।",
      "errorText": "অনুগ্রহ করে আপনার বয়স প্রবেশ করুন — বেশিরভাগ স্কিম এর উপর নির্ভর করে।",
      "placeholder": "উদাহরণস্বরূপ 45"
    },
    "gender": {
      "label": "লিঙ্গ",
      "whyWeAsk": "কিছু স্কিম শুধুমাত্র মহিলাদের জন্য — যেমন বিধবা পেনশন এবং কন্যাদের সঞ্চয় স্কিম। আমরা কখনই এটি সংরক্ষণ করি না।",
      "options": {
        "female": {
          "label": "মহিলা"
        },
        "male": {
          "label": "পুরুষ"
        },
        "other": {
          "label": "অন্য লিঙ্গ"
        },
        "unsure": {
          "label": "বলতে অস্বীকার করুন"
        }
      }
    },
    "marital_status": {
      "label": "বৈবাহিক অবস্থা",
      "whyWeAsk": "ইন্দিরা গান্ধী বিধবা পেনশন বৈবাহিক অবস্থার উপর নির্ভর করে। আমরা শুধুমাত্র একটি নিয়ম পরীক্ষা করার জন্য এটি ব্যবহার করি।",
      "options": {
        "single": {
          "label": "অবিবাহিত"
        },
        "married": {
          "label": "বিবাহিত"
        },
        "widowed": {
          "label": "বিধবা"
        },
        "divorced_separated": {
          "label": "তালাকপ্রাপ্ত বা আলাদা"
        },
        "unsure": {
          "label": "বলতে অস্বীকার করুন"
        }
      }
    },
    "state": {
      "label": "রাজ্য বা কেন্দ্রশাসিত অঞ্চল",
      "help": "আমরা বর্তমানে কেন্দ্রীয় সরকারের স্কিমগুলি কভার করি, যা সারা ভারতে প্রযোজ্য।",
      "placeholder": "আপনার রাজ্য বেছে নিন"
    },
    "area": {
      "label": "আপনি কি একটি গ্রামে বা একটি শহরে থাকেন?",
      "help": "আবাসন সহায়তা, উদাহরণস্বরূপ, বর্তমানে গ্রামীণ এলাকার জন্য।",
      "options": {
        "rural": {
          "label": "গ্রাম (গ্রামীণ)"
        },
        "urban": {
          "label": "শহর বা নগর (শহুরে)"
        }
      }
    },
    "occupation": {
      "label": "আপনার প্রধান কাজটি সর্বোত্তমভাবে বর্ণনা করে?",
      "placeholder": "একটি বেছে নিন",
      "options": {
        "farmer": {
          "label": "কৃষক"
        },
        "street_vendor": {
          "label": "রাস্তার বিক্রেতা বা হাওকার"
        },
        "artisan": {
          "label": "ঐতিহ্যবাহী শিল্পী বা কারুশিল্পী"
        },
        "daily_wage": {
          "label": "দিনমজুর বা ম্যানুয়াল শ্রমিক"
        },
        "salaried": {
          "label": "বেতনভুক্ত চাকরি (বেসরকারি)"
        },
        "govt_service": {
          "label": "সরকারি সেবা"
        },
        "self_employed": {
          "label": "স্বনিয়োজিত বা ছোট ব্যবসা"
        },
        "homemaker": {
          "label": "গৃহিণী"
        },
        "student": {
          "label": "ছাত্র"
        },
        "retired": {
          "label": "অবসরপ্রাপ্ত"
        },
        "unemployed": {
          "label": "এই মুহূর্তে কাজ করছেন না"
        },
        "other": {
          "label": "অন্য কিছু"
        }
      }
    },
    "annual_family_income_inr": {
      "label": "আপনার পরিবারের বার্ষিক আয় (₹)",
      "help": "পরিবারের সকলের একসাথে আয়, কর দেওয়ার আগে। একটি আনুমানিক ধারণা যথেষ্ট।",
      "whyWeAsk": "বেশ কয়েকটি স্কিমের আয়ের সীমা রয়েছে — উদাহরণস্বরূপ এসসি স্কলারশিপের জন্য বছরে ₹2.5 লাখ। আপনার উত্তরটি শুধুমাত্র সেই সীমাবদ্ধতার বিরুদ্ধে তুলনা করা হয় এবং কখনই সংরক্ষণ করা হয় না।",
      "placeholder": "উদাহরণস্বরূপ 120000"
    },
    "pays_income_tax": {
      "label": "আপনার পরিবারের কেউ গত বছর আয়কর দিয়েছে?",
      "help": "কিছু স্কিম আয়কর দাতাদের বাদ দেয়। \"অনিশ্চিত\" একটি ভাল উত্তর।",
      "options": {
        "yes": {
          "label": "হ্যাঁ"
        },
        "no": {
          "label": "না"
        },
        "unsure": {
          "label": "নিশ্চিত নয়"
        }
      }
    },
    "is_farmer_with_land": {
      "label": "আপনার পরিবারের নিজের নামে চাষযোগ্য জমি আছে?",
      "help": "পিএম-কিসান সমর্থন জমি ধারণকারী কৃষক পরিবারগুলির জন্য।",
      "options": {
        "yes": {
          "label": "হ্যাঁ"
        },
        "no": {
          "label": "না"
        },
        "unsure": {
          "label": "নিশ্চিত নয়"
        }
      }
    },
    "cultivates_crops": {
      "label": "আপনি কি সেই জমিতে ফসল চাষ করেন?",
      "help": "ফসল বীমা নোটিফাইড ফসল চাষ করা কৃষকদের জন্য প্রযোজ্য।",
      "options": {
        "yes": {
          "label": "হ্যাঁ"
        },
        "no": {
          "label": "না"
        },
        "unsure": {
          "label": "নিশ্চিত নয়"
        }
      }
    },
    "has_land_ownership_or_tenure_docs": {
      "label": "আপনার কাছে কি জমির দলিল — মালিকানা বা ইজারা দলিল আছে?",
      "options": {
        "yes": {
          "label": "হ্যাঁ"
        },
        "no": {
          "label": "না"
        },
        "unsure": {
          "label": "নিশ্চিত নয়"
        }
      }
    },
    "holds_constitutional_or_political_post": {
      "label": "আপনার পরিবারের কেউ কি কোনও সাংবিধানিক পদ বা নির্বাচিত পদস্থ ছিল — মন্ত্রী, সাংসদ, বিধায়ক, মেয়র বা জেলা পঞ্চায়েত চেয়ারম্যান?",
      "help": "পিএম-কিসান এই ধরনের পদস্থ ব্যক্তিদের পরিবারকে বাদ দেয়।",
      "options": {
        "yes": {
          "label": "হ্যাঁ"
        },
        "no": {
          "label": "না"
        },
        "unsure": {
          "label": "নিশ্চিত নয়"
        }
      }
    },
    "is_practicing_registered_professional": {
      "label": "আপনার পরিবারের কেউ কি অনুশীলনকারী নিবন্ধিত পেশাদার — ডাক্তার, প্রকৌশলী, আইনজীবী, চার্টার্ড অ্যাকাউন্টেন্ট বা স্থপতি?",
      "help": "পিএম-কিসান অনুশীলনকারী নিবন্ধিত পেশাদারদের পরিবারকে বাদ দেয়।",
      "options": {
        "yes": {
          "label": "হ্যাঁ"
        },
        "no": {
          "label": "না"
        },
        "unsure": {
          "label": "নিশ্চিত নয়"
        }
      }
    },
    "has_vending_certificate_or_lor": {
      "label": "আপনার কাছে কি বিক্রয় শংসাপত্র বা আপনার শহরের সংস্থা থেকে সুপারিশের চিঠি আছে?",
      "help": "পিএম এসভানিধি ঋণের জন্য এই দুটির একটি প্রয়োজন। যদি না হয়, তাহলে আপনার শহরের বিক্রয় কমিটি এটি ইস্যু করতে পারে।",
      "options": {
        "yes": {
          "label": "হ্যাঁ"
        },
        "no": {
          "label": "না"
        },
        "unsure": {
          "label": "নিশ্চিত নয়"
        }
      }
    },
    "is_vishwakarma_trade_artisan": {
      "label": "আপনার কারুকাজ কি ১৮টি ঐতিহ্যবাহী ব্যবসার মধ্যে একটি — যেমন কাঠমিস্ত্রি, লোহার কাজ, দরজি, কুমার, মোচি, বা সোনার কাজ?",
      "help": "পিএম বিশ্বকর্মা এই তালিকাভুক্ত পারিবারিক ব্যবসাগুলিকে সমর্থন করে।",
      "options": {
        "yes": {
          "label": "হ্যাঁ"
        },
        "no": {
          "label": "না"
        },
        "unsure": {
          "label": "নিশ্চিত নয়"
        }
      }
    },
    "is_post_matric_student": {
      "label": "আপনি কি দশম শ্রেণীর (পোস্ট-ম্যাট্রিক) পরে অধ্যয়ন করছেন?",
      "help": "এসসি বৃত্তি দশম শ্রেণীর পরের কোর্সগুলিকে কভার করে।",
      "options": {
        "yes": {
          "label": "হ্যাঁ"
        },
        "no": {
          "label": "না"
        },
        "unsure": {
          "label": "নিশ্চিত নয়"
        }
      }
    },
    "social_category": {
      "label": "সামাজিক বিভাগ",
      "whyWeAsk": "পোস্ট-ম্যাট্রিক বৃত্তি বিশেষভাবে এসসি ছাত্রদের জন্য, তাই আমরা শুধুমাত্র এই উত্তরের সাথে এটি পরীক্ষা করতে পারি। এটি কখনই সংরক্ষণ বা ভাগ করা হয় না।",
      "options": {
        "general": {
          "label": "সাধারণ"
        },
        "obc": {
          "label": "ওবিসি"
        },
        "sc": {
          "label": "এসসি"
        },
        "st": {
          "label": "এসটি"
        },
        "ews": {
          "label": "EWS (অর্থনৈতিকভাবে দুর্বল বিভাগ)"
        },
        "dnt": {
          "label": "DNT (অবিজ্ঞাপিত বা যাযাবর উপজাতি)"
        },
        "safai_mitra": {
          "label": "Safai Mitra (পরিচ্ছন্নতা কর্মী বা আবর্জনা সংগ্রাহক)"
        },
        "minority": {
          "label": "সংখ্যালঘু (মুসলিম, খ্রিস্টান, শিখ, বৌদ্ধ, জৈন, পার্সি)"
        },
        "unsure": {
          "label": "বলতে অস্বীকার করুন"
        }
      }
    },
    "has_bpl_card": {
      "label": "আপনার পরিবার কি বিপিএল তালিকায় আছে, বা আপনার কাছে বিপিএল / অগ্রাধিকার রেশন কার্ড আছে?",
      "whyWeAsk": "পেনশন এবং কুকিং-গ্যাস স্কিমগুলি বিপিএল তালিকা ব্যবহার করে। যেহেতু আমরা তালিকাটি নিজেই পরীক্ষা করতে পারি না, তাই একটি “হ্যাঁ” সেই রায়গুলিকে “সম্ভাব্য যোগ্য” করে তোলে, যা অফিসে নিশ্চিত করা হবে।",
      "options": {
        "yes": {
          "label": "হ্যাঁ"
        },
        "no": {
          "label": "না"
        },
        "unsure": {
          "label": "নিশ্চিত নয়"
        }
      }
    },
    "house_type": {
      "label": "আপনি কোথায় বাস করেন?",
      "help": "গ্রামীণ আবাসন সহায়তা কুঁচা ঘরে বসবাসকারী পরিবারগুলিতে যায়।",
      "options": {
        "kutcha": {
          "label": "কুঁচা",
          "description": "মাটি, খড় বা অন্যান্য অস্থায়ী উপকরণ"
        },
        "pucca": {
          "label": "পাকা",
          "description": "ইট, সিমেন্ট বা কংক্রিট"
        },
        "unsure": {
          "label": "নিশ্চিত নয়"
        }
      }
    },
    "has_lpg_connection": {
      "label": "আপনার পরিবারের ইতিমধ্যেই এলপিজি গ্যাস সংযোগ আছে কি?",
      "options": {
        "yes": {
          "label": "হ্যাঁ"
        },
        "no": {
          "label": "না"
        },
        "unsure": {
          "label": "নিশ্চিত নয়"
        }
      }
    },
    "owns_motorized_vehicle": {
      "label": "পরিবারের কেউ গাড়ি, ট্রাক্টর বা দুই-চাকার গাড়ির মালিক কি?",
      "help": "কিছু স্কিম এটি ভালো অবস্থার পরিবারগুলিকে চিহ্নিত করতে ব্যবহার করে।",
      "options": {
        "yes": {
          "label": "হ্যাঁ"
        },
        "no": {
          "label": "না"
        },
        "unsure": {
          "label": "নিশ্চিত নয়"
        }
      }
    },
    "has_bank_account": {
      "label": "আপনার কাছে ব্যাঙ্ক অ্যাকাউন্ট আছে?",
      "help": "বীমা এবং পেনশন স্কিমগুলি একটি ব্যাঙ্ক অ্যাকাউন্টের মাধ্যমে অর্থ প্রদান করে।",
      "options": {
        "yes": {
          "label": "হ্যাঁ"
        },
        "no": {
          "label": "না"
        },
        "unsure": {
          "label": "নিশ্চিত নয়"
        }
      }
    },
    "family_member_in_govt_service": {
      "label": "আপনার পরিবারের কেউ চাকরিরত বা অবসরপ্রাপ্ত সরকারি কর্মচারী কি?",
      "help": "কিছু স্কিম সরকারি কর্মচারী পরিবারগুলিকে বাদ দেয়।",
      "options": {
        "yes": {
          "label": "হ্যাঁ"
        },
        "no": {
          "label": "না"
        },
        "unsure": {
          "label": "নিশ্চিত নয়"
        }
      }
    },
    "receives_govt_pension_over_10k": {
      "label": "আপনার পরিবারের কেউ ₹10,000 বা তার বেশি মাসিক সরকারি পেনশন পায় কি?",
      "options": {
        "yes": {
          "label": "হ্যাঁ"
        },
        "no": {
          "label": "না"
        },
        "unsure": {
          "label": "নিশ্চিত নয়"
        }
      }
    },
    "daughter_age": {
      "label": "যদি আপনার 10 বছরের কম বয়সী একটি কন্যা থাকে, তার বয়স কত?",
      "help": "সুখন্যা সমৃদ্ধি সঞ্চয় অ্যাকাউন্ট খোলা যাবে যতক্ষণ না সে 10 বছর বয়সী হয়। যদি এটি প্রযোজ্য না হয় তবে এটি এড়িয়ে যান।",
      "placeholder": "বছরে বয়স"
    },
    "is_pregnant": {
      "label": "আপনি বর্তমানে গর্ভবতী কি?",
      "help": "মাতৃত্বকালীন সুবিধা স্কিমগুলি যোগ্যতা পরীক্ষা করার জন্য এটি প্রয়োজন।",
      "options": {
        "yes": {
          "label": "হ্যাঁ"
        },
        "no": {
          "label": "না"
        },
        "unsure": {
          "label": "নিশ্চিত নয়"
        }
      }
    },
    "single_girl_child": {
      "label": "আপনি আপনার পরিবারের একমাত্র কন্যা সন্তান কি (কোন ভাই নেই)?",
      "whyWeAsk": "কিছু বৃত্তি পরিবারের একমাত্র কন্যা সন্তানের জন্য সংরক্ষিত। আমরা শুধুমাত্র সেগুলি পরীক্ষা করার জন্য এটি ব্যবহার করি, এবং কিছুই সংরক্ষণ করি না।",
      "options": {
        "yes": {
          "label": "হ্যাঁ"
        },
        "no": {
          "label": "না"
        },
        "unsure": {
          "label": "নিশ্চিত নয়"
        }
      }
    },
    "disability_percent": {
      "label": "যদি আপনি একটি অক্ষমতার সাথে বাস করেন, তাহলে আপনার প্রশংসাপত্রে কত শতাংশ আছে?",
      "whyWeAsk": "ইন্দিরা গান্ধী অক্ষমতা পেনশনের জন্য ৮০% বা তার বেশি প্রয়োজন। আমরা শুধুমাত্র সেই নিয়মটি পরীক্ষা করার জন্য সংখ্যাটি জিজ্ঞাসা করি, এবং এটি কখনই সংরক্ষণ করা হয় না।",
      "placeholder": "উদাহরণস্বরূপ ৮০"
    },
    "disability_type": {
      "label": "অক্ষমতা প্রশংসাপত্রে কোন বিভাগটি রয়েছে?",
      "whyWeAsk": "কিছু অক্ষমতা স্কিম শুধুমাত্র জাতীয় ট্রাস্ট আইনে উল্লিখিত নির্দিষ্ট বিভাগগুলির জন্য প্রযোজ্য। যদি আপনি নিশ্চিত না হন তবে এটি খালি রাখুন।",
      "options": {
        "": {
          "label": "বলতে পছন্দ করি না / নিশ্চিত নই"
        },
        "autism": {
          "label": "অটিজম"
        },
        "cerebral_palsy": {
          "label": "সেরিব্রাল পালসি"
        },
        "intellectual_disability": {
          "label": "বুদ্ধিবৃত্তিক অক্ষমতা"
        },
        "multiple_disabilities": {
          "label": "একাধিক অক্ষমতা"
        },
        "other": {
          "label": "অন্য অক্ষমতা"
        }
      }
    },
    "bereavement_event": {
      "label": "আপনার পরিবারের প্রধান উপার্জনকারী মারা গেছেন?",
      "whyWeAsk": "জাতীয় পরিবার সুবিধা স্কিম একটি দরিদ্র পরিবারকে এককালীন অর্থপ্রদান করে যার প্রধান রোজগারকারী মারা গেছেন। আমরা শুধুমাত্র সেই স্কিমটি পরীক্ষা করতে বলছি।",
      "options": {
        "yes": {
          "label": "হ্যাঁ"
        },
        "no": {
          "label": "না"
        },
        "unsure": {
          "label": "নিশ্চিত নয়"
        }
      }
    },
    "is_pmjay_priority_category": {
      "label": "আপনার পরিবার কি বঞ্চিত বা অগ্রাধিকার গোষ্ঠীতে রয়েছে — উদাহরণস্বরূপ জমি ছাড়া শ্রমিক, বা SECC সর্বেক্ষণে তালিকাভুক্ত?",
      "help": "আয়ুষ্মান ভারত স্বাস্থ্য কভার এই বিভাগগুলি ব্যবহার করে। \"নিশ্চিত নয়\" ঠিক আছে — অনেক পরিবার জেনে না তালিকাভুক্ত।",
      "options": {
        "yes": {
          "label": "হ্যাঁ"
        },
        "no": {
          "label": "না"
        },
        "unsure": {
          "label": "নিশ্চিত নয়"
        }
      }
    }
  }
};
