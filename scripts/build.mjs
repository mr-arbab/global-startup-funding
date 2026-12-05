import { readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { publication, resourceTitle } from './resource.mjs'
import { countryName, fundingLabels, matchLabels, recommend, safeUrl, statusLabels } from '../docs/app.js'

const root = new URL('../', import.meta.url)
export const read = file => readFile(new URL(file, root), 'utf8')
export const pages = 'https://mr-arbab.github.io/global-startup-funding/'
export const github = 'https://github.com/mr-arbab/global-startup-funding'
export const launchGuide = 'https://joinphynixclub.com/explore/p/4a4daaae-6075-4c71-917d-4925db4ea697'
const resource = 'https://joinphynixclub.com/explore/p/9f381c80-b83d-4215-8169-9745cfa68983'
const labels = { mvp: 'MVP', ai: 'AI', 'non-dilutive cash': 'Non-dilutive cash grants only', none: 'No equity required', required: 'Equity required' }
const label = value => labels[value] ?? value[0].toUpperCase() + value.slice(1)
export const columns = 'id program_name organization funding_type funding_amount_min funding_amount_max currency funding_terms equity_required equity_terms eligible_countries incorporation_requirements eligible_stages eligible_industries application_status application_deadline application_url official_evidence_urls key_requirements limitations last_verified verification_status geography_note'.split(' ')
export const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
export const csvCell = value => {
  let text = value == null ? '' : Array.isArray(value) ? JSON.stringify(value) : String(value)
  if (typeof value === 'string' && /^[\s]*[=+@-]/.test(text)) text = "'" + text
  return '"' + text.replaceAll('"', '""') + '"'
}
const href = (value, title) => {
  const link = safeUrl(value)
  if (!link) throw new Error(`Invalid HTTPS URL: ${value}`)
  return `<a href="${esc(link)}">${esc(title)}</a>`
}
const values = (rows, key) => [...new Set(rows.flatMap(row => row[key] ?? []))].filter(value => value !== 'all').sort()
const select = (name, title, options) => `<label>${title}<select name="${name}"><option value="">Any</option>${options.map(([value, name]) => `<option value="${esc(value)}">${esc(name)}</option>`).join('')}</select></label>`
const definition = (term, value) => `<dt>${esc(term)}</dt><dd>${esc(value)}</dd>`
function card({ record, currentStatus, match, reason }) {
  const geography = record.eligible_countries?.every(code => code !== 'worldwide')
    ? record.eligible_countries.map(countryName).join(', ')
    : record.geography_note ?? 'Verify with provider'
  const equity = record.equity_terms ?? (record.equity_required === false ? 'No equity required by this program' : 'Verify award terms')
  return `<article class="card" id="${esc(record.id)}" data-id="${esc(record.id)}" data-record="${esc(JSON.stringify(record))}">
<p class="badge">${esc(matchLabels[match])}</p>
<h3>${esc(record.program_name)}</h3>
<p class="support">${esc(record.organization)} · ${esc(fundingLabels[record.funding_type])}</p>
<p data-reason>${esc(reason)}</p>
<dl>
${definition('Funding', record.funding_terms)}
${definition('Geography', geography)}
${definition('Incorporation', record.incorporation_requirements ?? 'Verify with provider')}
${definition('Stages and industries', [record.eligible_stages?.map(label).join(', '), record.eligible_industries?.map(label).join(', ')].map(value => value ?? 'Check official criteria').join(' · '))}
${definition('Equity', equity)}
<dt>Application status</dt><dd data-status>${esc(statusLabels[currentStatus])}</dd>
${definition('Deadline', record.application_deadline ?? 'See official schedule')}
${definition('Requirements', record.key_requirements)}
${definition('Limitations', record.limitations)}
</dl>
<p class="support">Evidence reviewed <time datetime="${esc(record.last_verified)}">${esc(record.last_verified)}</time></p>
<div class="links">${href(record.application_url, 'Official application route')} ${record.official_evidence_urls.map((url, index) => href(url, `Official evidence ${index + 1}`)).join(' ')}</div>
</article>`
}

export function makeHtml(rows) {
  const checked = rows.map(row => row.last_verified).sort().at(-1)
  const results = recommend(rows, {}, checked)
  const confirmed = results.filter(({ record }) => record.verification_status === 'verified')
  const others = results.filter(({ record }) => record.verification_status !== 'verified')
  const isoCountries = 'AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FR GA GB GD GE GH GM GN GQ GR GT GW GY HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KP KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ OM PA PE PG PH PK PL PS PT PW PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VN VU WS XK YE ZA ZM ZW'.split(' ')
  const countries = isoCountries.map(code => [code, countryName(code)]).sort((a, b) => a[1].localeCompare(b[1], 'en'))
  const description = 'Find startup grants, accelerators, venture investment, loans and cloud credits. Compare geography, equity, eligibility and deadlines with links to official sources.'
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Startup Funding Finder | Grants, Accelerators and Credits | PhynixClub</title>
<meta name="description" content="${description}">
<meta property="og:title" content="Startup Funding Finder | PhynixClub">
<meta property="og:description" content="${description}">
<meta property="og:type" content="website">
<meta property="og:url" content="${pages}">
<link rel="canonical" href="${pages}">
<link rel="stylesheet" href="styles.css">
<script type="module" src="app.js"></script>
</head>
<body>
<a class="skip" href="#results">Skip to results</a>
<header><div class="wrap bar"><a href="./">Startup Funding Finder</a><nav aria-label="Project links">${href(github, 'GitHub')} ${href(github + '/tree/main/skills/startup-funding', 'Agent Skill')} ${href(resource, 'PhynixClub funding guide')}</nav></div></header>
<main class="wrap">
<section class="intro">
<h1>Which startup funding opportunities may I qualify for?</h1>
<p>Find grants, accelerators, loans, venture investment and cloud credits. Compare application status, equity terms and official requirements before you apply.</p>
</section>
<form id="filters" aria-label="Filter funding opportunities" hidden>
<label>Search <input name="q" type="search" maxlength="120" placeholder="Program or keyword"></label>
${select('country', 'Country or registration location', countries)}
${select('stage', 'Startup stage', values(rows, 'eligible_stages').map(value => [value, label(value)]))}
${select('industry', 'Industry', values(rows, 'eligible_industries').map(value => [value, label(value)]))}
${select('type', 'Funding type', Object.entries(fundingLabels))}
${select('equity', 'Equity preference', ['none', 'required', 'non-dilutive cash'].map(value => [value, label(value)]))}
${select('status', 'Application status', Object.entries(statusLabels))}
<button type="reset">Clear filters</button>
</form>
<section id="results" tabindex="-1" aria-labelledby="results-title">
<div class="results-heading"><h2 id="results-title">Startup funding directory</h2>
<div class="downloads"><a href="data/opportunities.csv" download>Download verified CSV</a><a href="data/opportunities.json" download>Download verified JSON</a></div></div>
<p>Evidence snapshot <time datetime="${esc(checked)}">${esc(checked)}</time>. Credit awards cover eligible services. Loans require repayment. A potential match still requires the program’s own eligibility checks.</p>
<p id="status" role="status">${rows.length} opportunities shown</p>
<noscript><p>Browse the complete directory below. JavaScript enables filters.</p></noscript>
<section data-directory><h3>Verified application routes</h3><div class="cards">${confirmed.map(card).join('\n')}</div></section>
<section data-directory><h3>Closed or partially verified opportunities</h3><p><a href="data/watchlist.json" download>Download watchlist JSON</a></p><div class="cards">${others.map(card).join('\n')}</div></section>
</section>
</main>
<footer class="wrap">${href(github + '/blob/main/methodology.md', 'Verification methodology')} ${href(github + '/issues/new', 'Suggest a correction')} ${href(launchGuide, 'Startup launch and distribution guide')}</footer>
</body>
</html>
`
}

async function build() {
  const json = await read('data/opportunities.json')
  const rows = JSON.parse(json)
  const primary = rows.filter(row => row.verification_status === 'verified')
  const watchlist = rows.filter(row => row.verification_status !== 'verified')
  const formatJson = records => JSON.stringify(records, null, 2) + '\n'
  const formatCsv = records => [columns.join(','), ...records.map(row => columns.map(key => csvCell(row[key])).join(','))].join('\n') + '\n'
  const csv = formatCsv(primary)
  const files = [['data/opportunities.csv', csv], ['docs/data/opportunities.csv', csv],
    ['docs/data/opportunities.json', formatJson(primary)], ['docs/data/watchlist.json', formatJson(watchlist)],
    ['docs/index.html', makeHtml(rows)],
    ['publication.md', '# ' + resourceTitle + '\n\n' + publication(rows, { pages, github, launchGuide })]]
  for (const [file, contents] of files) {
    if (process.argv.includes('--check')) {
      if (await read(file) !== contents) throw new Error(`Outdated generated file: ${file}`)
    } else {
      await writeFile(new URL(file, root), contents)
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await build()
