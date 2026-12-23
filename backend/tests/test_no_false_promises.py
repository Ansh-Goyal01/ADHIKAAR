"""People who should not be told yes, and people who should not be told no.

Each case is a mistake Adhikaar used to make. A wrong "yes" costs someone a
day's wages at an office; a wrong "no" costs them the benefit.
"""

import pytest

from app.agent.state import UserProfile
from app.rules.engine import evaluate_scheme, find_near_miss
from app.rules.loader import load_all_rules

ALL = load_all_rules()
YES = ("eligible", "likely_eligible")


def run(scheme_id: str, **facts):
    return evaluate_scheme(ALL[scheme_id], UserProfile(**facts))


# --- wrong yes ---

WORKER = {
    "age": 28,
    "annual_family_income_inr": 150_000,
    "has_bank_account": True,
    "pays_income_tax": False,
    "occupation": "daily wage",
}


def test_pf_member_is_not_promised_pm_sym():
    assert run("pm-sym", **WORKER, has_pf_esi_or_nps=True).verdict == "not_eligible"
    assert run("pm-sym", **WORKER, has_pf_esi_or_nps=False).verdict == "eligible"


def test_pf_question_unanswered_is_said_out_loud():
    result = run("pm-sym", **WORKER)
    assert result.verdict == "likely_eligible"
    assert any("PF, ESI" in text for text in result.confirmations)


def test_pmmvy_stops_at_the_second_child():
    mother = {"age": 27, "gender": "female", "is_pregnant": True}
    assert run("pmmvy", **mother, earlier_children=3).verdict == "not_eligible"
    assert run("pmmvy", **mother).verdict == "need_more_info"
    second = run("pmmvy", **mother, earlier_children=1)
    assert second.verdict == "likely_eligible"
    assert any("only if the baby is a girl" in text for text in second.confirmations)
    first = run("pmmvy", **mother, earlier_children=0)
    assert not any("only if the baby is a girl" in text for text in first.confirmations)


@pytest.mark.parametrize("scheme_id", ["mssc", "bhmnsp", "gispw", "dacssiselosobcebc", "pmay-u"])
def test_closed_schemes_are_never_offered(scheme_id: str):
    """Tried with a person who meets every rule the scheme ever had."""
    from tests.test_rules import _satisfy_updates

    scheme = ALL[scheme_id]
    facts: dict = {}
    for rule in scheme.rules:
        if rule.kind == "require":
            facts.update(_satisfy_updates(rule.when))
    profile = UserProfile(**facts)
    result = evaluate_scheme(scheme, profile)
    assert result.verdict == "not_eligible"
    assert result.availability is not None
    assert result.availability.source_url.startswith("https://")
    # "One step away" would be a promise too.
    assert find_near_miss(scheme, result, profile) is None


def test_college_scholarships_need_a_college_student():
    disabled = {"disability_percent": 50, "annual_family_income_inr": 200_000}
    assert run("sak-deg", **disabled, study_level="school_9_10").verdict == "not_eligible"
    assert run("tce-swd", **disabled, study_level="school_9_10").verdict == "not_eligible"
    assert run("sak-deg", **disabled).verdict == "need_more_info"


def test_eligible_means_every_official_condition_was_checked():
    """A plain "eligible" may never hide an open condition."""
    for scheme_id, scheme in ALL.items():
        for check in scheme.checks:
            assert check.text.strip() and check.clause.strip(), (scheme_id, check.id)
    result = run("pmv", age=30, is_vishwakarma_trade_artisan=True, family_member_in_govt_service=False)
    assert result.verdict == "likely_eligible"
    assert len(result.confirmations) == 2


# --- wrong no ---


def test_a_taxpaying_husband_does_not_cost_a_wife_her_pension():
    wife = {"age": 30, "has_bank_account": True, "pays_income_tax": True}
    assert run("apy", **wife, applicant_pays_income_tax=False).verdict in YES


def test_a_relatives_government_job_does_not_block_pm_sym():
    assert run("pm-sym", **WORKER, has_pf_esi_or_nps=False, family_member_in_govt_service=True).verdict in YES


def test_pm_sym_income_limit_is_personal():
    worker = {**WORKER, "annual_family_income_inr": 300_000}
    assert run("pm-sym", **worker).verdict == "need_more_info"
    assert run("pm-sym", **worker, applicant_monthly_income_inr=12_000).verdict in YES
    assert run("pm-sym", **worker, applicant_monthly_income_inr=16_000).verdict == "not_eligible"


def test_group_d_families_keep_pm_kisan():
    farmer = {
        "is_farmer_with_land": True,
        "pays_income_tax": False,
        "receives_govt_pension_over_10k": False,
        "holds_constitutional_or_political_post": False,
        "is_practicing_registered_professional": False,
        "family_member_in_govt_service": True,
    }
    assert run("pm-kisan", **farmer, govt_job_is_group_d=True).verdict == "eligible"
    assert run("pm-kisan", **farmer, govt_job_is_group_d=False).verdict == "not_eligible"


def test_everyone_over_seventy_gets_the_health_card():
    rich = {"age": 74, "annual_family_income_inr": 2_000_000, "owns_motorized_vehicle": True}
    assert run("pmjay-70", **rich).verdict in YES
    assert run("pmjay-70", age=69).verdict == "not_eligible"


def test_two_small_wages_do_not_break_the_health_cover():
    family = {
        "age": 35,
        "is_pmjay_priority_category": True,
        "annual_family_income_inr": 180_000,
        "family_member_in_govt_service": False,
        "owns_motorized_vehicle": False,
    }
    assert run("ab-pmjay", **family, member_earns_over_10k=False).verdict in YES
    assert run("ab-pmjay", **family, member_earns_over_10k=True).verdict == "not_eligible"


def test_a_tenant_in_a_brick_flat_can_get_city_housing_help():
    tenant = {"area": "urban", "annual_family_income_inr": 400_000, "house_type": "pucca"}
    assert run("pmay-u-2", **tenant, family_owns_pucca_house=False).verdict in YES
    assert run("pmay-u-2", **tenant, family_owns_pucca_house=True).verdict == "not_eligible"
    single = {**tenant, "marital_status": "single", "family_owns_pucca_house": False}
    assert run("pmay-u-2", **single).verdict in YES


def test_families_with_no_house_are_not_refused_a_house():
    homeless = {
        "area": "rural",
        "house_type": "none",
        "owns_motorized_vehicle": False,
        "pays_income_tax": False,
        "family_member_in_govt_service": False,
    }
    assert run("pmay-g", **homeless).verdict in YES


def test_disability_pension_continues_after_eighty():
    assert run("igndps", age=83, disability_percent=90, has_bpl_card=True).verdict in YES


def test_pragati_is_not_limited_to_thirteen_states():
    student = {
        "gender": "female",
        "study_level": "diploma",
        "is_first_year_student": True,
        "annual_family_income_inr": 300_000,
        "receives_other_scholarship": False,
    }
    bihar = run("psgs-dip", **student, state="Bihar")
    assert bihar.verdict in YES
    assert any("Outside 13" in text for text in bihar.confirmations)
    assert not any("Outside 13" in text for text in run("psgs-dip", **student, state="Assam").confirmations)
