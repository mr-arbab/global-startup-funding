import { fundingLabels } from '../docs/app.js'

export const resourceTitle = 'Startup Funding Opportunities: Find Grants, Accelerators and Non-Dilutive Funding'
export function publication(rows, { pages, github, launchGuide }) {
  const links = {
    'pakistan-startup-fund': 'Up to 30% of investment round, USD 50,000–1 million | Rolling. Pakistan entity and qualifying private round.',
    'eic-accelerator-grant': 'Below EUR 2.5 million | Short proposals accepted on a rolling basis. Deep innovation and eligible European establishment or relocation.',
    'nlnet-restack': 'Project grant | January 3, 2027 at noon CET. Open-source internet infrastructure with a strong European dimension.',
    'venturewell-pioneer': 'USD 5,000 grant | January 25, 2027. Student-led technology teams at eligible US institutions.',
    'ef-london-spring-2027': 'USD 125,000 with a conditional second USD 125,000 | January 10, 2027. Full-time London program. Individuals can apply.',
    'yc-winter-2027': 'USD 500,000 across two SAFEs | Late applications accepted at review. In-person San Francisco batch.',
    'rice-2027': 'Award-specific cash or investment | January 29, 2027 at 11:59 p.m. CST. Eligible graduate-student teams.',
    'thiel-fellowship': 'USD 250,000 over two years | Rolling. Aged 22 or younger without a university degree.',
    'aws-activate-founders': 'USD 1,000 in cloud credits to start, up to USD 5,000 for selected startups | Open. Self-funded and pre-Series B.',
    'uk-start-up-loan': 'GBP 500–25,000 personal business loan | Open. UK resident starting a business or trading for less than five years.',
  }
  const table = Object.entries(links).map(([id, summary]) => {
    const row = rows.find(record => record.id === id && record.verification_status === 'verified')
    if (!row) throw new Error(`Missing verified publication example: ${id}`)
    return `| [${row.program_name}](${row.official_evidence_urls[0]}) | ${fundingLabels[row.funding_type]} | ${summary} |`
  }).join('\n')
  const count = rows.filter(row => row.verification_status === 'verified').length
  const checked = rows.map(row => row.last_verified).sort().at(-1)
  return `## Find funding that fits your next milestone

Start with the kind of help you need. A cash grant can cover eligible project work. Cloud credits reduce a service bill. A loan must be repaid, and accelerator investment can dilute ownership. Choose funding based on how you will use it, then check whether your company location, stage and industry meet the published requirements.

[Open the Startup Funding Finder](${pages}) to filter by country, stage, industry, funding type, equity preference and application status. We verified ${count} actionable routes in the ${checked} snapshot. The table highlights ten starting points.

## Compare current application routes

| Program and evidence | Funding type | Amount, intake and eligibility |
| --- | --- | --- |
${table}

## Screen geography and eligibility

- **Company location:** Check whether the operator uses the applicant’s residence, business operations, registration country or the location where the company will be established. EIC’s entry routes have different rules for established SMEs and founders planning to relocate.
- **Solo founders:** YC accepts solo founders and Entrepreneurs First London accepts individual applicants. VentureWell requires a student team and institutional support.
- **Company stage:** A working MVP may help with a cloud program. Some tiers require verification of prior venture funding, and commercialization grants may ask for evidence of technical readiness.
- **Equity:** An equity-free grant can sit alongside a separate equity round. Pakistan Startup Fund requires qualifying private investment. Check each investor’s terms separately.
- **Deadlines:** Keep the cohort and timezone alongside the date. If an operator accepts short proposals throughout the year, check the later full-proposal deadline separately.

## Choose a funding category

- **Cash grants and fellowships** pay for approved work or support a founder. Check eligible costs, reporting and disbursement milestones.
- **Accelerators and venture investment** can provide capital and support. Review the equity, SAFE or convertible terms and model dilution.
- **Service credits** can stretch your cloud budget. Check service scope, expiration and overage costs. Estimate savings from your own forecast.
- **Loans and competitions** have different obligations. Examine repayments and guarantees for loans. For competitions, verify what a given prize awards and when its terms apply.

## Prepare your application

1. Write a short description of the customer problem, solution and evidence that customers want it.
2. Pick the next milestone and estimate what it will cost. List any grant-ineligible expenses separately.
3. Gather company registration, team and ownership facts. Identify eligibility gaps before drafting.
4. Collect any required investor referral, university approvals, traction records or work authorization evidence.
5. Check the latest official intake and submission rules. Submit through the program’s own application page.
6. Keep your launch plan ready alongside fundraising. [Startup distribution guide](${launchGuide})

## Open evidence, data and Agent Skill

- [Browse the Startup Funding Finder](${pages})
- [Download CSV](${pages}data/opportunities.csv) or [download JSON](${pages}data/opportunities.json)
- [Read the Startup Funding Intelligence Agent Skill](${github}/tree/main/skills/startup-funding)
- [Read how PhynixClub verifies and updates listings](${github}/blob/main/methodology.md)

Each listing includes official evidence and a verification date. An actionable route takes applications at the time checked. A potential match still requires the founder to pass the operator’s full requirements. Selection, award size and terms depend on the program. Check the official page again before submitting.

The finder, dataset and skill are free to use. Explore related PhynixClub Resources for launch and funding research, and use the existing PhynixClub account flow if you want to participate in the community.
`
}
