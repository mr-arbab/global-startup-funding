# Verification methodology

The canonical dataset is `data/opportunities.json`. Every record describes one application route, cohort or funding tier. Program operators supply the evidence. Where provider pages differ, prefer the current route owner’s page, record relevant limits and keep conflicting or missing critical information out of confirmed recommendations.

`verified` indicates an actionable public application or intake route was supported at review time. It does not imply the founder qualifies. `partial` flags an unresolved critical detail. `closed` means the identified intake is no longer accepting applications. A known closed row can carry `partial` when other key facts remain unresolved. The public CSV and JSON downloads contain verified routes. The separate watchlist JSON contains closed and partially verified records. The canonical repository input includes both for maintenance and generation.

| Field | Interpretation |
| --- | --- |
| `funding_type` | Cash grant, fellowship grant, repayable loan, service credits, accelerator investment, venture investment or competition. |
| `funding_amount_min`, `funding_amount_max`, `currency` | Published amounts for the specific benefit in original currency. Null indicates no supported structured value. `funding_terms` carries conditions such as a strict upper bound. |
| `eligible_countries` | ISO alpha-2 country codes, `worldwide` when the application has broad geographic access, or null when a regional or provider rule requires manual confirmation. `geography_note` provides the rule where known. |
| `eligible_stages`, `eligible_industries` | Search categories summarized from provider criteria. Key requirements and limitations contain the more specific rules. |
| `application_status` | Open with current evidence, rolling intake, upcoming, closed or status unknown. |
| `application_deadline` | ISO calendar date for the first application step or the listed cohort. Null means no supported single cutoff. Time zones and recurring windows appear in notes or official evidence. |
| `equity_required` | True for equity or equity-linked participation, false for documented grant, credit or loan terms with no equity, null for unknown or award-specific terms. |
| `last_verified` | The date of the official evidence review. |

The browser treats a dated intake as closed after its recorded calendar date. Verify the exact local deadline before submitting. Rolling routes can pause. Regional availability, visas, company form, underwriting and competition rules can all affect founder-level eligibility.

A potential match requires an actionable verified route, explicit geography/stage/industry overlap, and documented incorporation and equity terms. The founder must still check specific eligibility conditions. An offer amount may be a ceiling, a range, or conditional on referrals, prior awards or funding. Application intake can be confirmed when an authorized local intermediary is the public entry point, with availability subject to the intermediary.

Code derived from the [Global Startup Distribution Directory](https://github.com/mr-arbab/global-startup-distribution) uses its dependency-free layout, filtering and data generation patterns. Provider terms remain subject to their own rights and conditions.
