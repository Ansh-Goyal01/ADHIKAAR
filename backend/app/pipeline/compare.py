"""Where the rules and the blind tester part ways."""

from typing import Literal, get_args

from app.agent.state import UserProfile
from app.pipeline.page import same_sentence
from app.rules.engine import SchemeRules, evaluate_scheme

Outcome = Literal["right", "warned", "undecided", "wrong_yes", "wrong_no"]

# What a visitor who left it out would have answered: no, none, nothing.
_NOTHING = {
    name: False
    for name, field in UserProfile.model_fields.items()
    if bool in get_args(field.annotation)
} | {
    "has_bank_account": True,
    "has_land_ownership_or_tenure_docs": True,
    "disability_percent": 0,
    "number_of_children": 0,
    "earlier_children": 0,
    "house_type": "kutcha",
}
_WORK = {
    "is_farmer": "farmer",
    "is_daily_wage": "daily wage",
    "is_self_employed": "self employed",
    "is_student": "student",
    "is_unemployed": "unemployed",
}
_CASTES = ("general", "sc", "st", "obc", "ews", "dnt")


def profile(facts: dict) -> UserProfile:
    """Every question answered, the way the website's own answers fit together."""
    p = _NOTHING | {"social_category": "general"} | facts
    if "caste_group" not in facts:
        p["caste_group"] = p["social_category"] if p["social_category"] in _CASTES else "general"
    if "is_post_matric_student" not in facts:
        del p["is_post_matric_student"]  # follows from study_level
    p["is_student"] = facts.get("is_student", "study_level" in facts)
    p["is_farmer"] = facts.get("is_farmer", p["is_farmer_with_land"])
    p["has_daughter"] = facts.get("has_daughter", "daughter_age" in facts)
    if p["has_daughter"] or p["child_lost_parent"]:
        p["number_of_children"] = p["number_of_children"] or 1
    if p["family_owns_pucca_house"] and "house_type" not in facts:
        p["house_type"] = "pucca"
    p.setdefault("occupation", next((w for f, w in _WORK.items() if p.get(f)), "other"))
    return UserProfile.model_validate(p)


def outcome(scheme: SchemeRules, facts: dict, answer: str, because: str) -> Outcome:
    """A "no" counts as `warned` when the site says "likely" but quotes, among
    the things to confirm first, the very sentence that refuses the person."""
    verdict = evaluate_scheme(scheme, profile(facts))
    if verdict.verdict == "need_more_info":
        return "undecided"
    fits = verdict.verdict in ("eligible", "likely_eligible")
    if fits == (answer == "yes"):
        return "right"
    if not fits:
        return "wrong_no"
    shown = [i.clause for i in verdict.confirmation_items if i.kind in ("unchecked", "unanswered")]
    return "warned" if any(same_sentence(clause, because) for clause in shown) else "wrong_yes"
