"""Ordinary made-up families, to try rules on people nobody thought to write.

Not a survey: the odds are rough, and only have to make every answer the site
can be given turn up in believable company.
"""

import random
from typing import Any

Facts = dict[str, Any]

_INCOMES = [24_000, 40_000, 47_000, 60_000, 72_000, 90_000, 110_000, 144_000, 180_000,
            240_000, 290_000, 350_000, 480_000, 600_000, 790_000, 1_000_000, 1_500_000]  # fmt: skip
_CASTES = {"general": 25, "obc": 38, "sc": 17, "st": 9, "ews": 4, "dnt": 1, "minority": 6}
# How often a yes turns up, in a hundred.
_ODDS = {
    "has_bpl_card": 35, "is_farmer_with_land": 20, "cultivates_crops": 25, "is_artisan": 6,
    "is_handloom_weaver": 3, "is_fisher": 4, "keeps_animals": 15, "is_daily_wage": 25,
    "is_self_employed": 12, "is_unemployed": 10, "is_street_vendor": 5, "is_sanitation_worker": 4,
    "is_plantation_worker": 3, "is_performing_artist": 3, "is_vishwakarma_trade_artisan": 4,
    "family_member_in_govt_service": 8, "holds_constitutional_or_political_post": 1,
    "is_practicing_registered_professional": 2, "receives_govt_pension_over_10k": 3,
    "receives_other_govt_pension": 8, "has_pf_esi_or_nps": 10, "pays_income_tax": 7,
    "member_earns_over_10k": 30, "owns_motorized_vehicle": 40, "has_lpg_connection": 70,
    "has_no_toilet": 10, "household_has_listed_assets": 20, "family_owns_pucca_house": 45,
    "is_pmjay_priority_category": 25, "receives_other_scholarship": 5, "child_lost_parent": 4,
    "has_tb_patient": 3, "has_cancer_patient": 3, "has_serious_illness": 4,
    "has_leprosy_disability": 1, "bereavement_event": 5, "has_construction_worker_card": 6,
    "has_factory_worker_under_15k": 5, "played_for_state_or_country": 2,
    "is_ex_serviceman_family": 3, "is_capf_family": 2, "is_state_police_family": 2,
    "is_rpf_family": 1, "is_freedom_fighter_family": 1, "wants_business": 15, "wants_training": 12,
    "wants_savings": 15, "wants_study_abroad": 4, "wants_research": 3,
}  # fmt: skip


def family(rng: random.Random, state: str) -> Facts:
    age = rng.choice([rng.randint(18, 35), rng.randint(25, 60), rng.randint(55, 85)])
    facts: Facts = {
        "age": age,
        "gender": rng.choice(["female", "male"]),
        "state": state,
        "area": rng.choice(["rural", "rural", "urban"]),
        "annual_family_income_inr": rng.choice(_INCOMES),
        "social_category": rng.choices(list(_CASTES), list(_CASTES.values()))[0],
    }
    facts["marital_status"] = (
        rng.choices(["single", "married"], [6, 4])[0]
        if age < 25
        else rng.choices(["married", "widowed", "divorced", "single"], [72, 14, 6, 8])[0]
    )
    facts |= {name: True for name, odds in _ODDS.items() if rng.random() * 100 < odds}
    if age < 32 and rng.random() < 0.35:
        level = ["school_11_12", "diploma", "degree", "degree", "postgraduate"]
        facts |= {"study_level": rng.choice(level), "is_first_year_student": rng.random() < 0.4}
    if facts["marital_status"] != "single" and rng.random() < 0.85:
        facts["number_of_children"] = rng.randint(1, 4)
        if rng.random() < 0.65:
            facts["daughter_age"] = rng.randint(0, max(1, min(30, age - 19)))
            facts["single_girl_child"] = facts["number_of_children"] == 1
        if facts["gender"] == "female" and age < 42 and rng.random() < 0.25:
            facts |= {"is_pregnant": True, "earlier_children": facts["number_of_children"] - 1}
    if rng.random() < 0.15:
        facts["disability_percent"] = rng.choice([30, 40, 50, 60, 75, 80, 90])
        facts["disability_type"] = rng.choice(["other", "other", "intellectual_disability"])
    if facts.get("pays_income_tax") and rng.random() < 0.6:
        facts["applicant_pays_income_tax"] = True
    monthly = facts["annual_family_income_inr"] // 12
    facts["applicant_monthly_income_inr"] = rng.choice([0, monthly // 2, monthly])
    return facts


_TOGETHER = {
    "study_level": ("is_student", "is_first_year_student", "is_post_matric_student"),
    "disability_percent": ("disability_type",),
    "daughter_age": ("has_daughter", "single_girl_child"),
    "is_pregnant": ("earlier_children",),
}


def sensible(facts: Facts) -> Facts:
    """Nobody studies without a course, or is a divorced child."""
    out = dict(facts)
    for fact, details in _TOGETHER.items():
        if out.get(fact) in (None, False) or (fact == "disability_percent" and out[fact] == 0):
            for detail in details:
                out.pop(detail, None)
    if out["age"] < 18:
        out["marital_status"] = "single"
    if out["gender"] == "male":
        for fact in ("is_pregnant", "earlier_children"):
            out.pop(fact, None)
    return out


def near(rng: random.Random, facts: Facts, state: str) -> Facts:
    """The same person with a few things different, taken from another family."""
    other = family(rng, state)
    out = dict(facts)
    names = sorted((set(facts) | set(other)) - {"state"})
    for name in rng.sample(names, min(len(names), rng.randint(1, 5))):
        out.pop(name, None)
        if name in other:
            out[name] = other[name]
    out["applicant_monthly_income_inr"] = min(
        out.get("applicant_monthly_income_inr", 0), out["annual_family_income_inr"] // 12
    )
    return sensible(out)
