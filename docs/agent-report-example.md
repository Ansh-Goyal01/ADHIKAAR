<!-- Written by app.pipeline.report from a recorded run. The live rules of this scheme are other ones. -->
# Madhu Babu Pension Yojana

[Official page](https://www.myscheme.gov.in/schemes/mbpy), read on 2026-12-24.

**Settle these first.**

- the drafter disputes person 5: The page says an identified AIDS patient qualifies 'irrespective of income'. The site has no AIDS fact, only has_serious_illness, so refusing on income here could wrongly refuse an AIDS patient. The rule stays; this person is now shown a check quoting the ₹24,000 line and another for the AIDS condition.
- the drafter disputes person 8: A 1% disability would not be a benchmark disability, but the page states no percentage, so no number can be set from it, and the facts cannot say whether the person can do normal work. The rule stays at more than 0; checks now ask for a benchmark disability and inability to do normal work.
- the drafter disputes person 15: The page gives no disability percentage, so no number can be set from it; the rule stays at more than 0. This person is shown two checks, for inability to do normal work and for a benchmark disability, which a 1% disability would fail. In law a benchmark disability is 40% or more; a person may decide to set that.

## Rules

- **require** `state is Odisha`
  > The applicant is a permanent resident/domicile of Odisha since 20 years.
- **require** `(age ≥ 60 OR (gender is female AND marital_status is widowed) OR has_leprosy_disability is yes OR disability_percent > 0 OR has_serious_illness is yes OR (gender is female AND marital_status is single AND has_bpl_card is yes))`
  > The age of the applicant is 60 years and above.
- **require** `(annual_family_income_inr ≤ 24000 OR has_serious_illness is yes)`
  > The applicant has family income from all sources not exceeding ₹ 24,000/- per annum.
- **exclude** `receives_other_govt_pension is yes`
  > The applicant is not in receipt of any other pension from the union Government or the state government or any organization aided by either Government.

## Shown to confirm

- You have been a permanent resident or domicile of Odisha for at least 20 years.
  > The applicant is a permanent resident/domicile of Odisha since 20 years.
- You have not been convicted of a criminal offence involving moral turpitude.
  > The applicant should not been convicted of any criminal offence involving moral turpitude.
- Your family income is not above ₹24,000 a year, unless you are an AIDS patient identified by the AIDS Control Society. (hidden when `annual_family_income_inr ≤ 24000`)
  > The applicant has family income from all sources not exceeding ₹ 24,000/- per annum.
- You are an AIDS patient identified by the AIDS Control Society, or your disability stops you doing normal work. (hidden when `(has_serious_illness is no OR age ≥ 60 OR has_leprosy_disability is yes OR (gender is female AND marital_status is widowed) OR (gender is female AND marital_status is single AND has_bpl_card is yes))`)
  > The applicant is an AIDS patient identified by the State / District AIDS Control Society (irrespective of income as under Rule 6 (b).
- You are 5 or older and cannot do normal work because of your disability or deformity. (hidden when `(disability_percent is 0 OR has_serious_illness is yes OR age ≥ 60 OR has_leprosy_disability is yes OR (gender is female AND marital_status is widowed) OR (gender is female AND marital_status is single AND has_bpl_card is yes))`)
  > The applicant is a person of 5 years of age or, above and unable to do normal work due to his/her deformity or disability being blind or, orthopedically handicapped, mentally retarded, with cerebral palsy.
- Your disability is large enough to count as a benchmark disability under the Rights of Persons with Disabilities Act, not minor. (hidden when `(disability_percent is 0 OR has_serious_illness is yes OR age ≥ 60 OR has_leprosy_disability is yes OR (gender is female AND marital_status is widowed) OR (gender is female AND marital_status is single AND has_bpl_card is yes))`)
  > The scheme is applicable to person with benchmark disability (irrespective of age) and unable to do normal work due to his/her deformity or any other disability notified under the Rights of Persons with Disability Act.
- Your leprosy has left visible signs of deformity, if you are applying because of leprosy. (hidden when `(age ≥ 60 OR has_leprosy_disability is no)`)
  > The applicant is a leprosy patient with visible signs of deformity.

## Left out

- The applicant should qualify for one of the following - (A heading; the choices under it are in one any-of rule.)
- The applicant is a widow. (Already one of the choices in the any-of rule.)
- The applicant is the widow of an AIDS patient. (Covered by the widow choice in the any-of rule.)
- The applicant is an unmarried woman belonging to BPL category. (Already one of the choices in the any-of rule.)

## The tester's people

| | Who | Page | Rules | |
| --- | --- | --- | --- | --- |
| 1 | A 68-year-old man, born and living in an Odisha village, with a family income of Rs 18,000 a year and no other pension. | yes | right |  |
| 2 | A 66-year-old man in rural Odisha with a family income of Rs 18,000 a year who already draws another government pension. | no | right |  |
| 3 | A 29-year-old widow in rural Odisha with one small daughter, a family income of exactly Rs 24,000 a year and no other pension. | yes | right | held back |
| 4 | A 72-year-old woman, a widow in an Odisha town, whose family income is Rs 30,000 a year and who draws no pension. | no | right | held back |
| 5 | A made-up family | no | warned |  |
| 6 | A made-up family | yes | right |  |
| 7 | A made-up family | yes | right |  |
| 8 | A made-up family | no | wrong_yes |  |
| 9 | A made-up family | no | right |  |
| 10 | A made-up family | no | right |  |
| 11 | A made-up family | no | right |  |
| 12 | A made-up family | yes | right |  |
| 13 | A made-up family | no | warned |  |
| 14 | A made-up family | yes | right |  |
| 15 | A made-up family | no | wrong_yes |  |
| 16 | A made-up family | no | right |  |
| 17 | A made-up family | no | right |  |

## How it went

1. draft: 4 rules, 5 checks
1. check
1. test (4)
   - yes: A 68-year-old man, born and living in an Odisha village, with a family income of Rs 18,000 a year and no other pension.
   - no: A 66-year-old man in rural Odisha with a family income of Rs 18,000 a year who already draws another government pension.
   - yes: A 29-year-old widow in rural Odisha with one small daughter, a family income of exactly Rs 24,000 a year and no other pension.
   - no: A 72-year-old woman, a widow in an Odisha town, whose family income is Rs 30,000 a year and who draws no pension.
1. compare
1. probe: 8 families, 7 settled by the page
1. compare (2)
   - person 5 should be no, accepted, and nothing shown to them quotes that sentence
   - person 8 should be no, accepted, and nothing shown to them quotes that sentence
1. revise (2)
   - disputes person 5: The page says an identified AIDS patient qualifies 'irrespective of income'. The site has no AIDS fact, only has_serious_illness, so refusing on income here could wrongly refuse an AIDS patient. The rule stays; this person is now shown a check quoting the ₹24,000 line and another for the AIDS condition.
   - disputes person 8: A 1% disability would not be a benchmark disability, but the page states no percentage, so no number can be set from it, and the facts cannot say whether the person can do normal work. The rule stays at more than 0; checks now ask for a benchmark disability and inability to do normal work.
1. check
1. compare
1. probe: 8 families, 6 settled by the page
1. compare (1)
   - person 15 should be no, accepted, and nothing shown to them quotes that sentence
1. revise (1)
   - disputes person 15: The page gives no disability percentage, so no number can be set from it; the rule stays at more than 0. This person is shown two checks, for inability to do normal work and for a benchmark disability, which a 1% disability would fail. In law a benchmark disability is 40% or more; a person may decide to set that.
1. check
1. compare
